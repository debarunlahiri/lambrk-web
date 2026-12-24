import { test } from "node:test";
import assert from "node:assert/strict";

import { formatLabel, formatSize, initials } from "../src/lib/admin/format.ts";

test("file sizes are shown in the largest unit that fits", () => {
  assert.deepEqual([0, 999, 1000, 2_500_000, 3_200_000_000].map(formatSize), ["0 B", "999 B", "1 KB", "2.5 MB", "3.2 GB"]);
});

test("stored values read as words", () => {
  assert.equal(formatLabel("hate_speech"), "Hate speech");
});

test("initials stand in for a missing picture", () => {
  assert.equal(initials("Debarun Lahiri"), "DL");
  assert.equal(initials("night_owl.writes"), "NW");
  assert.equal(initials("zed"), "Z");
  assert.equal(initials("  "), "?");
});
