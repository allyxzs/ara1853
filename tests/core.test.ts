import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, demoResult, clock, MAX_CONTINUOUS_H } from "../src/core.ts";
import { chartSvg } from "../src/grafico.ts";

test("demo totals", () => {
  const r = demoResult();
  assert.equal(r.summary.total_km, 765);
  assert.equal(r.rows.length, 4);
});
test("restriction violations flagged", () => {
  const r = demoResult();
  assert.equal(r.summary.restriction_violations, 2);
  assert.ok(r.notes.some(x => x.includes("RESTRICTION")));
});
test("break inserted after 4.5h continuous", () => {
  const r = plan({ vehicle: { height_m: 3, weight_t: 10 }, start_hour: 6,
    legs: [{ label: "Long", km: 500, avg_kmh: 50 }] });
  assert.ok(Number(r.summary.breaks) >= 1); // 4.5h break, then daily limit triggers a rest
  assert.ok(Number(r.summary.daily_rests) >= 1);
  assert.equal(MAX_CONTINUOUS_H, 4.5);
});
test("daily rest after 9h driving", () => {
  const r = plan({ vehicle: { height_m: 3, weight_t: 10 }, start_hour: 6,
    legs: [{ label: "Very long", km: 1200, avg_kmh: 60 }] });
  assert.ok(Number(r.summary.daily_rests) >= 1);
});
test("clock wraps midnight", () => { assert.equal(clock(25.5), "01:30"); });
test("empty legs rejected", () => {
  assert.throws(() => plan({ vehicle: { height_m: 3, weight_t: 10 }, start_hour: 6, legs: [] }));
});
test("deterministic demo and chart", () => {
  assert.deepEqual(demoResult(), demoResult());
  assert.equal(chartSvg(demoResult()), chartSvg(demoResult()));
  assert.ok(chartSvg(demoResult()).includes("<svg"));
});
