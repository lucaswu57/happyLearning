import http from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { executeAiChat, getAiServerStatus } from "./server-ai.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(root, "dist");
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".txt": "text/plain; charset=utf-8",
  ".wasm": "application/wasm",
  ".pdf": "application/pdf",
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

async function handleAi(req, res, pathname) {
  if (pathname === "/api/ai/status" && req.method === "GET") {
    const status = await getAiServerStatus(process.env);
    return sendJson(res, 200, status);
  }

  if (pathname === "/api/ai/chat" && req.method === "POST") {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 6 * 1024 * 1024) {
        return sendJson(res, 413, { error: "请求图片或内容过大（上限 6 MB），请压缩后重试。" });
      }
      chunks.push(chunk);
    }

    let payload;
    try {
      payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch {
      return sendJson(res, 400, { error: "无效的 JSON 请求体。" });
    }

    const result = await executeAiChat(payload, process.env);
    return sendJson(res, result.status, result.payload);
  }

  sendJson(res, 404, { error: "Not found" });
}

function serveFile(req, res, filePath) {
  const stat = statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const rel = path.relative(distDir, filePath).replace(/\\/g, "/");
  const cacheControl = rel.startsWith("assets/")
    ? "public, max-age=31536000, immutable"
    : ext === ".html"
      ? "no-cache"
      : "public, max-age=86400";

  const range = req.headers.range;
  if (range && req.method === "GET") {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || start > end) {
        res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        "Content-Type": type,
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": end - start + 1,
        "Cache-Control": cacheControl,
      });
      createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
  }

  res.writeHead(200, {
    "Content-Type": type,
    "Content-Length": stat.size,
    "Accept-Ranges": "bytes",
    "Cache-Control": cacheControl,
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === "/healthz") {
      return sendJson(res, 200, { ok: true });
    }
    if (pathname.startsWith("/api/ai/")) {
      return await handleAi(req, res, pathname);
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return sendJson(res, 405, { error: "Method not allowed" });
    }

    const normalized = path.posix.normalize(pathname).replace(/^\/+/, "");
    if (normalized.startsWith("..") || normalized.includes("/../")) {
      return sendJson(res, 403, { error: "Forbidden" });
    }

    const candidate = path.resolve(distDir, normalized || "index.html");
    const insideDist = candidate === distDir || candidate.startsWith(distDir + path.sep);
    if (!insideDist) {
      return sendJson(res, 403, { error: "Forbidden" });
    }

    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return serveFile(req, res, candidate);
    }

    // SPA fallback for routes without a file extension.
    const indexPath = path.join(distDir, "index.html");
    if (!path.extname(normalized) && existsSync(indexPath)) {
      return serveFile(req, res, indexPath);
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (err) {
    sendJson(res, 500, { error: String(err?.message || err) });
  }
});

server.listen(port, host, () => {
  console.log(`Little Discovery Garden listening on http://${host}:${port}`);
});

for (const sig of ["SIGTERM", "SIGINT"]) {
  process.on(sig, () => {
    server.close(() => process.exit(0));
  });
}
