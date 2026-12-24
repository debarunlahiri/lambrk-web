import { test } from "node:test";
import assert from "node:assert/strict";

import { appIntent, appPath } from "../src/lib/appLink.ts";

test("posts and profiles can be opened in the app, short links by their long form", () => {
  assert.equal(appPath("/post/abc"), "/post/abc");
  assert.equal(appPath("/user/night_owl"), "/user/night_owl");
  assert.equal(appPath("/k3Tq-9fZa"), "/post/k3Tq-9fZa");
  assert.equal(appPath("/night_owl"), "/user/night_owl");
  assert.equal(appPath("/settings/privacy"), null);
  assert.equal(appPath("/"), null);
});

test("without the app the browser stays on the same page", () => {
  const link = appIntent("/post/abc", "https://lambrk.com/post/abc?t=5");
  assert.ok(link.startsWith("intent://lambrk.com/post/abc#Intent;scheme=https;package=com.lambrk.android;"));
  assert.ok(link.includes("S.browser_fallback_url=https%3A%2F%2Flambrk.com%2Fpost%2Fabc%3Ft%3D5;end"));
});

test("the site vouches for the app under its package name", async () => {
  const { default: links } = await import("../public/.well-known/assetlinks.json", { with: { type: "json" } });
  assert.equal(links[0].target.package_name, "com.lambrk.android");
  assert.equal(links[0].target.sha256_cert_fingerprints.length, 2);
});
