// Petit serveur du site pour Railway (aucune dépendance). GitHub Pages ne l'utilise pas.
// Il sert les fichiers du site et remplace l'adresse loopace.fr par l'adresse visitée,
// pour que les aperçus dans les messageries marchent aussi sur l'adresse de test Railway.
const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = __dirname;
const PORT = process.env.PORT || 8080;
const SITE_BASE = "https://loopace.fr/";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
};
const TEXT = new Set([".html", ".css", ".js", ".json", ".txt", ".svg"]);
const PRIVATE = new Set(["server.js", "package.json", "package-lock.json"]);

// Fichier public correspondant à l'adresse demandée, ou null
function publicFile(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.some((p) => /[\\:\0]/.test(p) || p === "node_modules" || p.startsWith("_") || (p.startsWith(".") && p !== ".well-known"))) return null;
  if (parts.length === 1 && PRIVATE.has(parts[0].toLowerCase())) return null;
  if (pathname.endsWith("/")) parts.push("index.html");
  let file = path.join(ROOT, ...parts);
  if (!path.extname(file)) file += ".html"; // adresses courtes : /parcours sert parcours.html, comme GitHub Pages
  if (!TYPES[path.extname(file).toLowerCase()]) return null;
  try { return fs.statSync(file).isFile() ? file : null; } catch { return null; }
}

function send(req, res, status, file, versioned) {
  const ext = path.extname(file).toLowerCase();
  let body = fs.readFileSync(file);
  if (ext === ".html") {
    const host = /^[a-z0-9.-]+(:\d+)?$/i.test(req.headers.host || "") ? req.headers.host : "localhost";
    const proto = req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
    body = Buffer.from(body.toString("utf8")
      .replaceAll(SITE_BASE, `${proto}://${host}/`));
  }
  const headers = {
    "Content-Type": TYPES[ext],
    // Les fichiers appelés avec ?v=N changent d'adresse à chaque version : gardés longtemps
    "Cache-Control": ext === ".html" ? "no-cache" : versioned ? "public, max-age=31536000, immutable" : "public, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  };
  if (TEXT.has(ext)) {
    headers.Vary = "Accept-Encoding";
    if (/\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
      body = zlib.gzipSync(body);
      headers["Content-Encoding"] = "gzip";
    }
  }
  headers["Content-Length"] = body.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}

http.createServer((req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" });
      return res.end();
    }
    const [rawPath, query = ""] = req.url.split("?");
    let pathname;
    try { pathname = decodeURIComponent(rawPath); } catch { pathname = "/introuvable"; }
    if (pathname === "/p") {
      res.writeHead(301, { Location: "/p/" });
      return res.end();
    }
    const file = publicFile(pathname);
    if (file) return send(req, res, 200, file, /(^|&)v=/.test(query));
    send(req, res, 404, path.join(ROOT, "404.html"));
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(PORT, () => console.log(`Loopace : port ${PORT}`));
