import http from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
  const envKey = (process.env.DEEPSEEK_API_KEY || "").trim();
  const envBase = (process.env.AI_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
  const envModel = (process.env.AI_MODEL || "deepseek-chat").trim();

  if (pathname === "/api/ai/status" && req.method === "GET") {
    return sendJson(res, 200, {
      serverConfigured: Boolean(envKey),
      baseUrl: envBase,
      model: envModel,
    });
  }

  if (pathname === "/api/ai/chat" && req.method === "POST") {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 512 * 1024) {
        return sendJson(res, 413, { error: "请求内容过大，请缩短教材文本后重试。" });
      }
      chunks.push(chunk);
    }

    let payload;
    try {
      payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    } catch {
      return sendJson(res, 400, { error: "无效的 JSON 请求体。" });
    }

    const effectiveKey = String(payload.apiKey || envKey || "").trim();
    const effectiveBase = String(payload.baseUrl || envBase).trim().replace(/\/+$/, "");
    const effectiveModel = String(payload.model || envModel).trim();

    if (!effectiveKey && !effectiveBase.includes("127.0.0.1") && !effectiveBase.includes("localhost")) {
      return sendJson(res, 400, {
        error: "尚未配置 DeepSeek API Key。请在 Cloud Run 环境变量中设置 DEEPSEEK_API_KEY，或在「家长空间 → AI 引擎设置」中填写。",
      });
    }

    const endpoint = effectiveBase.endsWith("/chat/completions")
      ? effectiveBase
      : `${effectiveBase}/chat/completions`;

    const isReasoner = /reasoner/i.test(effectiveModel);
    const upstreamBody = {
      model: effectiveModel,
      messages: payload.messages || [],
      max_tokens: payload.max_tokens || 2000,
    };
    if (!isReasoner) {
      upstreamBody.temperature = payload.temperature ?? 0.3;
      if (payload.jsonMode) {
        upstreamBody.response_format = { type: "json_object" };
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 50000);
    try {
      const headers = { "Content-Type": "application/json" };
      if (effectiveKey) headers.Authorization = `Bearer ${effectiveKey}`;
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(upstreamBody),
        signal: controller.signal,
      });
      const text = await upstream.text();
      res.writeHead(upstream.status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(text);
    } catch (err) {
      sendJson(res, 502, {
        error:
          err?.name === "AbortError"
            ? "连接 DeepSeek 超时，请稍后再试。"
            : `调用 AI 接口失败：${err?.message || err}`,
      });
    } finally {
      clearTimeout(timer);
    }
    return;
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
