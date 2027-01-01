import test, { before, after } from "node:test";
import assert from "node:assert/strict";

process.env.GEMINI_API_KEY ||= "test-key";
process.env.MEMORY_MODE = "map";
process.env.TRACE = "false";
const { default: app } = await import("../app.js");
const { llm } = await import("../services/llm.service.js");

let server, base, lastInput;
let reply = "ok";

llm.invoke = async (messages) => {
  lastInput = messages;
  return { text: reply };
};

before(() => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api/tutor`;
});

after(() => server.close());

async function chat(conversationId, prompt) {
  const res = await fetch(`${base}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });
  return res.status;
}

test("sends system, history and the current prompt once", async () => {
  await chat("t1", "first");
  await chat("t1", "second");
  assert.deepEqual(lastInput.map((m) => m.role), ["system", "user", "assistant", "user"]);
  assert.equal(lastInput.filter((m) => m.content === "second").length, 1);
});

test("rejects a missing id or empty prompt", async () => {
  assert.equal(await chat(undefined, "hi"), 400);
  assert.equal(await chat("bad id", "hi"), 400);
  assert.equal(await chat("t1", "   "), 400);
});

test("a failed turn is not stored", async () => {
  reply = "";
  assert.equal(await chat("t1", "lost"), 502);
  reply = "ok";
  await chat("t1", "third");
  assert.ok(!lastInput.some((m) => m.content === "lost"));
});

test("clearing returns 204 and empties the history", async () => {
  const res = await fetch(`${base}/conversations/t1`, { method: "DELETE" });
  assert.equal(res.status, 204);
  await chat("t1", "fresh");
  assert.equal(lastInput.length, 2);
});
