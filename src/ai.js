import { causeKinds, subjects } from "./lessons.js";
import { normalizeScene3D, defaultScene3D } from "./visual3d.js";

export const AI_CONFIG_KEY = "little-discovery-garden.ai.v1";

export const AI_PRESETS = {
  "gemini-cloud": {
    label: "Google Gemini（Cloud Run 云端免密钥 / 推荐）",
    provider: "gemini-vertex",
    baseUrl: "https://aiplatform.googleapis.com",
    model: "gemini-2.5-flash",
  },
  "gemini-api": {
    label: "Google Gemini API（AI Studio 密钥）",
    provider: "gemini-api",
    baseUrl: "https://generativelanguage.googleapis.com",
    model: "gemini-2.5-flash",
  },
  deepseek: {
    label: "DeepSeek Chat（兼容模式）",
    provider: "openai-compatible",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat",
  },
  modelscope: {
    label: "魔搭社区 Qwen（OpenAI 兼容）",
    provider: "openai-compatible",
    baseUrl: "https://api-inference.modelscope.cn/v1",
    model: "Qwen/Qwen2.5-72B-Instruct",
  },
  ollama: {
    label: "本地 Ollama（家庭私有零联网）",
    provider: "openai-compatible",
    baseUrl: "http://127.0.0.1:11434/v1",
    model: "qwen2.5:7b",
  },
};

export const DEMO_TEXTBOOKS = {
  garden: {
    title: "生活安全 · 认识红绿灯",
    text: "过马路时先看人行横道信号灯。红灯亮了停一停，站在安全线后面等；绿灯亮了先向左看、再向右看，拉好大人的手走斑马线；黄灯闪一闪，准备停下不抢跑。",
  },
  primary: {
    title: "三年级科学 · 水的三态变化",
    text: "水在自然界有固态、液态和气态三种状态。温度降到 0℃ 以下，液态水会结成固态的冰；常温下是会流动的液态水；加热到 100℃ 沸腾时，水会变成看不见的水蒸气（气态），遇冷又会凝结成小水珠。",
  },
  junior: {
    title: "八年级物理 · 光的折射现象",
    text: "光从空气斜射入水中时，传播方向会发生偏折，折射角小于入射角；当光垂直射入水面时，传播方向不变。因此，站在岸边看水里的鱼或插在水杯里的筷子，看到的其实是比实际位置更浅的虚像。",
  },
  senior: {
    title: "高中物理 · 平抛运动的分解与规律",
    text: "将物体以一定水平初速度 v₀ 抛出，不计空气阻力，物体只在重力作用下做平抛运动。平抛运动可分解为水平方向的匀速直线运动（x = v₀t）与竖直方向的自由落体运动（y = ½gt²）。两方向运动相互独立，落地时间只由抛出高度决定，与水平初速度大小无关。",
  },
};

const defaultConfig = () => ({
  preset: "gemini-cloud",
  baseUrl: AI_PRESETS["gemini-cloud"].baseUrl,
  model: AI_PRESETS["gemini-cloud"].model,
  apiKey: "",
});

export function loadAiConfig() {
  try {
    const raw = globalThis.localStorage?.getItem(AI_CONFIG_KEY);
    if (!raw) return defaultConfig();
    const parsed = JSON.parse(raw);
    const preset = AI_PRESETS[parsed.preset] ? parsed.preset : "gemini-cloud";
    return {
      ...defaultConfig(),
      ...parsed,
      preset,
      baseUrl: String(parsed.baseUrl || AI_PRESETS[preset].baseUrl).trim(),
      model: String(parsed.model || AI_PRESETS[preset].model).trim(),
      apiKey: String(parsed.apiKey || "").trim(),
    };
  } catch {
    return defaultConfig();
  }
}

export function saveAiConfig(cfg) {
  const preset = AI_PRESETS[cfg.preset] ? cfg.preset : "gemini-cloud";
  const next = {
    preset,
    baseUrl: String(cfg.baseUrl || AI_PRESETS[preset].baseUrl).trim().replace(/\/+$/, ""),
    model: String(cfg.model || AI_PRESETS[preset].model).trim(),
    apiKey: String(cfg.apiKey || "").trim(),
  };
  globalThis.localStorage?.setItem(AI_CONFIG_KEY, JSON.stringify(next));
  return next;
}

let cachedServerStatus = null;

export async function getServerAiStatus(force = false) {
  if (cachedServerStatus && !force) return cachedServerStatus;
  if (typeof fetch !== "function" || !globalThis.location?.origin?.startsWith("http")) {
    return { available: false, serverConfigured: false, provider: "gemini-api" };
  }
  try {
    const res = await fetch("/api/ai/status", { method: "GET" });
    if (!res.ok) return { available: false, serverConfigured: false, provider: "gemini-api" };
    const data = await res.json();
    cachedServerStatus = {
      available: true,
      serverConfigured: Boolean(data.serverConfigured),
      provider: data.provider || "gemini-api",
      baseUrl: data.baseUrl || AI_PRESETS["gemini-cloud"].baseUrl,
      model: data.model || AI_PRESETS["gemini-cloud"].model,
    };
    return cachedServerStatus;
  } catch {
    return { available: false, serverConfigured: false, provider: "gemini-api" };
  }
}

export function hasLocalAiKey(cfg = loadAiConfig()) {
  return Boolean(cfg.apiKey) || /127\.0\.0\.1|localhost/.test(cfg.baseUrl);
}

export function extractJson(raw) {
  const text = String(raw || "").trim();
  if (!text) throw new Error("AI 返回了空内容，请重试。");
  try {
    return JSON.parse(text);
  } catch {
    // Try fenced JSON block first.
  }
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
      // Fall through to brace scan.
    }
  }
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first >= 0 && last > first) {
    return JSON.parse(text.slice(first, last + 1));
  }
  throw new Error("未能从 AI 返回内容中解析出结构化 JSON，请再试一次。");
}

export async function chatJson({ messages, temperature = 0.3, maxTokens = 2400, configOverride } = {}) {
  const cfg = configOverride || loadAiConfig();
  const server = await getServerAiStatus();
  const useProxy = server.available && (server.serverConfigured || hasLocalAiKey(cfg));
  const presetInfo = AI_PRESETS[cfg.preset] || AI_PRESETS["gemini-cloud"];
  const userHasExplicitOverride = Boolean(cfg.apiKey) || /127\.0\.0\.1|localhost/.test(cfg.baseUrl);

  let res;
  if (useProxy) {
    const proxyPayload = {
      messages,
      temperature,
      max_tokens: maxTokens,
      jsonMode: true,
    };
    // Only forward custom client credentials/endpoint when user explicitly configured them;
    // otherwise let Cloud Run Vertex AI / server-managed Gemini handle auth automatically.
    if (userHasExplicitOverride) {
      proxyPayload.apiKey = cfg.apiKey || undefined;
      proxyPayload.baseUrl = cfg.baseUrl;
      proxyPayload.model = cfg.model;
      proxyPayload.provider = presetInfo.provider;
    }
    res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(proxyPayload),
    });
  } else {
    if (!hasLocalAiKey(cfg)) {
      throw new Error("尚未配置 Gemini API Key。请前往「家长空间 → AI 引擎」填写密钥，或部署至 Google Cloud Run 自动启用云端 Gemini。");
    }
    const base = cfg.baseUrl.replace(/\/+$/, "");
    if (/generativelanguage\.googleapis\.com/i.test(base) || presetInfo.provider === "gemini-api") {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model || "gemini-2.5-flash")}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const systemParts = (messages || [])
        .filter((m) => m.role === "system" && String(m.content || "").trim())
        .map((m) => ({ text: String(m.content || "") }));
      const contents = (messages || [])
        .filter((m) => m.role !== "system")
        .map((m) => {
          const parts = [];
          if (Array.isArray(m.images)) {
            for (const img of m.images) {
              if (img?.data) {
                parts.push({
                  inlineData: {
                    mimeType: String(img.mimeType || "image/jpeg").trim(),
                    data: String(img.data).trim().replace(/^data:[^;]+;base64,/, ""),
                  },
                });
              }
            }
          }
          const txt = String(m.content || "").trim();
          if (txt) parts.push({ text: txt });
          return { role: m.role === "assistant" ? "model" : "user", parts };
        })
        .filter((c) => c.parts.length > 0);
      const gBody = {
        contents,
        generationConfig: { temperature, maxOutputTokens: maxTokens, responseMimeType: "application/json" },
      };
      if (systemParts.length) gBody.systemInstruction = { parts: systemParts };
      res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(gBody) });
      const gData = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = gData?.error?.message || `HTTP ${res.status}`;
        throw new Error(`Gemini 请求失败：${detail}`);
      }
      const gText = (gData?.candidates?.[0]?.content?.parts || []).map((p) => p?.text || "").join("").trim();
      if (!gText) throw new Error("Gemini 接口返回缺少有效文本内容。");
      return { json: extractJson(gText), model: cfg.model || "gemini-2.5-flash", usage: gData?.usageMetadata || null };
    }

    const endpoint = base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
    const isReasoner = /reasoner/i.test(cfg.model);
    const body = {
      model: cfg.model,
      messages,
      max_tokens: maxTokens,
    };
    if (!isReasoner) {
      body.temperature = temperature;
      body.response_format = { type: "json_object" };
    }
    const headers = { "Content-Type": "application/json" };
    if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
    res = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify(body) });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data?.error?.message || data?.error || `HTTP ${res.status}`;
    throw new Error(`AI 请求失败：${detail}`);
  }
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI 接口返回缺少有效文本内容。");
  return {
    json: extractJson(content),
    model: data?.model || server.model || cfg.model,
    usage: data?.usage || null,
  };
}

export async function testAiConnection(configOverride) {
  const started = Date.now();
  const { json, model } = await chatJson({
    configOverride,
    temperature: 0,
    maxTokens: 60,
    messages: [
      { role: "system", content: "你是连接检测助手，只输出 JSON：{\"ok\":true,\"reply\":\"已连接\"}" },
      { role: "user", content: "请回复连接成功 JSON" },
    ],
  });
  return {
    ok: Boolean(json?.ok ?? true),
    model,
    ms: Date.now() - started,
  };
}

