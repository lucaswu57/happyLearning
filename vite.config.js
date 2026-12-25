import { defineConfig, loadEnv } from "vite";
import { executeAiChat, getAiServerStatus } from "./server-ai.mjs";

function aiProxyPlugin() {
  let env = {};

  function mergedEnv() {
    return { ...process.env, ...env };
  }

  function createMiddleware() {
    return async (req, res, next) => {
      if (!req.url?.startsWith("/api/ai/")) return next();
      res.setHeader("Content-Type", "application/json; charset=utf-8");

      if (req.url === "/api/ai/status" && req.method === "GET") {
        const status = await getAiServerStatus(mergedEnv());
        res.statusCode = 200;
        res.end(JSON.stringify(status));
        return;
      }

      if (req.url === "/api/ai/chat" && req.method === "POST") {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 6 * 1024 * 1024) {
            res.statusCode = 413;
            res.end(JSON.stringify({ error: "请求图片或内容过大（上限 6 MB），请压缩后重试。" }));
            return;
          }
          chunks.push(chunk);
        }

        let payload;
        try {
          payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "无效的 JSON 请求体。" }));
          return;
        }

        const result = await executeAiChat(payload, mergedEnv());
        res.statusCode = result.status;
        res.end(JSON.stringify(result.payload));
        return;
      }

      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Not found" }));
    };
  }

  return {
    name: "garden-ai-proxy",
    configResolved(config) {
      env = loadEnv(config.mode, config.root, "");
    },
    configureServer(server) {
      server.middlewares.use(createMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [aiProxyPlugin()],
});
