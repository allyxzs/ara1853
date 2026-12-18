import { readFileSync } from "node:fs";
import { plan, demoResult, type Input, type Result } from "./core.ts";
import { chartSvg } from "./grafico.ts";
import { serve } from "./servidor.ts";

function show(res: Result): void {
  console.log("ARA 1853 — Truck Route Planner (demo, 2026-12-18)");
  for (const r of res.rows) console.log(`- ${r.label.padEnd(24)} ${String(r.value).padStart(10)}  ${r.detail}`);
  console.log(Object.entries(res.summary).map(([k, v]) => `${k}=${v}`).join(" · "));
  for (const note of res.notes) console.log("* " + note);
}
const args = process.argv.slice(2);
const li = args.indexOf("--lang");
if (li >= 0) args.splice(li, 2); // CLI output stays in English; page/READMEs are trilingual
const cmd = args[0];
if (cmd === "--version") console.log("ara1853 1.0.0");
else if (cmd === "demo") show(demoResult());
else if (cmd === "plan") {
  if (!args[1]) { console.error("usage: ara1853 plan <file.json>"); process.exit(2); }
  show(plan(JSON.parse(readFileSync(args[1], "utf-8")) as Input));
} else if (cmd === "grafico") process.stdout.write(chartSvg(demoResult()));
else if (cmd === "serve") serve();
else { console.log("usage: ara1853 demo | plan <file.json> | grafico | serve | --version [--lang en|pt|es]"); if (cmd) process.exit(2); }
