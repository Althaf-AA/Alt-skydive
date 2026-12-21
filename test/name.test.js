const test = require("node:test");
const assert = require("node:assert/strict");
const { DEFAULT_NAME, isLegacyDefault } = require("../app/name");

test("legacy assistant names resolve to the Althaf default", () => {
  assert.equal(isLegacyDefault("Syam"), true);
  assert.equal(isLegacyDefault("Shyam"), true);
  assert.equal(isLegacyDefault(DEFAULT_NAME), false);
});
