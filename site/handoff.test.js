import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { saveLeumiHandoff, takeLeumiHandoff, clearLeumiHandoff } from "./handoff.js";

function memoryStore() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(key, String(value)); },
    removeItem: (key) => { data.delete(key); },
  };
}

beforeEach(() => {
  globalThis.sessionStorage = memoryStore();
  globalThis.localStorage = memoryStore();
  clearLeumiHandoff();
});

test("handoff survives a wiped sessionStorage, as in an iOS home-screen PWA", () => {
  saveLeumiHandoff({ body: "<html>leumi</html>", number: "123", session: "tok" });
  sessionStorage.removeItem("tb-leumi-handoff");
  const got = takeLeumiHandoff();
  assert.equal(got.body, "<html>leumi</html>");
  assert.equal(got.number, "123");
  assert.equal(got.session, "tok");
  assert.equal(sessionStorage.getItem("tb-leumi-handoff"), null);
  assert.equal(localStorage.getItem("tb-leumi-handoff"), null);
});

test("handoff is one-shot", () => {
  saveLeumiHandoff({ body: "x", number: "1" });
  assert.equal(takeLeumiHandoff().body, "x");
  assert.equal(takeLeumiHandoff(), null);
});

test("expired handoff is dropped", () => {
  localStorage.setItem("tb-leumi-handoff", JSON.stringify({ body: "old", ts: Date.now() - 16 * 60 * 1000 }));
  assert.equal(takeLeumiHandoff(), null);
});
