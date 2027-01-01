import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

process.env.GEMINI_API_KEY ||= "test-key";
const { default: app } = await import("../app.js");
const { llm } = await import("../services/llm.service.js");
const { default: Conversation } = await import("../models/Conversation.js");
const { default: Message } = await import("../models/Message.js");

let server, base, lastInput;
let reply = "ok";

llm.invoke = async (messages) => {
  lastInput = messages;
  return { text: reply };
};

const clearData = () => Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));

before(async () => {
  await mongoose.connect(process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/tutor_memory_test");
  await clearData();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  if (mongoose.connection.readyState === 1) await clearData();
  await mongoose.disconnect();
});

async function chat(conversationId, prompt) {
  const res = await fetch(`${base}/tutor/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });
  return res.status;
}

async function get(path) {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.json() };
}

test("stores one conversation and a message pair per turn", async () => {
  await chat("a", "first question");
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments(), 2);

  await chat("a", "second question");
  assert.equal(await Conversation.countDocuments(), 1);
  assert.equal(await Message.countDocuments(), 4);
  assert.equal((await Conversation.findById("a")).title, "first question");
  assert.deepEqual(lastInput.map((m) => m.content).slice(1), ["first question", "ok", "second question"]);
});

test("lists latest first and returns ordered messages", async () => {
  await chat("b", "other chat");
  assert.equal(lastInput.length, 2);
  assert.deepEqual((await get("/conversations")).body.map((c) => c.id), ["b", "a"]);

  const { body } = await get("/conversations/a/messages");
  assert.deepEqual(body.messages.map((m) => m.role), ["user", "assistant", "user", "assistant"]);
  assert.deepEqual(Object.keys(body.messages[0]).sort(), ["content", "role"]);
});

test("unknown and invalid ids", async () => {
  assert.equal((await get("/conversations/missing/messages")).status, 404);
  assert.equal((await get("/conversations/bad%20id/messages")).status, 400);
});

test("a provider failure writes nothing", async () => {
  reply = "";
  const count = await Message.countDocuments();
  assert.equal(await chat("a", "lost"), 502);
  assert.equal(await chat("new", "lost"), 502);
  assert.equal(await Message.countDocuments(), count);
  assert.equal(await Conversation.exists({ _id: "new" }), null);
  reply = "ok";
});

test("an unavailable database gives 500", async () => {
  await mongoose.disconnect();
  assert.equal(await chat("a", "hello"), 500);
  assert.equal((await get("/conversations")).status, 500);
});
