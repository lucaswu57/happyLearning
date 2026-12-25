// Unified server-side AI handler supporting:
// 1. Google Cloud Vertex AI / Gemini ADC (zero API key on Cloud Run, matching ai-token-radar)
// 2. Gemini Developer API (GEMINI_API_KEY -> generativelanguage.googleapis.com)
// 3. OpenAI-compatible APIs (DeepSeek / ModelScope Qwen / local Ollama)

const METADATA_BASE = "http://metadata.google.internal/computeMetadata/v1";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const FALLBACK_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-4-hydrogen",
];

let cachedToken = { token: "", expiresAt: 0 };
let cachedMetadataProject = null;

async function fetchMetadata(pathSuffix, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${METADATA_BASE}/${pathSuffix}`, {
      headers: { "Metadata-Flavor": "Google" },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function resolveGcpProject(env) {
  const explicit = (env.GOOGLE_CLOUD_PROJECT || env.GCLOUD_PROJECT || "").trim();
  if (explicit) return explicit;
  if (cachedMetadataProject !== null) return cachedMetadataProject;
  const detected = await fetchMetadata("project/project-id");
  cachedMetadataProject = (detected || "").trim();
  return cachedMetadataProject;
}

async function getMetadataAccessToken() {
  if (cachedToken.token && Date.now() < cachedToken.expiresAt - 60000) {
    return cachedToken.token;
  }
  const raw = await fetchMetadata("instance/service-accounts/default/token", 2500);
  if (!raw) return "";
  try {
    const data = JSON.parse(raw);
    if (data.access_token) {
      cachedToken = {
        token: data.access_token,
        expiresAt: Date.now() + (Number(data.expires_in) || 1800) * 1000,
      };
      return cachedToken.token;
    }
  } catch {
    // Ignore malformed metadata response.
  }
  return "";
}

export function messagesToGeminiPayload(messages = [], { temperature = 0.3, maxTokens = 2000, jsonMode = false } = {}) {
  const systemParts = [];
  const contents = [];

  for (const m of messages || []) {
    const text = String(m?.content ?? "").trim();
    const images = Array.isArray(m?.images)
      ? m.images.filter((img) => img && typeof img.data === "string" && img.data.trim())
      : [];
    if (!text && !images.length) continue;
    if (m.role === "system") {
      if (text) systemParts.push({ text });
    } else {
      const parts = [];
      for (const img of images) {
        parts.push({
          inlineData: {
            mimeType: String(img.mimeType || "image/jpeg").trim(),
            data: img.data.trim().replace(/^data:[^;]+;base64,/, ""),
          },
        });
      }
      if (text) parts.push({ text });
      contents.push({
        role: m.role === "assistant" ? "model" : "user",
        parts,
      });
    }
  }

  if (!contents.length) {
    contents.push({ role: "user", parts: [{ text: "请回复确认。" }] });
  }

  const body = {
    contents,
    generationConfig: {
      temperature,
      maxOutputTokens: Math.min(8192, Math.max(256, Number(maxTokens) || 2000)),
    },
  };
  if (systemParts.length) {
    body.systemInstruction = { parts: systemParts };
  }
  if (jsonMode) {
    body.generationConfig.responseMimeType = "application/json";
  }
  return body;
}

export function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .map((p) => (typeof p?.text === "string" ? p.text : ""))
    .join("")
    .trim();
}

export function wrapAsOpenAiResponse(text, model, usageMeta = null) {
  return {
    model,
    choices: [{ index: 0, message: { role: "assistant", content: text }, finish_reason: "stop" }],
    usage: usageMeta
      ? {
          prompt_tokens: usageMeta.promptTokenCount || 0,
          completion_tokens: usageMeta.candidatesTokenCount || 0,
          total_tokens: usageMeta.totalTokenCount || 0,
        }
      : null,
  };
}

function isVertexEnabled(env) {
  const enterprise = env.GOOGLE_GENAI_USE_ENTERPRISE;
  const vertex = env.GOOGLE_GENAI_USE_VERTEXAI;
  const flag = enterprise ?? vertex ?? "true";
  return !["0", "false", "no"].includes(String(flag).toLowerCase());
}

export async function getAiServerStatus(env = process.env) {
  const geminiKey = (env.GEMINI_API_KEY || env.GOOGLE_API_KEY || "").trim();
  const deepseekKey = (env.DEEPSEEK_API_KEY || "").trim();
  const gcpProject = await resolveGcpProject(env);
  const location = (env.GOOGLE_CLOUD_LOCATION || "global").trim();
  const vertexReady = Boolean(isVertexEnabled(env) && gcpProject);

  if (vertexReady) {
    return {
      serverConfigured: true,
      provider: "gemini-vertex",
      baseUrl: "https://aiplatform.googleapis.com",
      location,
      model: (env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim(),
    };
  }
  if (geminiKey) {
    return {
      serverConfigured: true,
      provider: "gemini-api",
      baseUrl: "https://generativelanguage.googleapis.com",
      model: (env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
    };
  }
  if (deepseekKey) {
    return {
      serverConfigured: true,
      provider: "openai-compatible",
      baseUrl: (env.AI_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, ""),
      model: (env.AI_MODEL || "deepseek-chat").trim(),
    };
  }
  return {
    serverConfigured: false,
    provider: "gemini-api",
    baseUrl: "https://generativelanguage.googleapis.com",
    model: (env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
  };
}

async function callGeminiModels({ models, body, mode, apiKey, project, location, accessToken, timeoutMs = 50000 }) {
  let lastError = "Gemini 接口调用失败";
  let lastStatus = 502;

  for (const model of models) {
    const endpoint =
      mode === "vertex"
        ? location === "global"
          ? `https://aiplatform.googleapis.com/v1/projects/${encodeURIComponent(project)}/locations/global/publishers/google/models/${encodeURIComponent(model)}:generateContent`
          : `https://${encodeURIComponent(location)}-aiplatform.googleapis.com/v1/projects/${encodeURIComponent(project)}/locations/${encodeURIComponent(location)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`
        : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const headers = { "Content-Type": "application/json" };
      if (mode === "vertex") headers.Authorization = `Bearer ${accessToken}`;

      const upstream = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      const text = await upstream.text();
      let parsed = null;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }

      if (upstream.ok) {
        const content = extractGeminiText(parsed);
        if (content) {
          return {
            status: 200,
            payload: wrapAsOpenAiResponse(content, model, parsed?.usageMetadata),
          };
        }
        lastStatus = 502;
        lastError = `Gemini（${model}）返回了空内容`;
        continue;
      }

      lastStatus = upstream.status;
      lastError = parsed?.error?.message || text.slice(0, 260) || `HTTP ${upstream.status}`;
      // Fail fast only on 401 (invalid auth); continue fallback models on 403/404 (model tier/availability).
      if (upstream.status === 401) {
        break;
      }
    } catch (err) {
      lastStatus = 502;
      lastError = err?.name === "AbortError" ? "连接 Gemini 超时，请稍后再试。" : String(err?.message || err);
    } finally {
      clearTimeout(timer);
    }
  }

  return { status: lastStatus, payload: { error: `Gemini 请求失败：${lastError}` } };
}

