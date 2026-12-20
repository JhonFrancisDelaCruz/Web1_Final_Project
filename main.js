"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8"
};

function resolveRequestPath(requestUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestUrl, "http://localhost").pathname);
  } catch {
    return null;
  }

  if (pathname.includes(String.fromCharCode(0))) return null;
  const relativePath = pathname.replace(/^\/+/, "");
  const resolved = path.resolve(ROOT, relativePath || "index.html");
  const relative = path.relative(ROOT, resolved);

  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return resolved;
}

function isAppRoute(pathname) {
  return pathname === "/" ||
    pathname === "/discover" ||
    pathname === "/restaurants" ||
    pathname.startsWith("/restaurants/") ||
    pathname === "/checkout" ||
    pathname.startsWith("/reserve/") ||
    pathname === "/activity" ||
    pathname === "/partners" ||
    pathname === "/about" ||
    pathname === "/privacy" ||
    pathname === "/terms" ||
    pathname === "/login" ||
    pathname === "/register";
}

function sendFile(response, filePath, method) {
  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("404 — File not found");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": extension === ".html" ? "no-store" : "public, max-age=300"
    });

    if (method === "HEAD") {
      response.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      if (!response.headersSent) response.writeHead(500);
      response.end("500 — Unable to read file");
    });
    stream.pipe(response);
  });
}

const server = http.createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
    response.end("Method not allowed");
    return;
  }

  const pathname = (() => {
    try { return decodeURIComponent(new URL(request.url, "http://localhost").pathname).replace(/\/+$/, "") || "/"; }
    catch { return ""; }
  })();

  const requestedFile = resolveRequestPath(request.url);
  if (!requestedFile) {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("400 — Invalid path");
    return;
  }

  fs.stat(requestedFile, (error, stats) => {
    if (!error && stats.isDirectory()) {
      sendFile(response, path.join(requestedFile, "index.html"), request.method);
      return;
    }
    if (!error && stats.isFile()) {
      sendFile(response, requestedFile, request.method);
      return;
    }
    if (isAppRoute(pathname)) {
      sendFile(response, path.join(ROOT, "index.html"), request.method);
      return;
    }
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("404 — Page not found");
  });
});

server.listen(PORT, HOST, () => {
  process.stdout.write("\nAdili is running at http://" + HOST + ":" + PORT + "\n");
  process.stdout.write("Press Ctrl+C to stop the local server.\n\n");
});

server.on("error", error => {
  if (error.code === "EADDRINUSE") {
    process.stderr.write("Port " + PORT + " is already in use. Close the other server or run with PORT=3001.\n");
  } else {
    process.stderr.write(error.message + "\n");
  }
  process.exitCode = 1;
});
