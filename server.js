const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");
const PORT = Number(process.env.PORT) || 3000;
const rateLimits = new Map();

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(MESSAGES_FILE)) fs.writeFileSync(MESSAGES_FILE, "[]", "utf8");

const mime = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".ico": "image/x-icon"
};

function send(res, status, payload, type = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cache-Control": "no-store"
  });
  res.end(type.startsWith("application/json") ? JSON.stringify(payload) : payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk;
      if (body.length > 12_000) {
        reject(new Error("Message is too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); }
      catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function clean(value, max) {
  return String(value || "").trim().replace(/[<>]/g, "").slice(0, max);
}

async function handleContact(req, res) {
  const ip = req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const recent = (rateLimits.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return send(res, 429, { ok: false, message: "Too many attempts. Please try again later." });
  recent.push(now);
  rateLimits.set(ip, recent);

  let input;
  try { input = await readBody(req); }
  catch (err) { return send(res, 400, { ok: false, message: err.message }); }

  // Honeypot field: real visitors leave this hidden field empty.
  if (input.website) return send(res, 200, { ok: true, message: "Thanks! Your message has been received." });

  const name = clean(input.name, 80);
  const email = clean(input.email, 120);
  const subject = clean(input.subject, 120);
  const message = clean(input.message, 3000);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (name.length < 2 || !emailOk || subject.length < 3 || message.length < 10) {
    return send(res, 400, { ok: false, message: "Please complete every field with valid details." });
  }

  const entry = {
    id: require("node:crypto").randomUUID(),
    name, email, subject, message,
    receivedAt: new Date().toISOString()
  };

  try {
    const saved = JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf8"));
    saved.push(entry);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(saved, null, 2), { encoding: "utf8", mode: 0o600 });
    return send(res, 201, { ok: true, message: "Message received! I’ll get back to you soon." });
  } catch {
    return send(res, 500, { ok: false, message: "Could not save your message. Please email me directly." });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, { ok: true, service: "portfolio-api" });
  }
  if (req.method === "POST" && url.pathname === "/api/contact") return handleContact(req, res);
  if (url.pathname.startsWith("/api/")) return send(res, 404, { ok: false, message: "API route not found." });
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { ok: false, message: "Method not allowed." });

  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") pathname = "/index.html";
  const filePath = path.resolve(PUBLIC, "." + pathname);
  if (!filePath.startsWith(PUBLIC + path.sep) && filePath !== path.join(PUBLIC, "index.html")) {
    return send(res, 403, "Forbidden", "text/plain; charset=utf-8");
  }

  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, "Page not found", "text/plain; charset=utf-8");
    res.writeHead(200, {
      "Content-Type": mime[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin"
    });
    if (req.method === "HEAD") return res.end();
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`\nPortfolio running at http://localhost:${PORT}`);
  console.log("Press Ctrl + C to stop the server.\n");
});