export async function executeAiChat(payload = {}, env = process.env) {
  const reqKey = String(payload.apiKey || "").trim();
  const reqBase = String(payload.baseUrl || "").trim().replace(/\/+$/, "");
  const reqModel = String(payload.model || "").trim();
  const reqProvider = String(payload.provider || "").trim();

  const geminiKey = (env.GEMINI_API_KEY || env.GOOGLE_API_KEY || "").trim();
  const deepseekKey = (env.DEEPSEEK_API_KEY || "").trim();
  const gcpProject = await resolveGcpProject(env);
  const gcpLocation = (env.GOOGLE_CLOUD_LOCATION || "global").trim();
  const vertexReady = Boolean(isVertexEnabled(env) && gcpProject);

  // Determine whether caller explicitly asked for Gemini or OpenAI-compatible provider
  const wantsGeminiApi =
    reqProvider === "gemini-api" ||
    /generativelanguage\.googleapis\.com/i.test(reqBase) ||
    (!reqBase && /^gemini/i.test(reqModel) && Boolean(reqKey));

  const wantsOpenAiCompat =
    Boolean(reqBase) &&
    !/googleapis\.com/i.test(reqBase) &&
    (Boolean(reqKey) || /127\.0\.0\.1|localhost/.test(reqBase));

  // Case 1: Caller supplied explicit Gemini Developer API Key
  if (wantsGeminiApi && (reqKey || geminiKey)) {
    const models = [...new Set([reqModel || env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean))];
    const body = messagesToGeminiPayload(payload.messages, {
      temperature: payload.temperature ?? 0.3,
      maxTokens: payload.max_tokens || 2400,
      jsonMode: Boolean(payload.jsonMode),
    });
    return await callGeminiModels({ models, body, mode: "api-key", apiKey: reqKey || geminiKey });
  }

  // Case 2: Caller explicitly configured an OpenAI-compatible provider (DeepSeek / Qwen / Ollama)
  if (wantsOpenAiCompat) {
    return await callOpenAiCompatible({
      baseUrl: reqBase,
      apiKey: reqKey,
      model: reqModel || env.AI_MODEL || "deepseek-chat",
      payload,
    });
  }

  // Case 3: Server-managed Vertex AI / Gemini ADC (Cloud Run native, zero API Key!)
  if (vertexReady) {
    const accessToken = await getMetadataAccessToken();
    if (accessToken) {
      const preferred = reqModel || env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
      const models = [...new Set([preferred, ...FALLBACK_GEMINI_MODELS].filter(Boolean))];
      const body = messagesToGeminiPayload(payload.messages, {
        temperature: payload.temperature ?? 0.3,
        maxTokens: payload.max_tokens || 2400,
        jsonMode: Boolean(payload.jsonMode),
      });
      return await callGeminiModels({
        models,
        body,
        mode: "vertex",
        project: gcpProject,
        location: gcpLocation,
        accessToken,
      });
    }
    if (!geminiKey && !deepseekKey) {
      return {
        status: 500,
        payload: {
          error: "已检测到 GOOGLE_CLOUD_PROJECT，但未获取到运行环境元数据访问令牌（本地开发请配置 GEMINI_API_KEY）。",
        },
      };
    }
  }

  // Case 4: Server-managed GEMINI_API_KEY
  if (geminiKey) {
    const models = [...new Set([reqModel || env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-2.5-flash", "gemini-2.0-flash"].filter(Boolean))];
    const body = messagesToGeminiPayload(payload.messages, {
      temperature: payload.temperature ?? 0.3,
      maxTokens: payload.max_tokens || 2400,
      jsonMode: Boolean(payload.jsonMode),
    });
    return await callGeminiModels({ models, body, mode: "api-key", apiKey: geminiKey });
  }

  // Case 5: Server-managed DEEPSEEK_API_KEY fallback
  if (deepseekKey) {
    return await callOpenAiCompatible({
      baseUrl: (env.AI_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, ""),
      apiKey: deepseekKey,
      model: reqModel || env.AI_MODEL || "deepseek-chat",
      payload,
    });
  }

  return {
    status: 400,
    payload: {
      error: "尚未配置 Gemini API Key。请在 Cloud Run 启用 Vertex AI（GOOGLE_CLOUD_PROJECT）或设置 GEMINI_API_KEY，或在「家长空间 → AI 引擎」中填写。",
    },
  };
}

async function callOpenAiCompatible({ baseUrl, apiKey, model, payload }) {
  const endpoint = baseUrl.endsWith("/chat/completions") ? baseUrl : `${baseUrl}/chat/completions`;
  const isReasoner = /reasoner/i.test(model);
  const upstreamBody = {
    model,
    messages: payload.messages || [],
    max_tokens: payload.max_tokens || 2400,
  };
  if (!isReasoner) {
    upstreamBody.temperature = payload.temperature ?? 0.3;
    if (payload.jsonMode) upstreamBody.response_format = { type: "json_object" };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(upstreamBody),
      signal: controller.signal,
    });
    const text = await upstream.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { error: text.slice(0, 260) };
    }
    return { status: upstream.status, payload: parsed };
  } catch (err) {
    return {
      status: 502,
      payload: {
        error: err?.name === "AbortError" ? "连接 AI 接口超时，请稍后再试。" : `调用 AI 接口失败：${err?.message || err}`,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
