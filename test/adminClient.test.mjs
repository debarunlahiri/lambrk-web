import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

// The few browser things the client touches.
const stored = new Map();
globalThis.sessionStorage = {
  getItem: (key) => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, value),
  removeItem: (key) => stored.delete(key),
};
globalThis.window = new EventTarget();

const client = await import("../src/lib/admin/client.ts");

const answer = (status, body) => {
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  };
  return calls;
};

beforeEach(() => stored.clear());

test("signing in keeps the token and sends it from then on", async () => {
  answer(200, { success: true, data: { accessToken: "abc", admin: { email: "admin@test.example" } } });
  await client.adminLogin("admin@test.example", "pw");
  assert.equal(client.getAdminToken(), "abc");

  const calls = answer(200, { success: true, data: { email: "admin@test.example" } });
  assert.equal(await client.adminMe(), "admin@test.example");
  assert.equal(new Headers(calls[0].init.headers).get("Authorization"), "Bearer abc");
});

test("a media path is completed with the server's address, a full address is left alone", () => {
  assert.equal(client.mediaUrl("/uploads/a.png"), `${client.ADMIN_API}/uploads/a.png`);
  assert.equal(client.mediaUrl("https://cdn.example/a.png"), "https://cdn.example/a.png");
});
