const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { hourly, geminiHourly, scenarios, table } = require("../scripts/costs");

const costGuide = path.join(__dirname, "../docs/costs.md");
test(
  "the published cost guide matches the calculator",
  {
    skip:
      !fs.existsSync(costGuide) &&
      "The cost guide is not included in this repository.",
  },
  () => {
    const doc = fs.readFileSync(costGuide, "utf8");
    assert(doc.includes(table()));
  },
);

test("cost estimates match the calculator", () => {
  const regular = hourly(scenarios[1]);
  assert.equal(regular.realtime.toFixed(2), "1.33");
  assert.equal(regular.gateway.toFixed(2), "0.92");
  assert.equal(regular.router.toFixed(2), "0.55");
  assert.equal(regular.deepseek.toFixed(2), "0.02");
  assert.equal(geminiHourly(scenarios[1]).toFixed(2), "0.63");
  assert.equal(geminiHourly(scenarios[1], 120).toFixed(2), "3.08");
  assert.equal(hourly(scenarios[1], 0).realtime.toFixed(2), "2.55");
});
