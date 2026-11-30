import { test } from "node:test";
import assert from "node:assert/strict";
import { isolateNumbers } from "../src/lib/bidi.ts";

const LRI = "⁦";
const PDI = "⁩";

test("joined numbers in a name are isolated left to right (the compound number flipping in Arabic)", () => {
  assert.equal(isolateNumbers("مشروع تجريبي 1-2"), `مشروع تجريبي ${LRI}1-2${PDI}`);
  assert.equal(isolateNumbers("Phase 2 / 3"), `Phase ${LRI}2 / 3${PDI}`);
  assert.equal(isolateNumbers("Zone 10–12, block 4-5"), `Zone ${LRI}10–12${PDI}, block ${LRI}4-5${PDI}`);
});

test("plain numbers and empty values are left as they are", () => {
  assert.equal(isolateNumbers("شقة 3 غرف في التجمع الخامس"), "شقة 3 غرف في التجمع الخامس");
  assert.equal(isolateNumbers("Mountain View 1.1"), "Mountain View 1.1");
  assert.equal(isolateNumbers(""), "");
  assert.equal(isolateNumbers(null), null);
});
