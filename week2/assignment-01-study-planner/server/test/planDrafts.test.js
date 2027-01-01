import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

process.env.GEMINI_API_KEY ||= "test-key";
const { default: app } = await import("../app.js");
const { llm } = await import("../services/llm.service.js");
const { default: StudyGoal } = await import("../models/StudyGoal.js");
const { default: StudyPlan } = await import("../models/StudyPlan.js");

let server, base, modelCalls = 0;
let reply = "Day 1: Hooks, 90 minutes";

llm.invoke = async () => {
  modelCalls += 1;
  return { text: reply };
};

const clearData = () => Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/studypilot_test");
  await clearData();
  await StudyPlan.init();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api/plans`;
});

after(async () => {
  server?.close();
  await clearData();
  await mongoose.disconnect();
});

async function post(path, body) {
  const res = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

function createGoal(daysAhead) {
  const deadline = new Date();
  deadline.setUTCDate(deadline.getUTCDate() + daysAhead);
  deadline.setUTCHours(0, 0, 0, 0);
  return StudyGoal.create({ subject: "React", topics: ["Hooks"], deadline, hoursPerDay: 1.5 });
}

test("preview returns the budget and saves nothing", async () => {
  const goal = await createGoal(4);
  const first = await post("/preview", { goalId: goal.id });
  await post("/preview", { goalId: goal.id });

  assert.equal(first.status, 200);
  assert.equal(first.body.days, 5);
  assert.equal(first.body.availableHours, 7.5);
  assert.equal(await StudyPlan.countDocuments(), 0);
});

test("confirm saves one plan and rejects a duplicate", async () => {
  const goal = await createGoal(4);
  const { body: draft } = await post("/preview", { goalId: goal.id });
  const callsBeforeConfirm = modelCalls;

  const saved = await post("/confirm", draft);
  assert.equal(saved.status, 201);
  assert.equal(saved.body.source, "ai");
  assert.equal(saved.body.goalId, goal.id);
  assert.equal((await post("/confirm", draft)).status, 409);
  assert.equal(await StudyPlan.countDocuments({ goalId: goal._id }), 1);
  assert.equal(modelCalls, callsBeforeConfirm);
});

test("a goal edited after preview gives 409", async () => {
  const goal = await createGoal(4);
  const { body: draft } = await post("/preview", { goalId: goal.id });
  await StudyGoal.findByIdAndUpdate(goal.id, { hoursPerDay: 2 });
  assert.equal((await post("/confirm", draft)).status, 409);
});

test("bad dates are rejected before the model is called", async () => {
  const past = await createGoal(-1);
  const far = await createGoal(30);
  const callsBefore = modelCalls;

  assert.equal((await post("/preview", { goalId: past.id })).status, 400);
  assert.equal((await post("/preview", { goalId: far.id })).status, 400);
  assert.equal(modelCalls, callsBefore);
});

test("invalid and unknown ids", async () => {
  assert.equal((await post("/preview", { goalId: "abc" })).status, 400);
  assert.equal((await post("/preview", { goalId: "0".repeat(24) })).status, 404);
});

test("blank or oversized drafts are rejected", async () => {
  const goal = await createGoal(2);
  const draft = { goalId: goal.id, goalVersion: goal.updatedAt.toISOString() };
  assert.equal((await post("/confirm", { ...draft, generatedPlan: "   " })).status, 400);
  assert.equal((await post("/confirm", { ...draft, generatedPlan: "a".repeat(50001) })).status, 400);
});

test("an empty model answer gives 502", async () => {
  const goal = await createGoal(2);
  reply = "  ";
  assert.equal((await post("/preview", { goalId: goal.id })).status, 502);
  assert.equal(await StudyPlan.countDocuments({ goalId: goal._id }), 0);
});
