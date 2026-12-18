import { test } from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "../src/servidor.ts";
import type { AddressInfo } from "node:net";

test("health, demo and page endpoints", async () => {
  const srv = makeServer();
  await new Promise<void>(r => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  try {
    const health = await (await fetch(base + "/api/health")).json() as Record<string, unknown>;
    assert.equal(health.ok, true); assert.equal(health.agente, "ara1853"); assert.equal(health.porta, 18530);
    const demo = await (await fetch(base + "/api/demo")).json() as { rows: unknown[] };
    assert.equal(demo.rows.length, 4);
    const page = await (await fetch(base + "/")).text();
    assert.ok(page.includes("ARA 1853"));
  } finally { srv.close(); }
});