const clean = (v, max = 80) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function validateGardenUnit(raw, fallbackTitle = "教材探索") {
  if (!raw || typeof raw !== "object") throw new Error("AI 生成的幼儿园活动结构无效。");
  const goal = clean(raw.goal, 28) || clean(fallbackTitle, 24);
  const storySummary = clean(raw.storySummary, 180) || `一起来探索「${goal}」吧。`;
  const homeNote = clean(raw.homeNote, 120) || `结合生活场景，和孩子一起聊一聊「${goal}」。`;

  const games = [];
  for (const [idx, g] of (Array.isArray(raw.games) ? raw.games : []).slice(0, 2).entries()) {
    const mode = g?.type === "ai-order" ? "ai-order" : "ai-pick";
    const items = (Array.isArray(g?.items) ? g.items : [])
      .map((x) => clean(x, 22))
      .filter(Boolean)
      .slice(0, 3);
    if (items.length < 3) continue;

    if (mode === "ai-pick") {
      const answerIndex = Number.isInteger(g.answerIndex) && g.answerIndex >= 0 && g.answerIndex < 3 ? g.answerIndex : 0;
      games.push({
        id: `ai-pick-${idx + 1}`,
        type: "ai-pick",
        title: clean(g.title, 20) || `找一找 · ${goal}`,
        goal: clean(g.goal, 20) || goal,
        instruction: clean(g.instruction, 60) || `想一想，哪一项符合「${goal}」？`,
        tip: clean(g.tip, 70) || "再听一遍题目里的关键词，慢慢挑一挑。",
        homeNote: clean(g.homeNote, 100) || homeNote,
        items,
        answerIndex,
      });
    } else {
      games.push({
        id: `ai-order-${idx + 1}`,
        type: "ai-order",
        title: clean(g.title, 20) || `排一排 · ${goal}`,
        goal: clean(g.goal, 20) || goal,
        instruction: clean(g.instruction, 60) || "从最早开始，依次点出正确顺序。",
        tip: clean(g.tip, 70) || "先想一想第一步应该做什么，最后一步是什么。",
        homeNote: clean(g.homeNote, 100) || homeNote,
        items, // items[0] -> items[1] -> items[2] is canonical correct order
      });
    }
  }

  const questions = [];
  for (const q of (Array.isArray(raw.questions) ? raw.questions : []).slice(0, 2)) {
    const stem = clean(q?.stem, 80);
    const options = (Array.isArray(q?.options) ? q.options : []).map((x) => clean(x, 24)).filter(Boolean).slice(0, 3);
    const answerIndex = Number.isInteger(q?.answerIndex) && q.answerIndex >= 0 && q.answerIndex < options.length ? q.answerIndex : 0;
    if (stem && options.length === 3) {
      questions.push({
        stem,
        options,
        answerIndex,
        tip: clean(q?.tip, 70) || "回想一下刚才的故事内容哦。",
      });
    }
  }

  if (!games.length) {
    throw new Error("AI 未生成足够的可玩关卡，请补充更具体的教材内容后重试。");
  }

  return {
    generatedAt: new Date().toISOString(),
    goal,
    storySummary,
    homeNote,
    games,
    questions,
  };
}

export async function generateGardenUnit({ title, text, level = "中班" }) {
  const snippet = String(text || "").trim().slice(0, 3000);
  if (snippet.length < 8) throw new Error("教材文字太短，请至少输入 8 个字再让 AI 生成关卡。");

  const { json, model } = await chatJson({
    temperature: 0.35,
    maxTokens: 1600,
    messages: [
      {
        role: "system",
        content: [
          "你是「小小发现园」幼儿启蒙课程设计师，服务 3-6 岁儿童与家长。",
          "请严格根据用户提供的教材页内容，只输出合法 JSON 对象，不要附加任何解释或多余文字。",
          "核心教育原则：1）内容必须忠实于教材原文，不编造与原文矛盾的事实；2）语言短小温柔、适合语音朗读、不吓唬孩子、不给孩子贴能力标签；3）生成 1~2 个可互动关卡（支持 ai-pick 选出正确项、ai-order 按先后顺序排 3 步）以及 1~2 道三选一图文题。",
          "输出 JSON Schema：",
          "{",
          '  "goal": "一句话学习目标（6-14字）",',
          '  "storySummary": "适合朗读的两句故事化引导语（30-90字）",',
          '  "homeNote": "一条具体的线下亲子生活延伸玩法（20-60字）",',
          '  "games": [',
          "    {",
          '      "type": "ai-pick",',
          '      "title": "关卡短名（4-10字）",',
          '      "goal": "本关目标（4-10字）",',
          '      "instruction": "口语化单句操作指令（10-28字）",',
          '      "tip": "答错时的温柔启发提示（不直接报答案，12-32字）",',
          '      "items": ["选项A（2-10字）", "选项B（2-10字）", "选项C（2-10字）"],',
          '      "answerIndex": 0',
          "    },",
          "    {",
          '      "type": "ai-order",',
          '      "title": "排一排短名（仅当教材包含先后步骤时生成，否则省略）",',
          '      "goal": "步骤顺序",',
          '      "instruction": "按先后顺序依次点出三步",',
          '      "tip": "想想先做什么再做什么",',
          '      "items": ["第一步（2-10字）", "第二步（2-10字）", "第三步（2-10字）"]',
          "    }",
          "  ],",
          '  "questions": [',
          "    {",
          '      "stem": "适合孩子听懂的提问（10-36字）",',
          '      "options": ["选项1", "选项2", "选项3"],',
          '      "answerIndex": 1,',
          '      "tip": "一句话温柔解析"',
          "    }",
          "  ]",
          "}",
        ].join("\n"),
      },
      {
        role: "user",
        content: `当前操作难度档位：${level}\n教材标题：${title}\n教材原页内容：\n${snippet}`,
      },
    ],
  });

  const validated = validateGardenUnit(json, title);
  return { ...validated, model };
}

const causeList = Object.keys(causeKinds);

