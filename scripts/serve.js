"use strict";

const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const host = "127.0.0.1";
const requestedPort = Number.parseInt(process.env.GITHUB_LAB_PORT || "4173", 10);
const port = Number.isInteger(requestedPort) && requestedPort >= 1 && requestedPort <= 65535
  ? requestedPort
  : 4173;
const root = path.resolve(__dirname, "..");
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function send(response, statusCode, body, contentType) {
  response.writeHead(statusCode, {
    "Content-Type": contentType || "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end(body);
}

const server = http.createServer(function handleRequest(request, response) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${host}:${port}`).pathname);
  } catch (_error) {
    send(response, 400, "Bad request");
    return;
  }

  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const candidate = path.resolve(root, `.${requestedPath}`);
  const staysInsideRoot = candidate.startsWith(`${root}${path.sep}`);
  if (!staysInsideRoot) {
    send(response, 403, "Forbidden");
    return;
  }

  fs.stat(candidate, function handleStat(error, stats) {
    if (error || !stats.isFile()) {
      send(response, 404, "Not found");
      return;
    }

    fs.readFile(candidate, function handleFile(readError, data) {
      if (readError) {
        send(response, 500, "Unable to read file");
        return;
      }
      send(response, 200, data, contentTypes[path.extname(candidate).toLowerCase()]);
    });
  });
});

server.listen(port, host, function reportReady() {
  console.log(`学习任务板正在运行：http://${host}:${port}/`);
  console.log("按 Ctrl+C 停止本机服务器。");
});

function shutdown() {
  server.close(function closeServer() {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
