import { createServer, type Server } from "node:http";
import { plan, demoResult, type Input } from "./core.ts";
import { PAGE } from "./pagina.ts";
export const PORT = 18530;
export function makeServer(): Server {
  return createServer((req, res) => {
    const send = (code: number, body: string, type = "application/json") => {
      res.writeHead(code, { "Content-Type": type }); res.end(body);
    };
    if (req.method === "GET" && req.url === "/") return send(200, PAGE, "text/html; charset=utf-8");
    if (req.method === "GET" && req.url === "/api/health")
      return send(200, JSON.stringify({ ok: true, agente: "ara1853", porta: PORT }));
    if (req.method === "GET" && req.url === "/api/demo") return send(200, JSON.stringify(demoResult()));
    if (req.method === "POST" && req.url === "/api/plan") {
      let raw = "";
      req.on("data", c => { raw += c; });
      req.on("end", () => {
        try { send(200, JSON.stringify(plan(JSON.parse(raw || "{}") as Input))); }
        catch (e) { send(400, JSON.stringify({ error: String((e as Error).message ?? e) })); }
      });
      return;
    }
    send(404, JSON.stringify({ error: "not found" }));
  });
}
export function serve(port: number = PORT): void {
  makeServer().listen(port, "127.0.0.1", () => console.log(`ARA 1853 at http://127.0.0.1:${port} (local only)`));
}
