import { causeKinds, subjects } from "./lessons.js";

export const AI_CONFIG_KEY = "little-discovery-garden.ai.v1";

export const AI_PRESETS = {
  deepseek: {
    label: "DeepSeek Chat（推荐）",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat",
  },
  "deepseek-reasoner": {
    label: "DeepSeek Reasoner（深度推理）",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-reasoner",
  },
  modelscope: {
    label: "魔搭社区 Qwen（OpenAI 兼容）",
    baseUrl: "https://api-inference.modelscope.cn/v1",
    model: "Qwen/Qwen2.5-72B-Instruct",
  },
  ollama: {
    label: "本地 Ollama（家庭私有零联网）",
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
};

const defaultConfig = () => ({
  preset: "deepseek",
  baseUrl: AI_PRESETS.deepseek.baseUrl,
  model: AI_PRESETS.deepseek.model,
  apiKey: "",
});

export function loadAiConfig() {
  try {
    const raw = globalThis.localStorage?.getItem(AI_CONFIG_KEY);
    if (!raw) return defaultConfig();
    const parsed = JSON.parse(raw);
    return {
      ...defaultConfig(),
      ...parsed,
      baseUrl: String(parsed.baseUrl || AI_PRESETS.deepseek.baseUrl).trim(),
      model: String(parsed.model || AI_PRESETS.deepseek.model).trim(),
      apiKey: String(parsed.apiKey || "").trim(),
    };
  } catch {
    return defaultConfig();
  }
}

export function saveAiConfig(cfg) {
  const next = {
    preset: AI_PRESETS[cfg.preset] ? cfg.preset : "deepseek",
    baseUrl: String(cfg.baseUrl || AI_PRESETS.deepseek.baseUrl).trim().replace(/\/+$/, ""),
    model: String(cfg.model || AI_PRESETS.deepseek.model).trim(),
    apiKey: String(cfg.apiKey || "").trim(),
  };
  globalThis.localStorage?.setItem(AI_CONFIG_KEY, JSON.stringify(next));
  return next;
}

let cachedServerStatus = null;

export async function getServerAiStatus(force = false) {
  if (cachedServerStatus && !force) return cachedServerStatus;
  if (typeof fetch !== "function" || !globalThis.location?.origin?.startsWith("http")) {
    return { available: false, serverConfigured: false };
  }
  try {
    const res = await fetch("/api/ai/status", { method: "GET" });
    if (!res.ok) return { available: false, serverConfigured: false };
    const data = await res.json();
    cachedServerStatus = {
      available: true,
      serverConfigured: Boolean(data.serverConfigured),
      baseUrl: data.baseUrl || AI_PRESETS.deepseek.baseUrl,
      model: data.model || AI_PRESETS.deepseek.model,
    };
    return cachedServerStatus;
  } catch {
    return { available: false, serverConfigured: false };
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

export async function chatJson({ messages, temperature = 0.3, maxTokens = 2000, configOverride } = {}) {
  const cfg = configOverride || loadAiConfig();
  const server = await getServerAiStatus();
  const useProxy = server.available && (server.serverConfigured || hasLocalAiKey(cfg));

  let res;
  if (useProxy) {
    res = await fetch("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        temperature,
        max_tokens: maxTokens,
        jsonMode: true,
        ...(cfg.apiKey || cfg.baseUrl !== AI_PRESETS.deepseek.baseUrl || cfg.model !== AI_PRESETS.deepseek.model
          ? { apiKey: cfg.apiKey || undefined, baseUrl: cfg.baseUrl, model: cfg.model }
          : {}),
      }),
    });
  } else {
    if (!hasLocalAiKey(cfg)) {
      throw new Error("尚未配置 DeepSeek API Key。请先前往「家长空间 → AI 引擎设置」填写密钥，或在项目根目录 .env 中配置 DEEPSEEK_API_KEY。");
    }
    const base = cfg.baseUrl.replace(/\/+$/, "");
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
    throw new Error(`DeepSeek 请求失败：${detail}`);
  }
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI 接口返回缺少有效文本内容。");
  return {
    json: extractJson(content),
    model: data?.model || cfg.model,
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
  const stageName = stage === "garden" ? "幼儿园" : stage === "primary" ? "小学" : "初中";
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
