// Sprout Buddy ("小芽"): Paper-cut AI companion character, 3-step first-visit gentle guide,
// daily 3-step adventure card, and cross-stage 8 growth medals + sticker garden hub.
// Isomorphic module: runs natively in Node.js unit tests (without Vite ?raw SVG loader)
// and receives full Lucide SVG icon renderer from ui.js in the browser bundle.
import { balance, dateKey, esc } from "./model.js";
import { analyzeKnowledgePoint, studioState } from "./mastery.js";

let iconRenderer = (name) =>
  `<span class="ico" data-icon="${esc(name)}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg></span>`;

export function bindBuddyIconRenderer(fn) {
  if (typeof fn === "function") iconRenderer = fn;
}

const ico = (name) => iconRenderer(name);
const btn = (action, label, i, cls = "", extra = "") =>
  `<button type="button" class="btn ${cls}" data-act="${esc(action)}" ${extra}>${i ? ico(i) : ""}${label}</button>`;
const cap = (i, label) => `<span class="cap">${ico(i)}${label}</span>`;
const sectionTitle = (h, sub = "") =>
  `<div class="sectionhead"><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;

export function sproutBuddySvg(mood = "happy") {
  const eyes =
    mood === "proud"
      ? `<path d="M40 53q4-5 8 0M60 53q4-5 8 0" fill="none" stroke="#29443b" stroke-width="2.8" stroke-linecap="round"/>`
      : mood === "curious"
        ? `<g class="buddy-eyes" fill="#29443b"><circle cx="44" cy="52" r="4.1"/><circle cx="64" cy="52" r="4.1"/><circle cx="45.4" cy="50.6" r="1.3" fill="#fffdf6"/><circle cx="65.4" cy="50.6" r="1.3" fill="#fffdf6"/></g>`
        : `<g class="buddy-eyes" fill="#29443b"><ellipse cx="44" cy="52.5" rx="3.4" ry="4"/><ellipse cx="64" cy="52.5" rx="3.4" ry="4"/><circle cx="45.2" cy="51" r="1.2" fill="#fffdf6"/><circle cx="65.2" cy="51" r="1.2" fill="#fffdf6"/></g>`;

  const mouth =
    mood === "curious"
      ? `<ellipse cx="54" cy="61" rx="3.2" ry="3.6" fill="#d97a66"/>`
      : `<path d="M48 59.5q6 6.5 12 0" fill="none" stroke="#29443b" stroke-width="2.6" stroke-linecap="round"/>`;

  const badge =
    mood === "proud"
      ? `<path d="M84 26l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.7Z" fill="#f7c95c" stroke="#b98628" stroke-width="1.4"/>`
      : `<circle cx="84" cy="30" r="3.5" fill="#ffd971"/>`;

  return `<svg class="buddy-svg buddy-${esc(mood)}" viewBox="0 0 108 108" role="img" aria-label="AI 学伴小芽" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="54" cy="96" rx="28" ry="6" fill="#cad7be" opacity="0.65"/>
    <g class="buddy-body">
      <path d="M54 30 C52 16 37 11 31 18 C27 24 38 33 52 31" fill="#84c47c" stroke="#3c6b49" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M54 30 C57 14 73 10 79 18 C83 25 69 33 55 31" fill="#a2d98f" stroke="#3c6b49" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M54 24 v10" stroke="#3c6b49" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M26 60 C26 39 38 31 54 31 C70 31 82 39 82 60 C82 79 71 89 54 89 C37 89 26 79 26 60 Z" fill="#fff9e6" stroke="#456b53" stroke-width="2.6"/>
      <path d="M29 69 C36 77 72 77 79 69 C77 82 67 88 54 88 C41 88 31 82 29 69 Z" fill="#cde8be"/>
      <path d="M26 61 Q18 65 20 72 Q23 76 29 71" fill="#fff5d8" stroke="#456b53" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M82 61 Q90 56 89 49 Q86 46 80 53" fill="#fff5d8" stroke="#456b53" stroke-width="2.4" stroke-linecap="round"/>
      ${eyes}
      <ellipse cx="36" cy="58.5" rx="5.5" ry="3.1" fill="#f5a896" opacity="0.82"/>
      <ellipse cx="72" cy="58.5" rx="5.5" ry="3.1" fill="#f5a896" opacity="0.82"/>
      ${mouth}
      ${badge}
    </g>
  </svg>`;
}

export const BUDDY_GUIDE_STEPS = [
  "嗨！我是你的 AI 学伴小芽。点卡片就能看动画、听故事，不认识的字点小喇叭我念给你听！",
  "遇到看不懂的课本或作业，点「拍课本问小芽」，拍张照片或者按麦克风开口问我就可以啦！",
  "每天完成 3 步小冒险，就能攒小种子、点亮 8 枚成长勋章和贴纸花园，我们开始玩吧！",
];

export function currentBuddyGuideText(p) {
  const step = Math.max(0, Math.min(BUDDY_GUIDE_STEPS.length - 1, Number(p?.guideStep) || 0));
  return BUDDY_GUIDE_STEPS[step];
}

export function renderBuddyGuide(p) {
  if (!p || p.onboarded) return "";
  const step = Math.max(0, Math.min(BUDDY_GUIDE_STEPS.length - 1, Number(p.guideStep) || 0));
  const line = BUDDY_GUIDE_STEPS[step];
  const isLast = step >= BUDDY_GUIDE_STEPS.length - 1;

  return `<section class="buddy-guide-strip" aria-label="小芽新手引导">
    <div class="buddy-avatar-wrap">${sproutBuddySvg(isLast ? "proud" : "happy")}</div>
    <div class="buddy-guide-body">
      <div class="buddy-guide-meta">
        <span class="cap">${ico("sparkles")} 小芽带你玩 · 第 ${step + 1} / ${BUDDY_GUIDE_STEPS.length} 步</span>
      </div>
      <p class="buddy-guide-copy">${esc(line)}</p>
      <div class="actions">
        ${btn("buddyspeak", "听小芽说", "volume-2")}
        ${!isLast ? btn("buddynext", "下一步", "arrow-right", "primary") : ""}
        ${btn("buddydismiss", "我知道啦", "check", isLast ? "primary" : "quiet")}
      </div>
    </div>
  </section>`;
}

export function computeDailyAdventure(p) {
  const today = dateKey(Date.now(), p?.zone);
  const recs = Array.isArray(p?.records) ? p.records : [];
  const todayRecs = recs.filter((r) => r.day === today && (!r.stage || r.stage === p.stage));
  const st = studioState(p);
  const todayAttempts = st.attempts.filter((a) => a.day === today && (!a.stage || a.stage === p.stage));
  const allFeynman = Object.values(st.feynman || {}).flat();

  const watchedToday =
    Boolean(p?.dailyFlags?.[today]?.watch) ||
    Boolean(p?.demo && todayRecs.length === 0 && Object.keys(p?.stickers || {}).length > 0) ||
    todayRecs.some((r) => ["picture", "story", "lesson"].includes(r.kind)) ||
    st.points.some((kp) => kp.stage === p.stage && String(kp.generatedAt || "").slice(0, 10) === today);

  const playedToday =
    todayRecs.some((r) => ["game", "quiz", "challenge"].includes(r.kind)) ||
    todayAttempts.length > 0;

  const taughtToday =
    allFeynman.some((f) => f?.day === today) ||
    todayRecs.some((r) => String(r.title || "").includes("故事"));

  const isGarden = p?.stage === "garden";
  const steps = [
    {
      id: "watch",
      num: 1,
      title: "看一看动画或故事",
      desc: isGarden ? "翻开绘本故事，或看小芽的 3D 动画拆解" : "学一节互动微课，或拍课本看 3D 动画图解",
      done: watchedToday,
      icon: "book-open",
      action: isGarden ? "stories" : "adventurewatch",
      btnLabel: watchedToday ? "再看一个" : "去看动画故事",
    },
    {
      id: "play",
      num: 2,
      title: "玩一局趣味闯关",
      desc: isGarden ? "动动小手完成一局花园小游戏" : "挑战 3~5 道趣味闯关题，赢取今日种子",
      done: playedToday,
      icon: "gamepad-2",
      action: isGarden ? "games" : "adventurequiz",
      btnLabel: playedToday ? "再闯一关" : "去趣味闯关",
    },
    {
      id: "teach",
      num: 3,
      title: "当一回小老师讲给小芽听",
      desc: "按麦克风或打字，用自己的话把知识讲给小芽听",
      done: taughtToday,
      icon: "mic",
      action: "adventurefeynman",
      btnLabel: taughtToday ? "再讲一次" : "去讲给小芽听",
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  return { today, steps, doneCount };
}

export function renderDailyAdventure(p, opts = {}) {
  if (!p) return "";
  const { steps, doneCount } = computeDailyAdventure(p);
  const showGuide = Boolean(opts.includeGuide && !p.onboarded);
  const guideStep = Math.max(0, Math.min(BUDDY_GUIDE_STEPS.length - 1, Number(p.guideStep) || 0));
  const guideLine = BUDDY_GUIDE_STEPS[guideStep];
  const isLastGuide = guideStep >= BUDDY_GUIDE_STEPS.length - 1;

  const mood = doneCount === 3 ? "proud" : doneCount >= 1 ? "happy" : "curious";
  const cheer =
    doneCount === 3
      ? "太棒啦！今天的 3 步小冒险全部点亮，快去勋章花园看看新收获吧！"
      : doneCount > 0
        ? `已经点亮 ${doneCount} / 3 步啦，继续加油，每一步都有新发现！`
        : "不知道从哪儿开始？跟着小芽做完这 3 件小事，轻松学懂新知识！";

  const guideBubble = showGuide
    ? `<div class="adventure-guide-bubble" role="region" aria-label="小芽新手引导">
        <div class="adventure-guide-top">
          <span class="cap">${ico("sparkles")} 小芽带你玩 · 第 ${guideStep + 1} / ${BUDDY_GUIDE_STEPS.length} 步</span>
        </div>
        <p class="buddy-guide-copy">${esc(guideLine)}</p>
        <div class="actions adventure-guide-actions">
          ${btn("buddyspeak", "听小芽说", "volume-2")}
          ${!isLastGuide ? btn("buddynext", "下一步", "arrow-right", "primary") : ""}
          ${btn("buddydismiss", "我知道啦", "check", isLastGuide ? "primary" : "quiet")}
        </div>
      </div>`
    : "";

  return `<section class="sheet adventure-card" aria-label="今日 3 步小冒险">
    <div class="adventure-head">
      <div class="adventure-buddy">${sproutBuddySvg(showGuide && isLastGuide ? "proud" : mood)}</div>
      <div class="adventure-title">
        <div class="adventure-badges">
          <span class="cap">${ico("compass")} 今日 3 步小冒险</span>
          <span class="cap adventure-progress-cap">${ico("star")} 已点亮 ${doneCount} / 3</span>
        </div>
        <h2>和小芽一起完成今日探索</h2>
        ${guideBubble || `<p>${esc(cheer)}</p>`}
      </div>
    </div>
    <div class="adventure-grid">
      ${steps
        .map(
          (s) => `<article class="adventure-step ${s.done ? "is-done" : ""}">
            <div class="adventure-step-top">
              <span class="adventure-icon">${ico(s.done ? "check" : s.icon)}</span>
              <span class="adventure-status">${s.done ? "已点亮" : `第 ${s.num} 步`}</span>
            </div>
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.desc)}</p>
            ${btn(s.action, s.btnLabel, s.done ? "sparkles" : "arrow-right", s.done ? "" : "primary")}
          </article>`,
        )
        .join("")}
    </div>
  </section>`;
}

export function computeMedals(p) {
  const recs = Array.isArray(p?.records) ? p.records : [];
  const st = studioState(p || {});
  const allKps = st.points || [];
  const attempts = st.attempts || [];
  const allFeynman = Object.values(st.feynman || {}).flat();
  const schoolHistory = Object.values(p?.school || {}).flatMap((s) => s?.history || []);

  const firstCount =
    (p?.demo ? 1 : 0) + recs.length + allKps.length + attempts.length + schoolHistory.length;

  const photoCount =
    (Number(p?.photoCount) || 0) +
    allKps.filter((k) => k.fromPhoto).length +
    (st.packs?.length || 0);

  const explore3dCount = (Number(p?.viewed3dCount) || 0) + allKps.length;

  const teacherCount =
    allFeynman.length + recs.filter((r) => String(r.title || "").includes("故事")).length;

  const verifiedKps = allKps.filter(
    (kp) => analyzeKnowledgePoint(kp, attempts, st.feynman?.[kp.id] || []).trueMasteryScore >= 75,
  ).length;
  const highFeynman = allFeynman.filter((f) => Number(f?.score) >= 80).length;
  const independentWins =
    recs.filter((r) => r.help === "独立完成").length +
    schoolHistory.filter((h) => h.correct).length;
  const masteryPoints = verifiedKps * 3 + highFeynman * 3 + independentWins;

  const distinctDays = new Set([
    ...recs.map((r) => r.day).filter(Boolean),
    ...attempts.map((a) => a.day).filter(Boolean),
    ...schoolHistory.map((h) => h.day).filter(Boolean),
  ]).size;

  const quizWins =
    recs.filter((r) => ["game", "quiz", "challenge"].includes(r.kind)).length +
    attempts.filter((a) => a.correct).length +
    schoolHistory.filter((h) => h.correct).length;

  const readCount =
    Object.keys(p?.reading || {}).filter((id) => (p.reading[id] || 0) > 0).length +
    recs.filter((r) => ["picture", "story", "lesson"].includes(r.kind)).length;

  const rawMedals = [
    {
      id: "first-sprout",
      title: "初识小芽",
      desc: "完成第 1 次互动体验或打开示范宝盒",
      icon: "sprout",
      current: Math.min(1, firstCount),
      target: 1,
      tone: "green",
    },
    {
      id: "photo-explorer",
      title: "好奇拍照家",
      desc: "体验 1 次拍课本识图或教材拆解",
      icon: "camera",
      current: Math.min(1, photoCount),
      target: 1,
      tone: "yellow",
    },
    {
      id: "explorer-3d",
      title: "3D 探索家",
      desc: "探索立体 3D 知识模型或发现宝盒",
      icon: "compass",
      current: Math.min(2, explore3dCount),
      target: 2,
      tone: "blue",
    },
    {
      id: "little-teacher",
      title: "小小讲师",
      desc: "当小老师把知识讲给小芽听 1 次",
      icon: "mic",
      current: Math.min(1, teacherCount),
      target: 1,
      tone: "red",
    },
    {
      id: "true-master",
      title: "真懂小达人",
      desc: "讲给小芽听拿高分，或独立答对 3 题",
      icon: "award",
      current: Math.min(3, masteryPoints),
      target: 3,
      tone: "yellow",
    },
    {
      id: "steady-footprints",
      title: "坚持小脚印",
      desc: "累计在 3 个不同日子来到发现园探索",
      icon: "footprints",
      current: Math.min(3, distinctDays),
      target: 3,
      tone: "green",
    },
    {
      id: "brave-challenger",
      title: "闯关小勇士",
      desc: "累计完成 5 次趣味游戏或答题闯关",
      icon: "trophy",
      current: Math.min(5, quizWins),
      target: 5,
      tone: "red",
    },
    {
      id: "story-collector",
      title: "故事收藏家",
      desc: "读完 2 本绘本故事或学完 2 节微课",
      icon: "book-open",
      current: Math.min(2, readCount),
      target: 2,
      tone: "blue",
    },
  ];

  return rawMedals.map((m) => ({
    ...m,
    unlocked: m.current >= m.target,
    pct: Math.round((m.current / m.target) * 100),
    progressText: m.current >= m.target ? "已点亮" : `${m.current} / ${m.target}`,
  }));
}

export function renderMedalsHub(p, stickerGardenHtml = "") {
  const medals = computeMedals(p);
  const unlockedCount = medals.filter((m) => m.unlocked).length;
  const seeds = balance(p);

  return `<div class="medals-hub">
    ${sectionTitle(`${esc(p.nick)}的勋章花园`, `已点亮 ${unlockedCount} / ${medals.length} 枚成长勋章 · 拥有 ${seeds} 颗小种子`)}

    <section class="sheet medals-banner">
      <div class="medals-banner-top">
        <div class="adventure-buddy">${sproutBuddySvg(unlockedCount >= 3 ? "proud" : "happy")}</div>
        <div>
          <div class="actions">
            ${cap("medal", `成长勋章 ${unlockedCount} / ${medals.length}`)}
            ${cap("bean", `小种子 ${seeds} 颗`)}
          </div>
          <h2>每一次好奇提问与勇敢尝试，都会在这里发芽</h2>
          <p>看动画、拍课本、玩闯关、当小老师讲给小芽听，都能点亮专属勋章并收获种子兑换花园贴纸！</p>
        </div>
      </div>
      <div class="medals-grid">
        ${medals
          .map(
            (m) => `<article class="medal-card tone-${m.tone} ${m.unlocked ? "is-unlocked" : "is-locked"}">
              <div class="medal-card-top">
                <span class="medal-emblem">${ico(m.icon)}</span>
                <span class="medal-state">${m.unlocked ? `${ico("party-popper")} 已点亮` : esc(m.progressText)}</span>
              </div>
              <h3>${esc(m.title)}</h3>
              <p>${esc(m.desc)}</p>
              <div class="medal-bar" aria-label="${esc(m.title)}进度 ${m.pct}%"><span style="width:${m.pct}%"></span></div>
            </article>`,
          )
          .join("")}
      </div>
    </section>

    ${stickerGardenHtml ? `<section class="medals-sticker-sec">${stickerGardenHtml}</section>` : ""}
  </div>`;
}
