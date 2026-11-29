
const http = require("http");
const fs = require("fs");
const path = require("path");

const SHARED_FILE = path.join(__dirname, "ust_shared_state.json");
function readSharedState() {
  try { return JSON.parse(fs.readFileSync(SHARED_FILE, "utf8")); } catch (_) { return null; }
}
function writeSharedState(obj) {
  fs.writeFileSync(SHARED_FILE, JSON.stringify(obj, null, 2), "utf8");
}

const PORT = Number(process.env.ADMIN_PORT || process.env.PORT || 3000);
const ADMIN_FILE = path.join(__dirname, "public-admin.html");

const server = http.createServer((req, res) => {
  if (req.url === "/api/shared-state" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    return res.end(JSON.stringify({ ok: true, state: readSharedState() }));
  }
  if (req.url === "/api/shared-state" && req.method === "POST") {
    const chunks = [];
    req.on("data", chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    const body = Buffer.concat(chunks).toString("utf8");
    req.on("end", () => {
      try {
        const body = Buffer.concat(chunks).toString("utf8");
        const parsed = JSON.parse(body || "{}");
        writeSharedState(parsed.state || parsed);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: "Invalid JSON" }));
      }
    });
    return;
  }
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: true, port: PORT, file: ADMIN_FILE }));
  }
  try {
    const htmlPage = fs.readFileSync(ADMIN_FILE, "utf8");
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate"
    });
    res.end(htmlPage);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Error reading public-admin.html: " + err.message);
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("UST Admin Server running on http://0.0.0.0:" + PORT);
});
