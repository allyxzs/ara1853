import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PAGE } from "../src/pagina.ts";

test("three dictionaries with identical keys", () => {
  const m = PAGE.match(/const I18N=(\{.*?\});/s);
  assert.ok(m);
  const d = JSON.parse(m[1]) as Record<string, Record<string, string>>;
  assert.deepEqual(Object.keys(d).sort(), ["en", "es", "pt"]);
  assert.deepEqual(Object.keys(d.pt).sort(), Object.keys(d.en).sort());
  assert.deepEqual(Object.keys(d.es).sort(), Object.keys(d.en).sort());
});
test("selector and saved preference", () => {
  for (const token of ['data-lang="en"', 'data-lang="pt"', 'data-lang="es"', "localStorage", "ara1853-lang"])
    assert.ok(PAGE.includes(token), token);
});
test("READMEs exist and cross-link", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const text = readFileSync(new URL("../" + f, import.meta.url), "utf-8");
    for (const other of ["README.md", "README.pt-BR.md", "README.es.md"])
      assert.ok(text.includes(other), `${f} links ${other}`);
  }
});
