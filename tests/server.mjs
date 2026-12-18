import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  messagesToGeminiPayload,
  extractGeminiText,
  wrapAsOpenAiResponse,
} from "../server-ai.mjs";

// 0. Gemini payload adapter unit checks
const gPayload = messagesToGeminiPayload(
  [
    { role: "system", content: "只输出 JSON" },
    { role: "user", content: "测试" },
    { role: "assistant", content: "收到" },
  ],
  { temperature: 0.2, maxTokens: 800, jsonMode: true },
);
assert.equal(gPayload.systemInstruction.parts[0].text, "只输出 JSON");
assert.equal(gPayload.contents[0].role, "user");
assert.equal(gPayload.contents[1].role, "model");
assert.equal(gPayload.generationConfig.responseMimeType, "application/json");
assert.equal(
  extractGeminiText({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }),
  '{"ok":true}',
);
assert.equal(
  wrapAsOpenAiResponse('{"ok":true}', "gemini-4-hydrogen").choices[0].message.content,
  '{"ok":true}',
);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (!existsSync(path.join(root, "dist", "index.html"))) {
  throw new Error("dist/index.html is missing; run `npm run build` before tests/server.mjs");
}

const port = 18080 + Math.floor(Math.random() * 1000);
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["server.mjs"], {
  cwd: root,
  stdio: "pipe",
  env: {
    ...process.env,
    HOST: "127.0.0.1",
    PORT: String(port),
    GEMINI_API_KEY: "",
    GOOGLE_API_KEY: "",
    GOOGLE_CLOUD_PROJECT: "",
    GOOGLE_GENAI_USE_ENTERPRISE: "false",
    DEEPSEEK_API_KEY: "",
  },
});

async function waitReady() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${base}/healthz`);
      if (res.ok) return;
    } catch {
      // Wait for listen.
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("Production server failed to start in time");
}

try {
  await waitReady();

  // 1. Health check
  const health = await fetch(`${base}/healthz`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { ok: true });

  // 2. Index HTML & SPA fallback
  const index = await fetch(`${base}/`);
  assert.equal(index.status, 200);
  assert.match(index.headers.get("content-type") || "", /text\/html/);
  assert.match(await index.text(), /小小发现园/);

  const spa = await fetch(`${base}/parent/ai`);
  assert.equal(spa.status, 200);
  assert.match(spa.headers.get("content-type") || "", /text\/html/);

  // 3. Range streaming for bundled audio asset
  const rangeRes = await fetch(`${base}/music/star.mp3`, {
    headers: { Range: "bytes=0-99" },
  });
  assert.equal(rangeRes.status, 206);
  assert.match(rangeRes.headers.get("content-range") || "", /^bytes 0-99\//);
  const bytes = new Uint8Array(await rangeRes.arrayBuffer());
  assert.equal(bytes.length, 100);

  // 4. AI status & missing key protection
  const statusRes = await fetch(`${base}/api/ai/status`);
  assert.equal(statusRes.status, 200);
  const statusJson = await statusRes.json();
  assert.equal(statusJson.serverConfigured, false);
  assert.equal("apiKey" in statusJson, false);

  const chatRes = await fetch(`${base}/api/ai/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hi" }] }),
  });
  assert.equal(chatRes.status, 400);
  const chatJson = await chatRes.json();
  assert.match(chatJson.error, /Gemini API Key/);

  // 5. Path traversal protection
  const escapeRes = await fetch(`${base}/%2e%2e/package.json`);
  assert.notEqual(escapeRes.status, 200);

  // 6. Cloud Build user-specified service account config sanity check
  const cbYaml = readFileSync(path.join(root, "cloudbuild.yaml"), "utf8");
  assert.match(cbYaml, /logging:\s*CLOUD_LOGGING_ONLY/);
  assert.match(cbYaml, /--port=8080/);

  console.log("PASS server: healthz, static/SPA, Range 206 audio, AI proxy status, traversal guard & cloudbuild.yaml");
} finally {
  server.kill();
}