export function validateSchoolLesson(raw, stage, fallbackTitle = "AI 教材微课", unitId = "u1") {
  if (!raw || typeof raw !== "object") throw new Error("AI 生成的微课结构无效。");
  const validSubjects = subjects[stage] || subjects.primary;
  const subject = validSubjects.includes(raw.subject) ? raw.subject : validSubjects[0];

  const steps = (Array.isArray(raw.steps) ? raw.steps : [])
    .map((s) => ({
      label: clean(s?.label, 18),
      visual: clean(s?.visual, 36),
      detail: clean(s?.detail, 90),
    }))
    .filter((s) => s.label && s.detail)
    .slice(0, 5);

  if (steps.length < 2) {
    throw new Error("AI 生成的演示步骤不足 2 步，请重试。");
  }

  const questions = [];
  for (const q of (Array.isArray(raw.questions) ? raw.questions : []).slice(0, 2)) {
    const stem = clean(q?.stem, 110);
    const options = (Array.isArray(q?.options) ? q.options : []).map((o) => clean(o, 40)).filter(Boolean).slice(0, 3);
    const correctIndex = Number.isInteger(q?.correctIndex) && q.correctIndex >= 0 && q.correctIndex < 3 ? q.correctIndex : 0;
    const explanation = clean(q?.explanation, 120) || "请回到教材原文与步骤演示再核对一次。";
    if (!stem || options.length !== 3) continue;
    const rawCauses = Array.isArray(q?.causes) ? q.causes : [];
    const causes = [0, 1, 2].map((i) => {
      if (i === correctIndex) return null;
      return causeList.includes(rawCauses[i]) ? rawCauses[i] : "概念混淆";
    });
    questions.push([stem, options, correctIndex, explanation, causes]);
  }

  if (questions.length < 2) {
    throw new Error("AI 未生成完整的 2 道随堂与迁移题，请重试。");
  }

  return {
    id: `ai-${stage}-${String(unitId).replace(/[^a-zA-Z0-9_-]/g, "")}-${Date.now().toString(36)}`,
    ai: true,
    stage,
    subject,
    topic: clean(raw.topic, 16) || "教材精讲",
    title: clean(raw.title, 24) || clean(fallbackTitle, 24),
    goal: clean(raw.goal, 28) || "理解本页核心概念",
    intro: clean(raw.intro, 120) || "拖动下方滑块，分步拆解本页教材知识点。",
    control: clean(raw.control, 18) || "观察步骤",
    range: [0, steps.length - 1, 0],
    steps,
    questions,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateSchoolLesson({ title, text, stage, unitId }) {
  const snippet = String(text || "").trim().slice(0, 3500);
  if (snippet.length < 10) throw new Error("教材文字太短，请至少输入 10 个字再生成微课。");
  const validSubjects = subjects[stage] || subjects.primary;
  const stageName = stage === "primary" ? "小学" : "初中";

  const { json, model } = await chatJson({
    temperature: 0.3,
    maxTokens: 1800,
    messages: [
      {
        role: "system",
        content: [
          `你是「小小发现园」${stageName}学科教研专家，擅长把教材页面转成可交互微课与带错因归因的练习题。`,
          "只输出严格合法 JSON，不附加任何 Markdown 说明。",
          `subject 必须从以下列表中选择一项：${validSubjects.join("、")}。`,
          `每个错项的归因 cause 必须从以下 5 类中选择：${causeList.join("、")}；正确选项对应位置填 null。`,
          "必须生成 3~4 个递进观察步骤（steps）以及恰好 2 道三选一题目（第 1 题为随堂巩固，第 2 题为换情境迁移题）。",
          "JSON Schema：",
          "{",
          `  "subject": "${validSubjects[0]}",`,
          '  "topic": "知识模块（2-8字）",',
          '  "title": "微课标题（6-16字）",',
          '  "goal": "一句话核心目标（6-20字）",',
          '  "intro": "简明导语（20-70字）",',
          '  "control": "滑块标签（如：观察阶段 / 实验步骤）",',
          '  "steps": [',
          '    { "label": "阶段短标题（2-10字）", "visual": "关键公式/图示摘要（4-24字）", "detail": "该步清晰解释（15-60字）" }',
          "  ],",
          '  "questions": [',
          "    {",
          '      "stem": "题干",',
          '      "options": ["选项A", "选项B", "选项C"],',
          '      "correctIndex": 0,',
          '      "explanation": "清晰解析",',
          '      "causes": [null, "概念混淆", "审题不清"]',
          "    }",
          "  ]",
          "}",
        ].join("\n"),
      },
      {
        role: "user",
        content: `学段：${stageName}\n教材标题：${title}\n教材原文：\n${snippet}`,
      },
    ],
  });

  const lesson = validateSchoolLesson(json, stage, title, unitId);
  return { ...lesson, model };
}

export function validateWeeklyDiagnosis(raw) {
  if (!raw || typeof raw !== "object") throw new Error("AI 生成的周报诊断格式无效。");
  const toList = (arr, max = 3) =>
    (Array.isArray(arr) ? arr : [])
      .map((x) => clean(x, 120))
      .filter(Boolean)
      .slice(0, max);

  const headline = clean(raw.headline, 80) || "本周稳步探索，继续保持轻松节奏。";
  const strengths = toList(raw.strengths, 3);
  const focusAreas = toList(raw.focusAreas, 3);
  const nextWeekPlan = toList(raw.nextWeekPlan, 3);
  const parentActivity = clean(raw.parentActivity, 140) || "和孩子一起复盘本周最喜欢的一个小活动，请孩子当小老师讲给你听。";

  return {
    generatedAt: new Date().toISOString(),
    headline,
    strengths: strengths.length ? strengths : ["保持了持续参与探索的好习惯。"],
    focusAreas: focusAreas.length ? focusAreas : ["当前暂无明显薄弱点，可继续按兴趣拓展新内容。"],
    nextWeekPlan: nextWeekPlan.length ? nextWeekPlan : ["每天保留 10 分钟轻松互动，重在过程而非刷题数量。"],
    parentActivity,
  };
}

export async function generateWeeklyDiagnosis({ nick, stage, range, summary }) {
  const stageName = stage === "garden" ? "幼儿园" : stage === "primary" ? "小学" : stage === "junior" ? "初中" : "高中";
  const { json, model } = await chatJson({
    temperature: 0.4,
    maxTokens: 1200,
    messages: [
      {
        role: "system",
        content: [
          "你是「小小发现园」家庭成长顾问。根据孩子一周脱敏学习行为摘要，给家长写一份温暖、克制、基于事实的周度诊断与陪伴建议。",
          "严格原则：1）只基于提供的事实分析，数据不足时如实说明不脑补；2）绝不给孩子贴“笨/聪明/落后/注意力差”等能力标签；3）给出具体可执行的生活化亲子建议；4）只输出合法 JSON。",
          "JSON Schema：",
          "{",
          '  "headline": "本周成长一句话亮点（15-40字）",',
          '  "strengths": ["具体做得好的表现1", "具体做得好的表现2"],',
          '  "focusAreas": ["需要轻柔关注的具体知识点或错因（基于事实）"],',
          '  "nextWeekPlan": ["下周可执行建议1", "下周可执行建议2", "下周可执行建议3"],',
          '  "parentActivity": "一条 5 分钟内能在家做的具体亲子互动玩法与话术"',
          "}",
        ].join("\n"),
      },
      {
        role: "user",
        content: `孩子昵称：${nick}\n学段：${stageName}\n统计周期：${range[0]} 至 ${range[1]}\n学习事实摘要：\n${JSON.stringify(summary, null, 2)}`,
      },
    ],
  });

  const diagnosis = validateWeeklyDiagnosis(json);
  return { ...diagnosis, model };
}

/* ---------- 多模态教材拆解、知识点专项出题、费曼检验与 AI 助教 ---------- */

export const QUESTION_DIMENSIONS = ["概念理解", "应用迁移", "易错辨析", "综合推理"];

export function validateKnowledgeQuestion(raw, kpId = "kp", idx = 0) {
  const stem = clean(raw?.stem, 150);
  const options = (Array.isArray(raw?.options) ? raw.options : [])
    .map((o) => clean(o, 56))
    .filter(Boolean)
    .slice(0, 4);
  if (!stem || options.length < 3) return null;
  const correctIndex =
    Number.isInteger(raw?.correctIndex) && raw.correctIndex >= 0 && raw.correctIndex < options.length
      ? raw.correctIndex
      : 0;
  const rawCauses = Array.isArray(raw?.causes) ? raw.causes : [];
  const causes = options.map((_, i) =>
    i === correctIndex ? null : causeList.includes(rawCauses[i]) ? rawCauses[i] : "概念混淆",
  );
  const dimension = QUESTION_DIMENSIONS.includes(raw?.dimension)
    ? raw.dimension
    : QUESTION_DIMENSIONS[idx % 3];
  const difficulty = ["基础", "进阶", "挑战"].includes(raw?.difficulty) ? raw.difficulty : "基础";
  return {
    id: clean(raw?.id, 40) || `${kpId}-q${idx + 1}-${Date.now().toString(36).slice(-4)}`,
    kpId,
    dimension,
    difficulty,
    stem,
    options,
    correctIndex,
    hint: clean(raw?.hint, 90) || "先回到核心原理与多模态图解，再核对题目条件。",
    explanation: clean(raw?.explanation, 160) || "结合教材核心规律逐项排除即可得出结论。",
    causes,
  };
}

export function validateKnowledgePoint(raw, stage = "primary", fallbackTitle = "核心知识点", idx = 0) {
  if (!raw || typeof raw !== "object") throw new Error("知识点数据结构无效。");
  const validSubjects = subjects[stage] || (stage === "garden" ? ["科学启蒙", "生活认知", "数感空间", "语言表达"] : subjects.primary);
  const subject = validSubjects.includes(raw.subject) ? raw.subject : validSubjects[0];
  const title = clean(raw.title, 32) || `${clean(fallbackTitle, 20)} · 知识点 ${idx + 1}`;
  const kpId =
    clean(raw.id, 48).replace(/[^a-zA-Z0-9_-]/g, "") ||
    `kp-${stage}-${Date.now().toString(36)}-${idx + 1}`;

  const rawSteps = Array.isArray(raw.animation?.steps) ? raw.animation.steps : [];
  const steps = rawSteps
    .map((st, i) => ({
      title: clean(st?.title, 20) || `第 ${i + 1} 步`,
      caption: clean(st?.caption, 110) || "观察关键变化过程。",
      visualTag: clean(st?.visualTag, 24) || `阶段 ${i + 1}`,
      metric: clean(st?.metric, 28) || "",
    }))
    .slice(0, 5);
  while (steps.length < 3) {
    steps.push({
      title: ["认识现象", "核心规律", "应用验证"][steps.length],
      caption: clean(raw.summary, 90) || `理解「${title}」的关键变化。`,
      visualTag: ["观察", "规律", "迁移"][steps.length],
      metric: "",
    });
  }

  const validArchetypes = ["cycle", "flow", "compare", "motion", "balance", "geometry"];
  const archetype = validArchetypes.includes(raw.animation?.archetype)
    ? raw.animation.archetype
    : "flow";

  const rawNodes = Array.isArray(raw.diagram?.nodes) ? raw.diagram.nodes : [];
  const validRoles = ["原理", "条件", "案例", "易错", "结论"];
  const nodes = rawNodes
    .map((n, i) => ({
      id: clean(n?.id, 16) || `n${i + 1}`,
      label: clean(n?.label, 20),
      detail: clean(n?.detail, 110) || clean(n?.label, 40),
      role: validRoles.includes(n?.role) ? n.role : validRoles[i % validRoles.length],
    }))
    .filter((n) => n.label)
    .slice(0, 6);
  if (nodes.length < 3) {
    nodes.push(
      { id: "n1", label: "核心本质", detail: clean(raw.summary, 100) || title, role: "原理" },
      { id: "n2", label: "生活类比", detail: clean(raw.analogy, 100) || "结合身边实例理解概念。", role: "案例" },
      { id: "n3", label: "关键条件", detail: clean(raw.keyFormula, 100) || "注意适用条件与边界。", role: "条件" },
      { id: "n4", label: "常见误区", detail: clean(raw.pitfalls?.[0], 100) || "避免只记结论忽略前提。", role: "易错" },
    );
  }

  const questions = (Array.isArray(raw.questions) ? raw.questions : [])
    .map((q, qIdx) => validateKnowledgeQuestion(q, kpId, qIdx))
    .filter(Boolean)
    .slice(0, 6);

  const scene3d = raw.scene3d?.objects?.length
    ? normalizeScene3D(raw.scene3d, title)
    : defaultScene3D(`${title} ${subject} ${raw.summary || ""}`, stage);

  return {
    id: kpId,
    stage,
    subject,
    topic: clean(raw.topic, 18) || "核心专题",
    title,
    difficulty: ["基础", "进阶", "挑战"].includes(raw.difficulty) ? raw.difficulty : "基础",
    summary: clean(raw.summary, 180) || `掌握「${title}」的核心规律与实际应用。`,
    analogy: clean(raw.analogy, 140) || "用生活中看得见的现象来类比，概念会更容易记住。",
    keyFormula: clean(raw.keyFormula, 80) || "",
    pitfalls: (Array.isArray(raw.pitfalls) ? raw.pitfalls : [])
      .map((x) => clean(x, 90))
      .filter(Boolean)
      .slice(0, 3),
    prerequisites: (Array.isArray(raw.prerequisites) ? raw.prerequisites : [])
      .map((x) => clean(x, 28))
      .filter(Boolean)
      .slice(0, 3),
    animation: { archetype, steps },
    diagram: {
      center: clean(raw.diagram?.center, 22) || title,
      nodes,
    },
    scene3d,
    questions,
    sourceBook: clean(raw.sourceBook, 48) || "",
    generatedAt: raw.generatedAt || new Date().toISOString(),
  };
}

export async function decomposeTextbook({ title, text, stage = "primary", subject = "" }) {
  const snippet = String(text || "").trim().slice(0, 4200);
  if (snippet.length < 10) throw new Error("教材内容太短，请至少输入 10 个字再进行智能拆解。");
  const stageName = stage === "garden" ? "幼儿园" : stage === "primary" ? "小学" : stage === "junior" ? "初中" : "高中";
  const validSubjects = subjects[stage] || ["科学启蒙", "生活认知", "数感空间", "语言表达"];

  const { json, model } = await chatJson({
    temperature: 0.35,
    maxTokens: 3200,
    messages: [
      {
        role: "system",
        content: [
          `你是「小小发现园」全学段多模态 AI 课程架构师，当前面向【${stageName}】学习者。`,
          "请把教材文本拆解为 2~3 个清晰、独立的知识点（knowledgePoints），并为每个知识点同时设计：1）分步动画脚本；2）思维导图图解节点；3）可由浏览器 3D 引擎直接渲染的声明式 scene3d 对象数组；4）3 道多维度真实掌握检验题（分别覆盖「概念理解」「应用迁移」「易错辨析」）。",
          "严格只输出合法 JSON 对象，不要附加任何 Markdown 解释。",
          `subject 必须从：${validSubjects.join("、")} 中选择。`,
          `animation.archetype 必须从：cycle、flow、compare、motion、balance、geometry 中选择。`,
          `scene3d.objects 每项 type 必须从：box、sphere、cylinder、cone、pyramid、ring、plane、arrow、line、curve 中选择；坐标范围在 [-2, 2] 内，附带简短中文 label。`,
          `questions 中 causes 数组长度与 options 一致，正确项为 null，错误项从 ${causeList.join("、")} 中选择。`,
          "JSON Schema：",
          "{",
          '  "packTitle": "教材章节总标题",',
          '  "overview": "本章学习主线一句话概括",',
          '  "knowledgePoints": [',
          "    {",
          '      "title": "知识点标题（6-18字）",',
          `      "subject": "${subject || validSubjects[0]}",`,
          '      "topic": "所属专题",',
          '      "difficulty": "基础",',
          '      "summary": "一句话讲透核心本质",',
          '      "analogy": "贴近生活的直观类比",',
          '      "keyFormula": "关键公式/口诀/规律（没有可留空）",',
          '      "pitfalls": ["高频误区1", "高频误区2"],',
          '      "prerequisites": ["前置概念1"],',
          '      "animation": { "archetype": "flow", "steps": [{ "title": "步骤名", "caption": "该步解释", "visualTag": "关键词", "metric": "关键数值或状态" }] },',
          '      "diagram": { "center": "核心概念短名", "nodes": [{ "id": "n1", "label": "节点名", "detail": "详细说明", "role": "原理" }] },',
          '      "scene3d": { "title": "3D模型名称", "caption": "观察引导语", "objects": [{ "type": "sphere", "pos": [0,0.2,0], "radius": 0.5, "color": "#5f9c88", "anim": "pulse", "label": "核心" }] },',
          '      "questions": [{ "dimension": "概念理解", "difficulty": "基础", "stem": "题干", "options": ["A","B","C"], "correctIndex": 0, "hint": "引导提示", "explanation": "详细解析", "causes": [null,"概念混淆","审题不清"] }]',
          "    }",
          "  ]",
          "}",
        ].join("\n"),
      },
      {
        role: "user",
        content: `学段：${stageName}\n教材标题：${title}\n教材原文：\n${snippet}`,
      },
    ],
  });

  const rawPoints = Array.isArray(json?.knowledgePoints) ? json.knowledgePoints : [];
  if (!rawPoints.length) throw new Error("AI 未拆解出有效知识点，请补充更完整的教材正文后重试。");
  const knowledgePoints = rawPoints.slice(0, 4).map((kp, idx) =>
    validateKnowledgePoint({ ...kp, sourceBook: title }, stage, title, idx),
  );
  return {
    packTitle: clean(json.packTitle, 40) || clean(title, 40),
    overview: clean(json.overview, 140) || `已拆解出 ${knowledgePoints.length} 个核心知识点，支持多模态可视化与掌握度检验。`,
    knowledgePoints,
    model,
  };
}

export async function generatePointQuestions({ kp, count = 3, focus = "balanced" }) {
  const stageName = kp.stage === "garden" ? "幼儿园" : kp.stage === "primary" ? "小学" : kp.stage === "junior" ? "初中" : "高中";
  const focusDesc = {
    balanced: "均衡覆盖概念理解、应用迁移、易错辨析三个维度",
    transfer: "重点设计换场景的应用迁移题，验证是否真正会举一反三而非死记硬背",
    trap: "重点针对常见误区设计易错辨析与反例题，暴露概念漏洞",
    verify: "真实掌握防伪复测：不要出原题套话，全部用新情境检验核心因果",
  }[focus] || "均衡检验真实掌握度";

  const existingStems = (kp.questions || []).map((q) => q.stem).slice(0, 8);
  const { json, model } = await chatJson({
    temperature: 0.45,
    maxTokens: 1800,
    messages: [
      {
        role: "system",
        content: [
          `你是「小小发现园」${stageName}命题与真实掌握度评测专家。`,
          `请围绕给定知识点生成 ${count} 道高质量、不重复的选择题，命题策略：${focusDesc}。`,
          `每题必须标明 dimension（${QUESTION_DIMENSIONS.join("/")}）、difficulty（基础/进阶/挑战）、hint、explanation、causes（正确项 null，错误项从 ${causeList.join("/")} 选取）。`,
          "严格只输出 JSON：{\"questions\": [...]}。",
        ].join("\n"),
      },
      {
        role: "user",
        content: [
          `知识点：${kp.title}（${kp.subject} · ${kp.topic}）`,
          `核心本质：${kp.summary}`,
          kp.keyFormula ? `关键规律：${kp.keyFormula}` : "",
          kp.pitfalls?.length ? `高频误区：${kp.pitfalls.join("；")}` : "",
          existingStems.length ? `请避开以下已有题干：\n- ${existingStems.join("\n- ")}` : "",
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ],
  });

  const list = (Array.isArray(json?.questions) ? json.questions : [])
    .map((q, idx) => validateKnowledgeQuestion(q, kp.id, (kp.questions?.length || 0) + idx))
    .filter(Boolean);
  if (!list.length) throw new Error("AI 未能生成有效题目，请重试。");
  return { questions: list, model };
}

export async function evaluateFeynmanExplanation({ kp, explanation }) {
  const answer = String(explanation || "").trim().slice(0, 1000);
  if (answer.length < 6) throw new Error("请先用自己的话至少写 6 个字讲一讲这个知识点。");

  const { json, model } = await chatJson({
    temperature: 0.25,
    maxTokens: 900,
    messages: [
      {
        role: "system",
        content: [
          "你是费曼学习法评测导师。学习者尝试用自己的话讲解一个知识点，请你判断他是否「真实掌握」而不是模糊背诵。",
          "严格只输出合法 JSON：",
          "{",
          '  "score": 0到100的整数,',
          '  "verdict": "真懂了 或 基本理解 或 有概念漏洞",',
          '  "grasped": ["已经讲对的关键点1"],',
          '  "missing": ["遗漏或讲偏的关键点1（若全对可为空数组）"],',
          '  "feedback": "温暖具体的改进反馈与一句追问（30-100字）"',
          "}",
        ].join("\n"),
      },
      {
        role: "user",
        content: `知识点：${kp.title}\n标准核心本质：${kp.summary}\n关键规律：${kp.keyFormula || "无"}\n常见误区：${(kp.pitfalls || []).join("；") || "无"}\n\n学生的费曼自述：\n${answer}`,
      },
    ],
  });

  const score = Math.max(0, Math.min(100, Math.round(Number(json?.score) || 60)));
  const verdict = ["真懂了", "基本理解", "有概念漏洞"].includes(json?.verdict)
    ? json.verdict
    : score >= 82
      ? "真懂了"
      : score >= 60
        ? "基本理解"
        : "有概念漏洞";
  return {
    score,
    verdict,
    grasped: (Array.isArray(json?.grasped) ? json.grasped : []).map((x) => clean(x, 70)).filter(Boolean).slice(0, 3),
    missing: (Array.isArray(json?.missing) ? json.missing : []).map((x) => clean(x, 70)).filter(Boolean).slice(0, 3),
    feedback: clean(json?.feedback, 180) || "表达得很清楚，试着再举一个生活例子就更完美了！",
    model,
    day: new Date().toISOString().slice(0, 10),
  };
}

export async function askAiTutor({ kp, question }) {
  const q = String(question || "").trim().slice(0, 400);
  if (!q) throw new Error("请先输入想问的问题。");
  const stageName = kp.stage === "garden" ? "幼儿园（3-6岁，用童趣短句）" : kp.stage === "primary" ? "小学（用直观生活比喻）" : kp.stage === "junior" ? "初中（讲清因果与推导）" : "高中（严谨建模与本质分析）";

  const { json, model } = await chatJson({
    temperature: 0.4,
    maxTokens: 800,
    messages: [
      {
        role: "system",
        content: [
          `你是「小小发现园」启发式 AI 导师，面向${stageName}。`,
          "请围绕当前知识点用清晰、直观的方式解答提问，并给出一句启发思考的小追问。",
          '只输出 JSON：{"answer":"清晰解答（60-200字）","followUp":"一句引导思考的追问（15-45字）"}',
        ].join("\n"),
      },
      {
        role: "user",
        content: `当前知识点：${kp.title}（${kp.subject}）\n核心概要：${kp.summary}\n关键规律：${kp.keyFormula || "无"}\n\n学生提问：${q}`,
      },
    ],
  });

  return {
    answer: clean(json?.answer, 320) || kp.summary,
    followUp: clean(json?.followUp, 90) || "你能用身边的一个例子来验证刚才的想法吗？",
    model,
  };
}

/* ---------- Gemini Vision 拍课本识图 & 离线拍照宝盒 ---------- */

export async function compressImageToBase64(file, maxEdge = 1280, quality = 0.82) {
  if (!file) throw new Error("请先选择一张课本或作业照片。");
  if (typeof document === "undefined" || typeof Image === "undefined") {
    throw new Error("当前运行环境不支持浏览器图片压缩。");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      const timer = setTimeout(() => reject(new Error("读取图片超时，请换一张清晰的照片再试。")), 12000);
      el.onload = () => {
        clearTimeout(timer);
        resolve(el);
      };
      el.onerror = () => {
        clearTimeout(timer);
        reject(new Error("无法识别这张图片格式，请上传 JPG、PNG 或手机拍照。"));
      };
      el.src = objectUrl;
    });

    const srcW = Math.max(1, img.naturalWidth || img.width || 800);
    const srcH = Math.max(1, img.naturalHeight || img.height || 600);
    const scale = Math.min(1, maxEdge / Math.max(srcW, srcH));
    const width = Math.max(1, Math.round(srcW * scale));
    const height = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
    return {
      mimeType: "image/jpeg",
      data,
      dataUrl,
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function ensureMinimumQuestions(kp) {
  if ((kp.questions || []).length >= 3) return kp;
  const fallbacks = [
    {
      dimension: "概念理解",
      difficulty: "基础",
      stem: `关于「${kp.title}」，下面哪一句最符合核心规律？`,
      options: [kp.summary.slice(0, 34), "完全随机没有任何规律", "无论条件怎么变结果都相反"],
      correctIndex: 0,
      hint: "想一想刚才小芽用动画展示的核心原理。",
      explanation: kp.summary,
      causes: [null, "概念混淆", "审题不清"],
    },
    {
      dimension: "应用迁移",
      difficulty: "进阶",
      stem: `用生活中的比喻来理解「${kp.title}」，最贴切的是？`,
      options: ["不需要观察条件直接猜", kp.analogy.slice(0, 34), "把所有步骤反过来做"],
      correctIndex: 1,
      hint: "回想一下生活类比小卡片里的例子哦。",
      explanation: kp.analogy,
      causes: ["方法不当", null, "概念混淆"],
    },
    {
      dimension: "易错辨析",
      difficulty: "进阶",
      stem: `探索「${kp.title}」时，我们最需要注意避开哪个小误区？`,
      options: [
        (kp.pitfalls?.[0] || "只背结论却忽略了前提条件").slice(0, 34),
        "多观察一步一步的变化",
        "用自己的话讲给小芽听",
      ],
      correctIndex: 0,
      hint: "看看小芽提醒的易错点是什么。",
      explanation: kp.pitfalls?.[0] || "理解前提条件和变化过程，才不会掉进小陷阱。",
      causes: [null, "审题不清", "审题不清"],
    },
  ];
  const existing = [...(kp.questions || [])];
  for (let i = existing.length; i < 3; i++) {
    const q = validateKnowledgeQuestion(fallbacks[i], kp.id, i);
    if (q) existing.push(q);
  }
  kp.questions = existing;
  return kp;
}

export async function analyzeTextbookImage({ image, question = "", stage = "primary" } = {}) {
  const cleanData = String(image?.data || "").trim().replace(/^data:[^;]+;base64,/, "");
  if (!cleanData) throw new Error("请先拍照或选择一张课本、绘本、作业图片。");
  const mimeType = String(image?.mimeType || "image/jpeg").trim();
  const stageDesc =
    stage === "garden"
      ? "幼儿园（3-6岁，用温暖童话短句，像大姐姐/小精灵一样哄着启发）"
      : stage === "primary"
        ? "小学（6-12岁，用直观生活比喻、亲切有趣的儿童语言）"
        : stage === "junior"
          ? "初中（讲清关键线索、因果推导与常见误区）"
          : "高中（严谨建模、讲透物理/数学/学科本质与推演思路）";
  const validSubjects = subjects[stage] || ["科学启蒙", "生活认知", "数感空间", "语言表达"];
  const userQ = String(question || "").trim().slice(0, 300);

  const { json, model } = await chatJson({
    temperature: 0.35,
    maxTokens: 3200,
    messages: [
      {
        role: "system",
        content: [
          `你是「小小发现园」的 AI 学伴「小芽」，面向${stageDesc}识别课本插图、绘本页或作业照片。`,
          "严格教育原则：",
          "1）绝不直接代写作业或让孩子照抄冷冰冰的答案！如果是作业题，先夸奖孩子主动观察，给关键观察线索与分步思考方法（tutorReply），再给出一句引导孩子自己核对的小追问（followUp）；如果是课本/绘本页，用生动有趣的语言讲透画面里的知识秘密。",
          "2）同步将该照片背后的核心知识点提炼为一个完整的结构化 knowledgePoint，包含：3~4 步动态动画（animation）、思维导图图解（diagram，至少 4 个节点）、可交互 3D 场景（scene3d，5~8 个立体几何构件）以及 3 道趣味闯关题（分别覆盖「概念理解」「应用迁移」「易错辨析」）。",
          `3）knowledgePoint.subject 必须从：${validSubjects.join("、")} 中选择；animation.archetype 从 cycle、flow、compare、motion、balance、geometry 中选择；scene3d.objects 每项 type 从 box、sphere、cylinder、cone、pyramid、ring、plane、arrow、line、curve 中选择；questions 中 causes 正确项填 null，错误项从 ${causeList.join("、")} 中选择。`,
          "只输出严格合法的 JSON 对象，不要附加任何 Markdown 说明：",
          "{",
          '  "tutorReply": "小芽温柔启发式的看图讲解与思考线索（60-180字）",',
          '  "followUp": "一句引导孩子自己核对或动脑筋的小追问（15-45字）",',
          '  "knowledgePoint": {',
          '    "title": "照片对应的核心知识点标题（6-18字）",',
          `    "subject": "${validSubjects[0]}",`,
          '    "topic": "所属专题",',
          '    "difficulty": "基础",',
          '    "summary": "一句话核心规律",',
          '    "analogy": "贴近儿童生活的趣味类比",',
          '    "keyFormula": "关键口诀或公式（可留空）",',
          '    "pitfalls": ["容易搞错的小地方1", "容易搞错的小地方2"],',
          '    "animation": { "archetype": "flow", "steps": [{ "title": "第1步", "caption": "发生了什么", "visualTag": "关键词", "metric": "状态" }] },',
          '    "diagram": { "center": "中心概念", "nodes": [{ "id": "n1", "label": "节点", "detail": "通俗说明", "role": "原理" }] },',
          '    "scene3d": { "title": "3D模型标题", "caption": "转一转看看立体结构", "objects": [{ "type": "sphere", "pos": [0,0.2,0], "radius": 0.5, "color": "#5f9c88", "anim": "pulse", "label": "核心" }] },',
          '    "questions": [{ "dimension": "概念理解", "difficulty": "基础", "stem": "趣味题干", "options": ["选项A","选项B","选项C"], "correctIndex": 0, "hint": "温柔小提示", "explanation": "易懂解析", "causes": [null,"概念混淆","审题不清"] }]',
          "  }",
          "}",
        ].join("\n"),
      },
      {
        role: "user",
        content: userQ
          ? `学段：${stageDesc}\n孩子看着这张照片问：「${userQ}」\n请仔细看图，用小芽启发式童趣语言回应并生成完整多模态知识点 JSON。`
          : `学段：${stageDesc}\n孩子拍下了这张课本/作业页，请仔细看图，用小芽启发式童趣语言讲解关键线索，并生成完整多模态知识点 JSON。`,
        images: [{ mimeType, data: cleanData }],
      },
    ],
  });

  const rawKp = json?.knowledgePoint && typeof json.knowledgePoint === "object" ? json.knowledgePoint : json;
  const tutorReply =
    clean(json?.tutorReply, 260) ||
    `小芽看清这张图啦！它讲的是「${clean(rawKp?.title, 24) || "有趣的科学发现"}」：先找到图里的关键条件，再一步步看它的变化规律，千万不用死记硬背哦！`;
  const followUp =
    clean(json?.followUp, 110) || "看完了下面的动画和 3D 模型后，你能用自己的话讲给小芽听吗？";

  const kp = ensureMinimumQuestions(
    validateKnowledgePoint(
      {
        ...rawKp,
        sourceBook: "拍课本识图",
      },
      stage,
      "拍课本新发现",
      0,
    ),
  );
  kp.fromPhoto = true;
  kp.sourceImage = image?.dataUrl || "";
  kp.tutorReply = tutorReply;
  kp.photoReply = tutorReply;
  kp.photoFollowUp = followUp;

  return {
    tutorReply,
    followUp,
    knowledgePoint: kp,
    model,
  };
}

const PHOTO_DEMO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
  <rect width="640" height="400" rx="22" fill="#fdf8ea"/>
  <rect x="18" y="18" width="604" height="364" rx="16" fill="#eaf5f9" stroke="#c8d8c8" stroke-width="3"/>
  <circle cx="96" cy="88" r="40" fill="#ffd25a"/>
  <g stroke="#f4b740" stroke-width="4" stroke-linecap="round">
    <line x1="150" y1="88" x2="245" y2="128"/>
    <line x1="146" y1="108" x2="240" y2="148"/>
    <line x1="138" y1="68" x2="250" y2="108"/>
  </g>
  <path d="M292 78 C324 124 342 152 342 176 A50 50 0 1 1 242 176 C242 152 260 124 292 78 Z" fill="#9bd8f4" stroke="#4f8fb0" stroke-width="3.5"/>
  <ellipse cx="276" cy="158" rx="10" ry="18" fill="#ffffff" opacity="0.65"/>
  <path d="M336 164 Q455 150 568 232" fill="none" stroke="#ef6b5b" stroke-width="10" stroke-linecap="round"/>
  <path d="M336 172 Q452 162 560 244" fill="none" stroke="#f5a64b" stroke-width="10" stroke-linecap="round"/>
  <path d="M336 180 Q448 174 552 256" fill="none" stroke="#f4d35e" stroke-width="10" stroke-linecap="round"/>
  <path d="M336 188 Q444 186 544 268" fill="none" stroke="#7bc47f" stroke-width="10" stroke-linecap="round"/>
  <path d="M336 196 Q440 198 536 280" fill="none" stroke="#5da9e9" stroke-width="10" stroke-linecap="round"/>
  <path d="M336 204 Q436 210 528 292" fill="none" stroke="#8b78cc" stroke-width="10" stroke-linecap="round"/>
  <rect x="42" y="276" width="556" height="86" rx="14" fill="#fffdf6" stroke="#d5dec8" stroke-width="2"/>
  <text x="64" y="310" font-family="Microsoft YaHei, sans-serif" font-size="22" font-weight="700" fill="#28463e">自然课本第 12 页 · 雨后彩虹的秘密</text>
  <text x="64" y="342" font-family="Microsoft YaHei, sans-serif" font-size="15" fill="#4c645a">阳光照进空气里的小水滴，发生折射与反射，白光就分成了七种漂亮的颜色！</text>
</svg>`;

export const OFFLINE_PHOTO_DEMO = (() => {
  const imageDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(PHOTO_DEMO_SVG)}`;
  const tutorReply =
    "小芽看清你的课本照片啦！这是《雨后彩虹的秘密》：看似白色的太阳光，其实藏着红橙黄绿蓝靛紫七种颜色。当雨后空气里飘着许多透明小水滴时，每个小水滴就像一座迷你三棱镜，把阳光拐了个弯（折射和反射），七彩颜色就排队跑出来啦！";
  const followUp =
    "想一想：如果你想在花园里用喷水壶造出一道小彩虹，我们应该背对着太阳喷水，还是面对着太阳喷水呢？";
  const knowledgePoint = ensureMinimumQuestions(
    validateKnowledgePoint(
      {
        id: "photo-demo-rainbow",
        title: "雨后彩虹与光的色散秘密",
        subject: "科学",
        topic: "光与色彩",
        difficulty: "基础",
        summary: "白色的太阳光由七种色光混合而成；雨后阳光进入空气中的小水滴发生折射和反射，不同颜色的光偏折角度不同，就展开成了七色彩虹。",
        analogy: "小水滴就像滑梯分流器：原本手拉手一起跑的白光小朋友滑进去后，红光拐弯小、紫光拐弯大，出来就排成了整齐的七彩彩虹队！",
        keyFormula: "阳光（白光）+ 空气小水滴 → 折射与反射 → 七色彩虹（背对太阳看）",
        pitfalls: [
          "误以为太阳光本来就只有一种颜色（其实白光是复合光）",
          "面对着太阳找彩虹（彩虹总是在太阳相反的方向出现哦）",
        ],
        prerequisites: ["光沿直线传播", "认识七种常见颜色"],
        animation: {
          archetype: "flow",
          steps: [
            {
              title: "雨后飘满小水滴",
              caption: "阵雨刚停、太阳出来时，空气里悬浮着成千上万颗透明的小水滴。",
              visualTag: "阳光 + 小水滴",
              metric: "两个必备条件",
            },
            {
              title: "白光进水滴拐弯",
              caption: "太阳光斜着照进小水滴，发生折射与水滴内壁反射，不同颜色偏折角度不一样。",
              visualTag: "折射与色散",
              metric: "红光偏折小 · 紫光大",
            },
            {
              title: "背对太阳看彩虹",
              caption: "七色光从水滴射出进入我们的眼睛，背对着太阳就能看见弯弯的彩虹桥！",
              visualTag: "七色光排队",
              metric: "红橙黄绿蓝靛紫",
            },
          ],
        },
        diagram: {
          center: "彩虹是怎么来的",
          nodes: [
            { id: "n1", label: "白光藏着七色", detail: "太阳光看起来是白色，其实混合了红橙黄绿蓝靛紫。", role: "原理" },
            { id: "n2", label: "雨后有阳光", detail: "既有充足阳光，空气里又有许多悬浮小水滴。", role: "条件" },
            { id: "n3", label: "水滴当三棱镜", detail: "光进出小水滴时折射拐弯，把不同颜色的光分开。", role: "结论" },
            { id: "n4", label: "喷壶造彩虹", detail: "晴天背对太阳向空中喷细水雾，也能看到迷你彩虹！", role: "案例" },
            { id: "n5", label: "别朝太阳找", detail: "彩虹一定出现在太阳的对面，面对太阳是看不到的。", role: "易错" },
          ],
        },
        scene3d: {
          title: "3D 阳光穿过小水滴色散模型",
          caption: "拖动旋转看看金色阳光照进透明大水滴后，怎样分成彩色光束！",
          camera: { yaw: 0.56, pitch: 0.3, zoom: 1.05 },
          objects: [
            { type: "plane", pos: [0, -1.15, 0], size: [4.2, 0.06, 2.8], color: "#cfe5c9", opacity: 0.55 },
            { type: "sphere", pos: [-1.82, 1.22, 0], radius: 0.36, color: "#ffd25a", anim: "pulse", label: "太阳白光" },
            { type: "arrow", from: [-1.38, 1.0, 0], to: [-0.36, 0.32, 0], color: "#f2b84b" },
            { type: "sphere", pos: [0, 0.22, 0], radius: 0.62, color: "#8ed3f4", opacity: 0.48, anim: "bob", label: "透明水滴" },
            { type: "arrow", from: [0.38, 0.34, 0], to: [1.78, 0.86, 0.32], color: "#ef6b5b", label: "红光" },
            { type: "arrow", from: [0.38, 0.2, 0], to: [1.78, 0.14, 0], color: "#7bc47f" },
            { type: "arrow", from: [0.38, 0.06, 0], to: [1.78, -0.64, -0.32], color: "#8b78cc", label: "紫光" },
          ],
        },
        questions: [
          {
            dimension: "概念理解",
            difficulty: "基础",
            stem: "雨过天晴天空出现彩虹，主要是因为阳光遇到空气中的小水滴发生了什么？",
            options: ["小水滴自己会发光染色", "阳光在小水滴里折射与反射，分散成七色光", "云朵把天空涂成了彩色"],
            correctIndex: 1,
            hint: "回想一下小水滴像一座迷你三棱镜哦！",
            explanation: "太阳白光进入小水滴发生折射和反射，不同颜色光偏折角度不同，分散成七色彩虹。",
            causes: ["概念混淆", null, "概念混淆"],
          },
          {
            dimension: "应用迁移",
            difficulty: "进阶",
            stem: "晴朗的下午，小芽想用浇花喷雾壶在院子里造出一道小彩虹，应该怎么站？",
            options: ["背对着太阳往前方喷水雾", "正对着太阳往太阳方向喷", "躲在没有阳光的黑屋子里喷"],
            correctIndex: 0,
            hint: "阳光需要从你身后照向前方的小水雾，反射回你的眼睛里。",
            explanation: "背对太阳喷水雾，阳光从背后射入前方水滴并反射折射回人眼，就能看到迷你彩虹啦！",
            causes: [null, "方法不当", "审题不清"],
          },
          {
            dimension: "易错辨析",
            difficulty: "进阶",
            stem: "关于太阳光和彩虹，下面哪句话说得最准确？",
            options: [
              "太阳光本来只有黄色，是被雨水染成七色的",
              "哪怕半夜没有光，只要下雨就会有彩虹",
              "看似白色的太阳光其实是由多种颜色的光混合而成的",
            ],
            correctIndex: 2,
            hint: "白光就像好几种颜色手拉手合在一起的大家庭哦。",
            explanation: "太阳白光是由红橙黄绿蓝靛紫等色光组成的复合光，水滴只是把它们分开了。",
            causes: ["概念混淆", "审题不清", null],
          },
        ],
        sourceBook: "拍课本示例 · 自然绘本第 12 页",
      },
      "primary",
      "雨后彩虹与光的色散秘密",
      0,
    ),
  );
  knowledgePoint.fromPhoto = true;
  knowledgePoint.sourceImage = imageDataUrl;
  knowledgePoint.tutorReply = tutorReply;
  knowledgePoint.photoReply = tutorReply;
  knowledgePoint.photoFollowUp = followUp;
  return {
    title: "自然课本第 12 页 · 雨后彩虹的秘密",
    question: "为什么雨停了太阳出来，天上会出现弯弯的彩虹呀？",
    imageDataUrl,
    tutorReply,
    followUp,
    model: "小芽离线识图示范",
    knowledgePoint,
  };
})();

export function buildPhotoDemoForStage(stage = "primary") {
  const validSubjects = subjects[stage] || ["科学启蒙", "生活认知", "数感空间", "语言表达"];
  const cloned = structuredClone(OFFLINE_PHOTO_DEMO.knowledgePoint);
  const nextId = `photo-demo-rainbow-${stage}`;
  cloned.stage = stage;
  cloned.id = nextId;
  cloned.sourceImage = OFFLINE_PHOTO_DEMO.imageDataUrl;
  cloned.tutorReply = OFFLINE_PHOTO_DEMO.tutorReply;
  cloned.photoReply = OFFLINE_PHOTO_DEMO.tutorReply;
  cloned.photoFollowUp = OFFLINE_PHOTO_DEMO.followUp;
  if (Array.isArray(cloned.questions)) {
    cloned.questions = cloned.questions.map((q, idx) => ({
      ...q,
      id: `${nextId}-q${idx + 1}`,
      kpId: nextId,
    }));
  }
  if (!validSubjects.includes(cloned.subject)) {
    cloned.subject = validSubjects.find((s) => /科学|物理/.test(s)) || validSubjects[0];
  }
  return {
    ...OFFLINE_PHOTO_DEMO,
    knowledgePoint: cloned,
  };
}


// Offline-ready rich multimodal textbook decomposition packs for instant experience across all 4 stages.
export const SAMPLE_MULTIMODAL_PACKS = {
  garden: {
    packTitle: "生活与自然启蒙 · 交通与四季",
    overview: "通过红绿灯安全规则与植物生长循环，体验多模态动画、图解卡片与 3D 立体模型。",
    knowledgePoints: [
      validateKnowledgePoint(
        {
          id: "sample-garden-traffic",
          title: "认识红绿灯与斑马线",
          subject: "生活认知",
          topic: "安全出行",
          difficulty: "基础",
          summary: "红灯亮了停一停，绿灯亮了先向左看再向右看，拉好大人的手走斑马线。",
          analogy: "红绿灯就像马路上的指挥官：红灯张开手说停，绿灯招招手说可以走。",
          keyFormula: "红灯停 · 绿灯行 · 黄灯等一等",
          pitfalls: ["看到绿灯直接撒手往前跑，忘记先左右看车", "黄灯闪烁时抢跑过马路"],
          prerequisites: ["认识红黄绿三种颜色"],
          animation: {
            archetype: "flow",
            steps: [
              { title: "红灯停一停", caption: "人行横道红灯亮起，站在安全线后面耐心等待。", visualTag: "红灯停", metric: "站在安全线后" },
              { title: "绿灯左右看", caption: "绿灯亮起来了，先向左看、再向右看，确认没有车。", visualTag: "左右观察", metric: "一停二看" },
              { title: "拉手走斑马线", caption: "拉紧大人的手，稳稳当当沿着白色斑马线通过。", visualTag: "安全通过", metric: "不跑不闹" },
            ],
          },
          diagram: {
            center: "安全过马路",
            nodes: [
              { id: "n1", label: "红灯停", detail: "看到红灯要立刻停在马路边安全线后面。", role: "原理" },
              { id: "n2", label: "绿灯看左右", detail: "绿灯亮了也要先左看右看，确认车辆停稳。", role: "条件" },
              { id: "n3", label: "走斑马线", detail: "牵好大人的手，沿着白色条纹走过去。", role: "案例" },
              { id: "n4", label: "不抢黄灯", detail: "黄灯闪烁提醒马上变红灯，不能加速冲刺。", role: "易错" },
            ],
          },
          scene3d: defaultScene3D("红绿灯", "garden"),
          questions: [
            {
              dimension: "概念理解",
              difficulty: "基础",
              stem: "走到路口，人行横道的红灯亮了，我们应该怎么做？",
              options: ["停在安全线后等一等", "快步跑过马路", "在斑马线上玩耍"],
              correctIndex: 0,
              hint: "红灯就像伸出小手喊停哦。",
              explanation: "红灯停、绿灯行，红灯亮时要在安全线后面安静等待。",
              causes: [null, "概念混淆", "审题不清"],
            },
            {
              dimension: "应用迁移",
              difficulty: "进阶",
              stem: "绿灯刚刚亮起来，小兔准备过马路，最安全的做法是？",
              options: ["自己先冲过去", "先向左看再向右看，拉好大人走斑马线", "边看绘本边走"],
              correctIndex: 1,
              hint: "绿灯亮了还要先看看有没有转弯的车。",
              explanation: "绿灯亮起后先左右确认安全，再拉着大人的手走斑马线。",
              causes: ["方法不当", null, "审题不清"],
            },
            {
              dimension: "易错辨析",
              difficulty: "进阶",
              stem: "绿灯开始闪烁并快变黄灯了，但还没走上斑马线，应该？",
              options: ["赶紧加速跑过去", "停在路边等下一次绿灯", "闭着眼睛走"],
              correctIndex: 1,
              hint: "黄灯是在提醒大家准备停下来。",
              explanation: "黄灯提醒信号即将切换，站在路边等下一轮绿灯最安全。",
              causes: ["概念混淆", null, "方法不当"],
            },
          ],
          sourceBook: "示范教材 · 生活与自然启蒙",
        },
        "garden",
        "认识红绿灯与斑马线",
        0,
      ),
    ],
  },
  primary: {
    packTitle: "三年级科学 · 水的三态变化与循环",
    overview: "从温度变化切入，通过动画、概念图解与 3D 水分子模型直观理解固态、液态、气态相互转化。",
    knowledgePoints: [
      validateKnowledgePoint(
        {
          id: "sample-primary-water-states",
          title: "水的三态变化与温度临界点",
          subject: "科学",
          topic: "物质变化",
          difficulty: "基础",
          summary: "水在 0℃ 以下结成固态冰，常温下呈液态，受热蒸发或在 100℃ 沸腾变成看不见的气态水蒸气，遇冷又凝结成小水珠。",
          analogy: "水分子就像操场上的小朋友：天冷抱团站整齐变成冰，常温手拉手自由走动是水，加热后四处奔跑散开就是水蒸气。",
          keyFormula: "0℃ 冰水界限 · 100℃ 沸腾 · 遇冷液化凝结",
          pitfalls: ["把烧水时看到的“白气”误认为水蒸气（白气其实是液态小水珠，水蒸气无色透明看不见）", "以为只有到 100℃ 水才会蒸发"],
          prerequisites: ["温度计读数", "固液气的基本特征"],
          animation: {
            archetype: "cycle",
            steps: [
              { title: "0℃ 以下结冰", caption: "液态水放热降温到 0℃ 以下，水分子排列整齐形成固态冰。", visualTag: "固态 · 冰", metric: "≤ 0℃" },
              { title: "常温流动水", caption: "冰吸热融化为液态水，有固定体积但没有固定形状。", visualTag: "液态 · 水", metric: "0℃ ~ 100℃" },
              { title: "受热变水蒸气", caption: "水在任何温度都会蒸发，100℃ 剧烈沸腾变成看不见的气体。", visualTag: "气态 · 水蒸气", metric: "蒸发 / 100℃" },
              { title: "遇冷凝结成滴", caption: "热的水蒸气遇到冷物体放热，凝结成看得见的小水珠（白气/云）。", visualTag: "液化 · 凝结", metric: "遇冷放热" },
            ],
          },
          diagram: {
            center: "水的三态循环",
            nodes: [
              { id: "n1", label: "固态（冰）", detail: "0℃ 以下形成，有固定形状，受热融化吸水。", role: "原理" },
              { id: "n2", label: "液态（水）", detail: "常温可流动，蒸发吸热、结冰放热。", role: "条件" },
              { id: "n3", label: "气态（水蒸气）", detail: "无色无味看不见，充满空间。", role: "结论" },
              { id: "n4", label: "白气不是气", detail: "壶口冒出的白气其实是水蒸气遇冷液化成的小水珠！", role: "易错" },
              { id: "n5", label: "冰饮杯外壁水珠", detail: "空气中水蒸气遇冷玻璃凝结而成，不是杯子漏水。", role: "案例" },
            ],
          },
          scene3d: defaultScene3D("水分子三态", "primary"),
          questions: [
            {
              dimension: "概念理解",
              difficulty: "基础",
              stem: "标准大气压下，液态水开始结冰和剧烈沸腾的温度分别是？",
              options: ["0℃ 和 100℃", "10℃ 和 90℃", "0℃ 和 50℃"],
              correctIndex: 0,
              hint: "记住水的两个关键温度界点。",
              explanation: "标准大气压下，水的凝固点为 0℃，沸点为 100℃。",
              causes: [null, "概念混淆", "概念混淆"],
            },
            {
              dimension: "应用迁移",
              difficulty: "进阶",
              stem: "夏天从冰箱拿出一罐冰可乐，过一会儿罐子外壁出现许多小水珠，这些水珠来自？",
              options: ["罐子里的可乐渗出来了", "空气中的水蒸气遇冷凝结而成", "冰箱里的冰直接粘在外面"],
              correctIndex: 1,
              hint: "想想空气里藏着什么看不见的东西，遇到冷表面会发生什么？",
              explanation: "空气中存在看不见的水蒸气，遇到冰冷的罐壁放热凝结成液态小水珠。",
              causes: ["概念混淆", null, "审题不清"],
            },
            {
              dimension: "易错辨析",
              difficulty: "挑战",
              stem: "关于“水蒸气”，下面哪一句说法是正确的？",
              options: ["烧水时壶嘴冒出的“白气”就是水蒸气", "水只有烧到 100℃ 时才会变成水蒸气", "水蒸气是无色透明、肉眼看不见的气体"],
              correctIndex: 2,
              hint: "湿衣服在太阳下没到 100℃ 也会变干哦，壶嘴白气其实是小水珠。",
              explanation: "真正的水蒸气看不见；“白气”是液态小水珠，且蒸发在任何温度下都能发生。",
              causes: ["概念混淆", "概念混淆", null],
            },
          ],
          sourceBook: "示范教材 · 三年级科学",
        },
        "primary",
        "水的三态变化",
        0,
      ),
    ],
  },
  junior: {
    packTitle: "八年级物理 · 光的折射与视深规律",
    overview: "通过动态光路演示、因果图解与可旋转 3D 折射空间模型，彻底搞懂入射角、折射角与视深变浅现象。",
    knowledgePoints: [
      validateKnowledgePoint(
        {
          id: "sample-junior-refraction",
          title: "光的折射规律与视深变浅",
          subject: "物理",
          topic: "光学",
          difficulty: "进阶",
          summary: "光从空气斜射入水或玻璃时向法线偏折（折射角 < 入射角）；垂直入射方向不变；岸上看水下物体因折射呈变浅虚像。",
          analogy: "就像小推车斜着从光滑水泥地驶入松软草地，先进入草地的一侧轮子变慢，车身就会向法线方向拐弯。",
          keyFormula: "空气斜射入水：折射角 < 入射角（空气中角总是更大）",
          pitfalls: ["把入射角误当作光线与水面的夹角（正确定义是光线与法线的夹角）", "误以为垂直射入水面也会偏折", "叉鱼时直接瞄准看到的鱼上方而不是下方"],
          prerequisites: ["光的直线传播", "法线与入射角定义"],
          animation: {
            archetype: "compare",
            steps: [
              { title: "斜射入水向法线折", caption: "光从空气斜射入水中，传播速度变慢，折射光线向法线靠拢。", visualTag: "∠r < ∠i", metric: "空气 → 水" },
              { title: "垂直入射不偏折", caption: "当入射角为 0°（沿法线垂直射入）时，传播方向不改变。", visualTag: "∠r = ∠i = 0°", metric: "垂直入射" },
              { title: "水射向空气远离法线", caption: "光路可逆！鱼反射的光从水进入空气时远离法线，人眼逆着光线看到变浅的虚像。", visualTag: "视深变浅", metric: "虚像在实像上方" },
            ],
          },
          diagram: {
            center: "光的折射规律",
            nodes: [
              { id: "n1", label: "三线共面两线分居", detail: "折射光线、入射光线和法线在同一平面，且分居法线两侧。", role: "原理" },
              { id: "n2", label: "空气角更大", detail: "无论空气→水还是水→空气，空气中的那个角始终大于水中的角。", role: "结论" },
              { id: "n3", label: "垂直入射不变向", detail: "入射角为 0° 时折射角也为 0°，方向不变但波速改变。", role: "条件" },
              { id: "n4", label: "叉鱼要瞄准下方", detail: "看到的鱼是偏高的虚像，真正的鱼在虚像正下方。", role: "案例" },
              { id: "n5", label: "切忌看成水面夹角", detail: "入射角与折射角都是光线与「法线」的夹角，而非与界面夹角。", role: "易错" },
            ],
          },
          scene3d: defaultScene3D("光的折射", "junior"),
          questions: [
            {
              dimension: "概念理解",
              difficulty: "基础",
              stem: "一束光从空气斜射入水中，若入射光线与水面的夹角为 30°，则入射角和折射角的关系是？",
              options: ["入射角 30°，折射角小于 30°", "入射角 60°，折射角小于 60°", "入射角 60°，折射角大于 60°"],
              correctIndex: 1,
              hint: "注意！题目给的是与「水面」的夹角，先算出与法线的夹角。",
              explanation: "法线垂直水面，入射角 = 90° - 30° = 60°；空气斜射入水折射角小于入射角，故小于 60°。",
              causes: ["审题不清", null, "概念混淆"],
            },
            {
              dimension: "应用迁移",
              difficulty: "进阶",
              stem: "渔夫站在清澈的河岸上用鱼叉叉水里的鱼，要想叉中，应该瞄准所看到鱼的哪个位置？",
              options: ["正上方", "正下方", "正对看到的位置"],
              correctIndex: 1,
              hint: "鱼发出的光从水射入空气会远离法线，人眼看到的是偏浅的虚像。",
              explanation: "岸上看到的鱼是折射形成的偏浅虚像，鱼的真实位置在虚像下方，因此要瞄准下方。",
              causes: ["概念混淆", null, "方法不当"],
            },
            {
              dimension: "易错辨析",
              difficulty: "挑战",
              stem: "一束激光垂直射向平静水面，进入水中后发生的变化是？",
              options: ["传播方向不变，但传播速度变慢", "向法线偏折，折射角变小", "传播方向和速度都不变"],
              correctIndex: 0,
              hint: "垂直入射时入射角是 0°，但光在水中的速度比空气中慢。",
              explanation: "垂直入射时光路方向不变（∠r = 0°），但介质改变导致光速减小。",
              causes: [null, "概念混淆", "概念混淆"],
            },
          ],
          sourceBook: "示范教材 · 八年级物理",
        },
        "junior",
        "光的折射规律",
        0,
      ),
    ],
  },
  senior: {
    packTitle: "高中物理 · 平抛运动的分解与矢量合成",
    overview: "把复杂的二维曲线运动拆成两个一维独立运动，借助动画轨迹、矢量图解与 3D 空间模型建立矢量分解思维。",
    knowledgePoints: [
      validateKnowledgePoint(
        {
          id: "sample-senior-projectile",
          title: "平抛运动的独立性与速度偏转角",
          subject: "物理",
          topic: "曲线运动",
          difficulty: "进阶",
          summary: "平抛运动 = 水平匀速直线运动（x = v₀t） + 竖直自由落体运动（y = ½gt²）。落地时间仅取决于高度 h，速度偏转角正切值是位移偏转角正切值的 2 倍。",
          analogy: "就像从匀速行驶的列车窗口松手丢下一颗石子：向前惯性不变，同时受重力竖直下落，两者互不干扰。",
          keyFormula: "t = √(2h/g) · x = v₀t · tan θ = 2 tan α",
          pitfalls: ["误以为水平初速度越大落地时间越长", "把速度偏转角 θ 与位移偏转角 α 混为一谈（tan θ = 2 tan α）"],
          prerequisites: ["自由落体规律", "运动的合成与分解"],
          animation: {
            archetype: "motion",
            steps: [
              { title: "水平方向：匀速不变", caption: "水平方向不受外力，vₓ = v₀ 恒定，水平位移 x = v₀t。", visualTag: "x = v₀t", metric: "aₓ = 0" },
              { title: "竖直方向：自由落体", caption: "只受重力，vᵧ = gt，竖直位移 y = ½gt²，落地时间只看高度。", visualTag: "y = ½gt²", metric: "aᵧ = g" },
              { title: "合运动：抛物线与偏转角", caption: "任意时刻速度方向反向延长线必过水平位移中点：tan θ = 2 tan α。", visualTag: "tan θ = 2 tan α", metric: "合轨迹为抛物线" },
            ],
          },
          diagram: {
            center: "平抛运动模型",
            nodes: [
              { id: "n1", label: "水平匀速", detail: "vₓ = v₀，x = v₀t，决定水平射程。", role: "原理" },
              { id: "n2", label: "竖直自由落体", detail: "vᵧ = gt，y = ½gt²，唯一决定空中飞行时间 t = √(2h/g)。", role: "条件" },
              { id: "n3", label: "中点推论", detail: "任意点速度反向延长线交于水平位移中点，tan θ = 2 tan α。", role: "结论" },
              { id: "n4", label: "斜面平抛", detail: "落回倾角 α 斜面时，位移偏转角恒等于斜面倾角 α。", role: "案例" },
              { id: "n5", label: "勿混落地时间", detail: "增大 v₀ 只增加射程 x，绝不改变同一高度下的落地时间 t。", role: "易错" },
            ],
          },
          scene3d: defaultScene3D("平抛运动", "senior"),
          questions: [
            {
              dimension: "概念理解",
              difficulty: "基础",
              stem: "A、B 两球从同一高度同时水平抛出，v_A = 2v_B（不计空气阻力），下列说法正确的是？",
              options: ["A 球落地时间是 B 球的 2 倍", "两球同时落地，A 球水平射程是 B 球的 2 倍", "B 球先落地"],
              correctIndex: 1,
              hint: "落地时间由哪一个方向的运动决定？",
              explanation: "两球高度相同，竖直方向均做自由落体，故同时落地；射程 x = v₀t 与初速度成正比。",
              causes: ["概念混淆", null, "概念混淆"],
            },
            {
              dimension: "应用迁移",
              difficulty: "进阶",
              stem: "某物体做平抛运动，在某时刻位移与水平方向夹角为 α，速度与水平方向夹角为 θ，则满足？",
              options: ["tan θ = tan α", "tan θ = 2 tan α", "θ = 2α"],
              correctIndex: 1,
              hint: "写出 tan θ = vᵧ/vₓ = gt/v₀ 和 tan α = y/x = gt/(2v₀) 对比一下。",
              explanation: "正切值成 2 倍关系（tan θ = 2 tan α），注意不是角度本身等于 2 倍！",
              causes: ["方法不当", null, "概念混淆"],
            },
            {
              dimension: "易错辨析",
              difficulty: "挑战",
              stem: "以初速度 v₀ = 10 m/s 水平抛出一小球（g = 10 m/s²），经过 1 s 后小球速度大小是多少？",
              options: ["10 m/s", "20 m/s", "10√2 m/s"],
              correctIndex: 2,
              hint: "速度是矢量！vₓ 与 vᵧ 相互垂直，不能直接相加。",
              explanation: "1 s 时 vₓ = 10 m/s，vᵧ = gt = 10 m/s，合速度 v = √(vₓ² + vᵧ²) = 10√2 m/s。",
              causes: ["审题不清", "方法不当", null],
            },
          ],
          sourceBook: "示范教材 · 高中物理",
        },
        "senior",
        "平抛运动的独立性",
        0,
      ),
    ],
  },
};

/* ---------- Reading Stage AI Generator (Livebook reading-stage skill) ---------- */

const VALID_ENTITY_KINDS = new Set([
  "sun", "cloud", "rain", "river", "flower", "bridge", "lantern", "boat", "person", "mountain", "camp", "star",
]);
const VALID_MOODS = new Set(["storybook", "mist", "night"]);
const VALID_POS = new Set(["n.", "v.", "adj.", "adv.", "prep.", "pron.", "conj.", "art.", "det.", "aux."]);

export function validateReadingLesson(raw, stage = "primary", fallbackTitle = "AI 英语阅读小剧场") {
  if (!raw || typeof raw !== "object") return null;
  const entities = (Array.isArray(raw.entities) ? raw.entities : [])
    .slice(0, 6)
    .map((e, i) => ({
      id: String(e?.id || `ent-${i + 1}`).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20) || `ent-${i + 1}`,
      name: String(e?.name || e?.word || `角色 ${i + 1}`).trim().slice(0, 14),
      word: String(e?.word || e?.id || "scene").trim().slice(0, 24),
      kind: VALID_ENTITY_KINDS.has(e?.kind) ? e.kind : ["sun", "person", "flower", "river", "cloud", "bridge"][i % 6],
      x: Math.max(14, Math.min(86, Number(e?.x) || 20 + i * 16)),
      y: Math.max(16, Math.min(82, Number(e?.y) || (i % 2 === 0 ? 32 : 68))),
      scale: Math.max(0.8, Math.min(1.25, Number(e?.scale) || 1)),
      color: typeof e?.color === "string" && /^#[0-9a-f]{3,6}$/i.test(e.color.trim()) ? e.color.trim() : "#6ca8c4",
      motion: ["bob", "float", "glow", "flow", "sway", "climb", "none"].includes(e?.motion) ? e.motion : "bob",
    }));
  if (!entities.length) {
    entities.push(
      { id: "sun", name: "太阳", word: "sun", kind: "sun", x: 76, y: 22, scale: 1, color: "#f6bd41", motion: "glow" },
      { id: "hero", name: "主角", word: "hero", kind: "person", x: 46, y: 58, scale: 1, color: "#4d7864", motion: "bob" },
    );
  }
  const entIds = new Set(entities.map((e) => e.id));

  const paragraphs = (Array.isArray(raw.paragraphs) ? raw.paragraphs : [])
    .slice(0, 4)
    .map((p) => {
      const sentences = (Array.isArray(p?.sentences) ? p.sentences : [])
        .slice(0, 6)
        .map((s) => {
          const text = String(s?.text || "").trim().slice(0, 240);
          if (!text) return null;
          const words = (Array.isArray(s?.words) ? s.words : [])
            .slice(0, 14)
            .map((w) => {
              const wordStr = String(w?.w || "").trim().slice(0, 28);
              if (!wordStr) return null;
              const ent = entIds.has(w?.ent) ? w.ent : entities[0].id;
              const ground = entIds.has(w?.ground) && w.ground !== ent ? w.ground : "";
              return {
                w: wordStr,
                pos: VALID_POS.has(w?.pos) ? w.pos : "n.",
                ipa: String(w?.ipa || "").trim().slice(0, 32),
                mean: String(w?.mean || "本句关键词").trim().slice(0, 40),
                chunk: w?.chunk ? String(w.chunk).trim().slice(0, 48) : "",
                wb: w?.wb ? String(w.wb).trim().slice(0, 40) : "",
                role: String(w?.role || "成分").trim().slice(0, 16),
                ent,
                ...(ground ? { ground } : {}),
                ...(w?.replay ? { replay: true, replayTip: String(w.replayTip || `观看「${wordStr}」在舞台上的动作变化`).trim().slice(0, 64) } : {}),
              };
            })
            .filter(Boolean);
          const focusEntities = (Array.isArray(s?.focusEntities) ? s.focusEntities : [])
            .filter((id) => entIds.has(id))
            .slice(0, 3);
          return {
            text,
            zh: String(s?.zh || "").trim().slice(0, 200),
            focusEntities: focusEntities.length ? focusEntities : [entities[0].id],
            words,
          };
        })
        .filter(Boolean);
      if (!sentences.length) return null;
      return {
        zh: String(p?.zh || sentences.map((x) => x.zh).filter(Boolean).join("")).trim().slice(0, 400),
        mainIdea: String(p?.mainIdea || "情景推进").trim().slice(0, 50),
        sentences,
      };
    })
    .filter(Boolean);

  if (!paragraphs.length) return null;

  const anatomy = (Array.isArray(raw.anatomy) ? raw.anatomy : [])
    .slice(0, 3)
    .map((a) => {
      const parts = (Array.isArray(a?.parts) ? a.parts : [])
        .slice(0, 6)
        .map((pt) => ({
          kind: ["trunk", "mod", "next"].includes(pt?.kind) ? pt.kind : "trunk",
          text: String(pt?.text || "").trim().slice(0, 100),
          role: String(pt?.role || "句子成分").trim().slice(0, 18),
          question: String(pt?.question || "").trim().slice(0, 36),
          zh: String(pt?.zh || "").trim().slice(0, 60),
          ent: entIds.has(pt?.ent) ? pt.ent : entities[0].id,
        }))
        .filter((pt) => pt.text);
      if (!parts.length) return null;
      return {
        sentence: String(a?.sentence || parts.map((x) => x.text).join(" ")).trim().slice(0, 240),
        zh: String(a?.zh || "").trim().slice(0, 200),
        grammar: String(a?.grammar || "句子结构拆解").trim().slice(0, 50),
        parts,
      };
    })
    .filter(Boolean);

  const exercises = (Array.isArray(raw.exercises) ? raw.exercises : [])
    .slice(0, 4)
    .map((ex) => {
      if (ex?.type === "tf" && ex.statement) {
        return {
          type: "tf",
          statement: String(ex.statement).trim().slice(0, 180),
          answer: Boolean(ex.answer),
          correction: String(ex.correction || "").trim().slice(0, 180),
        };
      }
      if (ex?.type === "cloze" && ex.prompt && ex.answer && Array.isArray(ex.options) && ex.options.length >= 2) {
        return {
          type: "cloze",
          prompt: String(ex.prompt).trim().slice(0, 180),
          answer: String(ex.answer).trim().slice(0, 40),
          options: ex.options.slice(0, 4).map((o) => String(o).trim().slice(0, 40)),
          explain: String(ex.explain || "").trim().slice(0, 120),
        };
      }
      return null;
    })
    .filter(Boolean);

  return {
    id: String(raw.id || `rs-ai-${Date.now().toString(36)}`).slice(0, 40),
    stage: ["primary", "junior", "senior"].includes(stage) ? stage : "primary",
    title: String(raw.title || fallbackTitle).trim().slice(0, 64),
    zhTitle: String(raw.zhTitle || "AI 定制英语小剧场").trim().slice(0, 32),
    topic: String(raw.topic || "AI 互动阅读").trim().slice(0, 24),
    mood: VALID_MOODS.has(raw.mood) ? raw.mood : "storybook",
    goal: String(raw.goal || "理解词块、空间/时间关系与句子主干结构").trim().slice(0, 72),
    ai: true,
    entities,
    paragraphs,
    anatomy,
    exercises,
  };
}

export async function generateReadingStageFromText({ passage, stage = "primary" }) {
  const clean = String(passage || "").trim().slice(0, 1400);
  if (clean.length < 15) throw new Error("请至少粘贴 1~2 句英文课文内容再生成小剧场哦。");
  const stageName = STAGE_LABELS[stage] || "小学";

  const { json, model } = await chatJson({
    temperature: 0.3,
    maxTokens: 3200,
    messages: [
      {
        role: "system",
        content: [
          `你是「小小发现园」遵循 Livebook reading-stage 方法论的${stageName}英语互动阅读导演。`,
          "请把给定的英文短文转化为一个「能停、能点、双向联动」的互动阅读小剧场 JSON：",
          "1. 提取 3~5 个舞台核心实体 entities（kind 只能选 sun/cloud/rain/river/flower/bridge/lantern/boat/person/mountain/camp/star，坐标 x 在 16~84、y 在 18~80 之间拉开距离不重叠，word 为原文中叫它名字的英文词）；",
          "2. 保留原句拆分为 paragraphs[].sentences[]，每句为 4~7 个关键词标注五行词卡（w/pos/ipa英式音标/mean本句母语义/chunk词块/wb构词/role句子成分/ent关联实体id/ground空间或时间参照实体id，有动作过程的动词或空间介词设 replay:true 并给 replayTip）；",
          "3. 挑选 1~2 句重点句写入 anatomy（按 trunk 主干 / mod 修饰挂钩+question回答什么问题 / next 补充半句拆开）；",
          "4. 设计 2~3 道读后练习 exercises（tf 判断+订正 与 cloze 选词填空）。",
          "严格只输出合法 JSON 对象，字段：title, zhTitle, topic, mood(storybook/mist/night), goal, entities, paragraphs, anatomy, exercises。",
        ].join("\n"),
      },
      {
        role: "user",
        content: `英文短文：\n${clean}`,
      },
    ],
  });

  const lesson = validateReadingLesson(json, stage, "AI 英语阅读小剧场");
  if (!lesson) throw new Error("AI 返回的小剧场结构不完整，请再试一次。");
  return { lesson, model };
}


