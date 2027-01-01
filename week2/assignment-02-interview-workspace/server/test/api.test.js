import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

process.env.GEMINI_API_KEY ||= "test-key";
const { default: app } = await import("../app.js");
const { llm } = await import("../services/llm.service.js");
const { default: PracticeSet } = await import("../models/PracticeSet.js");
const { default: AnswerReview } = await import("../models/AnswerReview.js");

let server, base, profileId;
const calls = [];
let fail = false;

llm.invoke = async (messages) => {
  calls.push(messages);
  if (fail) throw new Error("provider down");
  return { text: "1. Explain closures." };
};

async function api(path, body) {
  const res = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json() };
}

const clearData = () => Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/interview_prep_test");
  await clearData();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await clearData();
  await mongoose.disconnect();
});

test("creates and lists profiles", async () => {
  const created = await api("/profiles", {
    role: "Frontend Developer",
    experienceLevel: "Intermediate",
    topics: ["JavaScript", "React"],
  });
  assert.equal(created.status, 201);
  profileId = created.body._id;
  assert.equal((await api("/profiles")).body.length, 1);
});

test("rejects an invalid profile", async () => {
  assert.equal((await api("/profiles", { role: "X", experienceLevel: "Expert", topics: ["a"] })).status, 400);
  assert.equal((await api("/profiles", { role: "X", experienceLevel: "Beginner", topics: [] })).status, 400);
});

test("saves a practice set using the stored profile", async () => {
  const res = await api("/practice/generate", { profileId, questionCount: 5 });
  assert.equal(res.status, 201);
  assert.match(calls.at(-1)[1].content, /Frontend Developer/);
  assert.equal(await PracticeSet.countDocuments(), 1);
});

test("invalid count or missing profile never reaches the model", async () => {
  const before = calls.length;
  assert.equal((await api("/practice/generate", { profileId, questionCount: 11 })).status, 400);
  assert.equal((await api("/practice/generate", { profileId: "0".repeat(24), questionCount: 2 })).status, 404);
  assert.equal(calls.length, before);
});

test("saves a review and returns it in history", async () => {
  const res = await api("/practice/review", { profileId, question: "Explain closures", answer: "..." });
  assert.equal(res.status, 201);
  assert.equal((await api(`/profiles/${profileId}/reviews`)).body.length, 1);
});

test("a provider failure saves nothing", async () => {
  fail = true;
  const counts = [await PracticeSet.countDocuments(), await AnswerReview.countDocuments()];
  assert.equal((await api("/practice/generate", { profileId, questionCount: 2 })).status, 502);
  assert.equal((await api("/practice/review", { profileId, question: "q", answer: "a" })).status, 502);
  assert.deepEqual([await PracticeSet.countDocuments(), await AnswerReview.countDocuments()], counts);
});
