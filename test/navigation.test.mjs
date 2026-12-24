import { test } from "node:test";
import assert from "node:assert/strict";

import { safeReturnPath } from "../src/lib/navigation.ts";

test("after sign-in, only a page on this site is returned to", () => {
  assert.equal(safeReturnPath("/settings?tab=privacy#chat"), "/settings?tab=privacy#chat");
  for (const bad of [null, "", "https://evil.example", "//evil.example", "/\\evil.example", "settings"]) {
    assert.equal(safeReturnPath(bad), "/", String(bad));
  }
});

test("the sign-in pages are never returned to", () => {
  for (const page of ["/login", "/register?next=1", "/recover/step", "/setup"]) {
    assert.equal(safeReturnPath(page), "/", page);
  }
});
