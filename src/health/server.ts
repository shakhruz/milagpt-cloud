import { createServer } from "node:http";

/** Start a minimal health check HTTP server */
export function startHealthServer(port: number): void {
  const server = createServer((req, res) => {
    if (req.url === "/health" || req.url === "/") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", uptime: process.uptime() }));
      return;
    }
    res.writeHead(404);
    res.end("Not Found");
  });

  server.listen(port, () => {
    console.log(`Health server listening on :${port}`);
  });
}
