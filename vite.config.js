import { defineConfig, loadEnv } from "vite";

function aiProxyPlugin() {
  let env = {};

  function createMiddleware() {
    return async (req, res, next) => {
      if (!req.url?.startsWith("/api/ai/")) return next();
      const apiKey = (env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY || "").trim();
      const baseUrl = (env.AI_BASE_URL || process.env.AI_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
      const model = (env.AI_MODEL || process.env.AI_MODEL || "deepseek-chat").trim();

      res.setHeader("Content-Type", "application/json; charset=utf-8");

      if (req.url === "/api/ai/status" && req.method === "GET") {
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            serverConfigured: Boolean(apiKey),
            baseUrl,
            model,
          }),
        );
        return;
      }

      if (req.url === "/api/ai/chat" && req.method === "POST") {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 512 * 1024) {
            res.statusCode = 413;
            res.end(JSON.stringify({ error: "请求内容过大，请缩短教材文本后重试。" }));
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

        const effectiveKey = (payload.apiKey || apiKey || "").trim();
        const effectiveBase = (payload.baseUrl || baseUrl).replace(/\/+$/, "");
        const effectiveModel = (payload.model || model).trim();

        if (!effectiveKey && !effectiveBase.includes("127.0.0.1") && !effectiveBase.includes("localhost")) {
          res.statusCode = 400;
          res.end(
            JSON.stringify({
              error: "尚未配置 DeepSeek API Key。请在项目根目录 .env 中设置 DEEPSEEK_API_KEY，或在「家长空间 → AI 引擎设置」中填写。",
            }),
          );
          return;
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
          res.statusCode = upstream.status;
          res.end(text);
        } catch (err) {
          res.statusCode = 502;
          res.end(
            JSON.stringify({
              error:
                err?.name === "AbortError"
                  ? "连接 DeepSeek 超时，请稍后再试。"
                  : `调用 AI 接口失败：${err?.message || err}`,
            }),
          );
        } finally {
          clearTimeout(timer);
        }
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
