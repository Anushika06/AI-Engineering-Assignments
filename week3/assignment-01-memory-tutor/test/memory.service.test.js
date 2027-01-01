import test from "node:test";
import assert from "node:assert/strict";
import { getHistory, saveTurn, clearConversation } from "../services/memory.service.js";

test("unknown conversations start empty", () => {
  assert.deepEqual(getHistory("new"), []);
});

test("keeps turns in order and per conversation", () => {
  saveTurn("a", "q1", "r1");
  saveTurn("b", "q2", "r2");
  saveTurn("a", "q3", "r3");
  assert.deepEqual(getHistory("a").map((m) => m.content), ["q1", "r1", "q3", "r3"]);
  assert.deepEqual(getHistory("b").map((m) => m.role), ["user", "assistant"]);
});

test("changing the returned array does not change the store", () => {
  getHistory("a").push({ role: "user", content: "extra" });
  assert.equal(getHistory("a").length, 4);
});

test("clearing one conversation leaves the others", () => {
  clearConversation("a");
  assert.deepEqual(getHistory("a"), []);
  assert.equal(getHistory("b").length, 2);
});
