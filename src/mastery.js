// True Mastery Verification & Learning Analytics Engine.
// Distinguishes genuine, transferable mastery from lucky guesses, hint dependency, and rote recall.
import { dateKey, stages } from "./model.js";
import { causeKinds } from "./lessons.js";

export const CONFIDENCE_LABELS = {
  sure: "我超有把握",
  unsure: "我想试一试",
  guess: "猜一猜看",
};

export function kidFriendlyStatus(report) {
  const status = report?.status || "未开始";
  if (status === "真实掌握") {
    return {
      badge: "闪亮三星 · 真懂啦",
      stars: 3,
      tone: "verified",
      encourage: "太棒啦！你不仅做对了题目，还能举一反三把道理讲清楚！",
    };
  }
  if (status === "初步掌握") {
    return {
      badge: "成长二星 · 很稳哦",
      stars: 2,
      tone: "good",
      encourage: "已经掌握得很不错啦！再当一回小老师讲给小芽听，就能冲刺满星！",
    };
  }
  if (status === "伪掌握预警") {
    return {
      badge: "探索二星 · 再稳一稳",
      stars: 2,
      tone: "good",
      encourage: "刚才有些题可能靠猜或有点小犹豫，回看一眼 3D 模型再试一题就更稳啦！",
    };
  }
  if (status === "薄弱待突破") {
    return {
      badge: "萌芽一星 · 慢慢来",
      stars: 1,
      tone: "info",
      encourage: "遇到难一点的地方很正常！先听小芽讲一遍动画和生活例子，一步步来。",
    };
  }
  if (status === "探索中") {
    return {
      badge: "好奇一星 · 探索中",
      stars: 1,
      tone: "info",
      encourage: "已经迈出探索第一步啦，继续玩一组趣味闯关试试看吧！",
    };
  }
  return {
    badge: "新发现 · 等你开启",
    stars: 0,
    tone: "muted",
    encourage: "先看一看动态动画和 3D 交互模型，再玩 3 道趣味小闯关吧！",
  };
}

export function studioState(p) {
  p.aiStudio ??= { packs: [], points: [], attempts: [], feynman: {} };
  p.aiStudio.packs ??= [];
  p.aiStudio.points ??= [];
  p.aiStudio.attempts ??= [];
  p.aiStudio.feynman ??= {};
  return p.aiStudio;
}

export function stageKnowledgePoints(p) {
  return studioState(p).points.filter((kp) => kp.stage === p.stage);
}

export function addDays(dayStr, days) {
  const ms = Date.parse(`${dayStr}T12:00:00Z`) + days * 86400000;
  return new Date(ms).toISOString().slice(0, 10);
}

export function daysBetween(dayA, dayB) {
  const a = Date.parse(`${dayA}T12:00:00Z`);
  const b = Date.parse(`${dayB}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86400000));
}

export function analyzeKnowledgePoint(kp, attempts = [], feynmanHistory = [], todayStr = dateKey()) {
  const list = attempts.filter((a) => a.kpId === kp.id).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const feynmanBest = feynmanHistory.length
    ? feynmanHistory.reduce((best, cur) => (cur.score > best.score ? cur : best), feynmanHistory[0])
    : null;

  const dims = {};
  for (const d of ["概念理解", "应用迁移", "易错辨析", "综合推理"]) {
    dims[d] = { total: 0, correct: 0, rate: null };
  }

  let correctCount = 0;
  let independentCorrect = 0;
  let hintCorrect = 0;
  let guessRightCount = 0;
  let rushedRightCount = 0;
  let overconfidentWrongCount = 0;
  let weightedSum = 0;
  let weightTotal = 0;
  let independentPassDays = new Set();
  let lastPassDay = null;
  let lastAttemptDay = null;

  for (const [idx, a] of list.entries()) {
    const recencyWeight = 1 + (idx / Math.max(1, list.length)) * 0.5;
    weightTotal += recencyWeight;
    lastAttemptDay = a.day || lastAttemptDay;

    const dim = dims[a.dimension] ? a.dimension : "概念理解";
    dims[dim].total++;

    if (a.correct) {
      correctCount++;
      dims[dim].correct++;
      let credit = 1.0;
      if (a.usedHint) {
        hintCorrect++;
        credit *= 0.58;
      } else {
        independentCorrect++;
        if (a.day) independentPassDays.add(a.day);
        lastPassDay = a.day || lastPassDay;
      }
      if (a.confidence === "guess") {
        guessRightCount++;
        credit *= 0.35;
      } else if (a.confidence === "unsure") {
        credit *= 0.78;
      }
      if (typeof a.durationMs === "number" && a.durationMs > 0 && a.durationMs < 2200) {
        rushedRightCount++;
        credit *= 0.55;
      }
      weightedSum += credit * recencyWeight;
    } else if (a.confidence === "sure") {
      overconfidentWrongCount++;
    }
  }

  for (const d of Object.values(dims)) {
    d.rate = d.total ? Math.round((d.correct / d.total) * 100) : null;
  }

  const attemptCount = list.length;
  const rawAccuracy = attemptCount ? Math.round((correctCount / attemptCount) * 100) : 0;

  if (attemptCount === 0 && !feynmanBest) {
    return {
      kpId: kp.id,
      title: kp.title,
      subject: kp.subject,
      topic: kp.topic || "核心专题",
      stage: kp.stage,
      attemptCount: 0,
      correctCount: 0,
      independentCorrect: 0,
      rawAccuracy: 0,
      trueMasteryScore: 0,
      retention: 0,
      nextReviewDay: todayStr,
      dimensions: dims,
      pseudoMasteryFlags: [],
      feynmanBest: null,
      status: "未开始",
      statusTone: "muted",
      recommendation: "先观看动态动画、知识图解与 3D 模型，再做 3 道多维自测题。",
    };
  }

  // Coverage of distinct dimensions passed independently or with high confidence
  const passedDims = Object.entries(dims).filter(([, v]) => v.correct > 0).map(([k]) => k);
  const conceptPassed = dims["概念理解"].correct > 0;
  const transferTried = dims["应用迁移"].total + dims["易错辨析"].total > 0;
  const transferFailed =
    (dims["应用迁移"].total > 0 && dims["应用迁移"].correct === 0) ||
    (dims["易错辨析"].total > 0 && dims["易错辨析"].correct === 0);
  const transferGap = conceptPassed && transferFailed;

  const pseudoMasteryFlags = [];
  if (guessRightCount > 0 && independentCorrect < guessRightCount * 2 + 2) {
    pseudoMasteryFlags.push(`有 ${guessRightCount} 次答对标记为「${CONFIDENCE_LABELS.guess}」，存在蒙对风险`);
  }
  if (rushedRightCount > 0 && independentCorrect < rushedRightCount * 2 + 2) {
    pseudoMasteryFlags.push(`有 ${rushedRightCount} 次作答用时不足 2.2 秒，疑似秒选碰运气`);
  }
  if (correctCount > 0 && hintCorrect >= Math.ceil(correctCount * 0.5) && independentCorrect < 2) {
    pseudoMasteryFlags.push(`正确作答中依赖提示较多（${hintCorrect}/${correctCount} 次），尚缺独立验证`);
  }
  if (transferGap) {
    pseudoMasteryFlags.push("概念理解题答对，但换场景的应用迁移或易错辨析题失手（典型伪掌握）");
  }
  if (overconfidentWrongCount > 0) {
    pseudoMasteryFlags.push(`出现 ${overconfidentWrongCount} 次「非常确定却答错」，存在隐蔽概念盲区`);
  }
  if (feynmanBest && feynmanBest.score < 65 && rawAccuracy >= 65) {
    pseudoMasteryFlags.push(`选择题表面正确率 ${rawAccuracy}%，但费曼自述仅 ${feynmanBest.score} 分，表述尚不透彻`);
  }

  // Base weighted mastery score (0-100)
  let baseScore = weightTotal ? (weightedSum / weightTotal) * 100 : 0;
  // Dimension breadth factor: single-dimension testing caps score below full mastery unless Feynman verified
  const dimBonus = Math.min(10, passedDims.length * 4);
  if (passedDims.length < 2 && (!feynmanBest || feynmanBest.score < 80)) {
    baseScore = Math.min(baseScore, 76);
  }
  if (transferGap) baseScore -= 18;
  if (overconfidentWrongCount > 0) baseScore -= Math.min(16, overconfidentWrongCount * 8);

  // Feynman verification integration
  if (feynmanBest) {
    baseScore = attemptCount ? baseScore * 0.72 + feynmanBest.score * 0.28 : feynmanBest.score;
  } else {
    baseScore += dimBonus * 0.5;
  }

  // Ebbinghaus retention calculation
  const stabilityDays = Math.min(18, 1.5 * Math.pow(1.9, Math.min(4, independentPassDays.size)));
  const elapsed = lastPassDay ? daysBetween(lastPassDay, todayStr) : 0;
  const retention = lastPassDay ? Math.round(Math.exp(-elapsed / stabilityDays) * 100) : attemptCount ? 35 : 0;
  const nextInterval = Math.max(1, Math.round(stabilityDays));
  const nextReviewDay = lastPassDay ? addDays(lastPassDay, nextInterval) : todayStr;

  const trueMasteryScore = Math.max(0, Math.min(100, Math.round(baseScore)));

  // Determine clear, honest mastery verdict
  let status = "探索中";
  let statusTone = "info";
  let recommendation = "继续完成多维度练习题，验证理解深度。";

  const hasDeepTransferEvidence =
    (dims["应用迁移"].correct > 0 || dims["易错辨析"].correct > 0 || (feynmanBest && feynmanBest.score >= 80));

  if (
    trueMasteryScore >= 82 &&
    (independentCorrect >= 2 || (independentCorrect >= 1 && feynmanBest && feynmanBest.score >= 82)) &&
    hasDeepTransferEvidence &&
    pseudoMasteryFlags.length === 0
  ) {
    status = "真实掌握";
    statusTone = "verified";
    recommendation = `已通过独立作答与多维迁移验证！建议 ${nextReviewDay} 做一次轻回顾保持长期记忆。`;
  } else if (pseudoMasteryFlags.length > 0 && attemptCount > 0) {
    status = "伪掌握预警";
    statusTone = "warn";
    recommendation = "表面正确率高于真实掌握度：建议回看 3D/图解，并立刻做一组「防伪变式复测」或费曼自述。";
  } else if (attemptCount >= 1 && (rawAccuracy < 60 || trueMasteryScore < 52)) {
    status = "薄弱待突破";
    statusTone = "danger";
    recommendation = "先用动态动画和 AI 助教把核心因果讲透，再从基础概念题重新巩固。";
  } else if (trueMasteryScore >= 55) {
    status = "初步掌握";
    statusTone = "good";
    recommendation = transferTried
      ? "基础较稳，再完成 1 次无提示变式题或费曼自述即可升级为「真实掌握」。"
      : "已完成基础理解，建议加练「应用迁移 / 易错辨析」题确认是否真会举一反三。";
  }

  return {
    kpId: kp.id,
    title: kp.title,
    subject: kp.subject,
    topic: kp.topic || "核心专题",
    stage: kp.stage,
    attemptCount,
    correctCount,
    independentCorrect,
    hintCorrect,
    guessRightCount,
    rushedRightCount,
    overconfidentWrongCount,
    rawAccuracy,
    trueMasteryScore,
    retention,
    nextReviewDay,
    lastAttemptDay,
    dimensions: dims,
    pseudoMasteryFlags,
    feynmanBest,
    status,
    statusTone,
    recommendation,
  };
}

export function buildStageAnalytics(p, stageKps = [], schoolLessons = [], todayStr = dateKey(Date.now(), p.zone)) {
  const st = studioState(p);
  const studioAttempts = st.attempts.filter((a) => a.stage === p.stage);

  // Merge built-in school history as synthetic attempts so analytics covers ALL learning activity in this stage!
  const schoolHist = p.school?.[p.stage]?.history || [];
  const lessonMap = new Map(schoolLessons.map((l) => [l.id, l]));
  const syntheticSchoolAttempts = schoolHist
    .map((h, i) => {
      const l = lessonMap.get(h.lesson);
      if (!l) return null;
      return {
        id: `school-h-${i}`,
        kpId: `lesson-kp-${l.id}`,
        kpTitle: l.title,
        stage: p.stage,
        subject: l.subject,
        dimension: h.q === 0 ? "概念理解" : "应用迁移",
        correct: Boolean(h.correct),
        confidence: h.correct ? "sure" : "unsure",
        durationMs: 8000,
        usedHint: false,
        cause: h.cause || null,
        day: h.day,
        ts: Date.parse(`${h.day}T12:00:00Z`) + i,
      };
    })
    .filter(Boolean);

  // Merge kindergarten records/mistakes if in garden stage
  const gardenSynthetic =
    p.stage === "garden"
      ? (p.records || [])
          .filter((r) => r.stage === "garden")
          .map((r, i) => ({
            id: `garden-r-${i}`,
            kpId: `garden-act-${r.title}`,
            kpTitle: r.title,
            stage: "garden",
            subject: "启蒙活动",
            dimension: r.kind === "quiz" ? "应用迁移" : "概念理解",
            correct: true,
            confidence: r.help === "独立完成" ? "sure" : "unsure",
            durationMs: 12000,
            usedHint: r.help !== "独立完成",
            cause: null,
            day: r.day,
            ts: Date.parse(`${r.day}T12:00:00Z`) + i,
          }))
      : [];

  const allAttempts = [...studioAttempts, ...syntheticSchoolAttempts];
  const allTrendAttempts = [...allAttempts, ...gardenSynthetic];

  // Combine decomposed KPs + built-in lessons that belong to this stage
  const kpList = [
    ...stageKps,
    ...schoolLessons
      .filter((l) => l.stage === p.stage)
      .map((l) => ({
        id: `lesson-kp-${l.id}`,
        title: l.title,
        subject: l.subject,
        topic: l.topic,
        stage: l.stage,
        isBuiltInLesson: true,
        lessonId: l.id,
      })),
  ];

  const kpReports = kpList.map((kp) =>
    analyzeKnowledgePoint(kp, allAttempts, st.feynman[kp.id] || [], todayStr),
  );

  const urgencyOrder = { 伪掌握预警: 0, 薄弱待突破: 1, 探索中: 2, 初步掌握: 3, 真实掌握: 4, 未开始: 5 };
  kpReports.sort(
    (a, b) => (urgencyOrder[a.status] ?? 9) - (urgencyOrder[b.status] ?? 9) || a.trueMasteryScore - b.trueMasteryScore,
  );

  const startedReports = kpReports.filter((r) => r.status !== "未开始");
  const verifiedCount = kpReports.filter((r) => r.status === "真实掌握").length;
  const pseudoCount = kpReports.filter((r) => r.status === "伪掌握预警").length;
  const weakCount = kpReports.filter((r) => r.status === "薄弱待突破").length;
  const dueReviewCount = startedReports.filter((r) => r.nextReviewDay <= todayStr).length;

  const totalAttempts = allTrendAttempts.length;
  const totalCorrect = allTrendAttempts.filter((a) => a.correct).length;
  const rawAccuracy = totalAttempts ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const trueMasteryAvg = startedReports.length
    ? Math.round(startedReports.reduce((s, r) => s + r.trueMasteryScore, 0) / startedReports.length)
    : 0;

  // Confidence Calibration Score: how well self-confidence matches actual outcome
  const calibratedList = studioAttempts.filter((a) => a.confidence);
  let calibrationScore = 100;
  if (calibratedList.length) {
    let calSum = 0;
    for (const a of calibratedList) {
      if (a.confidence === "sure") calSum += a.correct ? 1 : 0;
      else if (a.confidence === "unsure") calSum += 0.65;
      else calSum += a.correct ? 0.35 : 0.85;
    }
    calibrationScore = Math.round((calSum / calibratedList.length) * 100);
  } else if (!totalAttempts) {
    calibrationScore = 0;
  }

  // 5-axis radar dimensions
  const dimRate = (dimName) => {
    const items = allAttempts.filter((a) => a.dimension === dimName);
    if (!items.length) return 0;
    return Math.round((items.filter((a) => a.correct).length / items.length) * 100);
  };
  const independenceRate = allTrendAttempts.length
    ? Math.round((allTrendAttempts.filter((a) => !a.usedHint).length / allTrendAttempts.length) * 100)
    : 0;
  const radar = [
    { label: "概念理解", value: dimRate("概念理解") },
    { label: "应用迁移", value: dimRate("应用迁移") },
    { label: "易错辨析", value: dimRate("易错辨析") },
    { label: "独立作答", value: independenceRate },
    { label: "自信校准", value: calibrationScore },
  ];

  // 14-day daily trend
  const trend14 = [];
  for (let offset = 13; offset >= 0; offset--) {
    const day = addDays(todayStr, -offset);
    const dayItems = allTrendAttempts.filter((a) => a.day === day);
    const dayCorrect = dayItems.filter((a) => a.correct).length;
    trend14.push({
      day,
      short: day.slice(5),
      attempts: dayItems.length,
      correct: dayCorrect,
      accuracy: dayItems.length ? Math.round((dayCorrect / dayItems.length) * 100) : null,
    });
  }
  const activeDays14 = trend14.filter((d) => d.attempts > 0).length;

  // Error cause distribution
  const causeCounts = Object.keys(causeKinds).map((cause) => ({
    cause,
    tip: causeKinds[cause],
    count: allAttempts.filter((a) => !a.correct && a.cause === cause).length,
  }));
  causeCounts.sort((a, b) => b.count - a.count);

  // Per-subject breakdown
  const subjectNames = [...new Set(kpReports.map((r) => r.subject))];
  const bySubject = subjectNames.map((sub) => {
    const items = kpReports.filter((r) => r.subject === sub);
    const started = items.filter((r) => r.status !== "未开始");
    return {
      subject: sub,
      total: items.length,
      started: started.length,
      verified: items.filter((r) => r.status === "真实掌握").length,
      pseudo: items.filter((r) => r.status === "伪掌握预警").length,
      avgMastery: started.length
        ? Math.round(started.reduce((s, r) => s + r.trueMasteryScore, 0) / started.length)
        : 0,
    };
  });

  // Total effective duration in minutes
  const totalMs = Object.values(p.time || {}).reduce(
    (sum, buckets) => sum + Object.values(buckets || {}).reduce((a, b) => a + b, 0),
    0,
  );
  const studioMs = studioAttempts.reduce((s, a) => s + Math.min(300000, Number(a.durationMs) || 0), 0);
  const totalMinutes = Math.round((totalMs + studioMs) / 60000);

  return {
    today: todayStr,
    stage: p.stage,
    stageName: stages[p.stage]?.[0] || p.stage,
    totalKps: kpReports.length,
    startedKps: startedReports.length,
    verifiedCount,
    pseudoCount,
    weakCount,
    dueReviewCount,
    totalAttempts,
    rawAccuracy,
    trueMasteryAvg,
    calibrationScore,
    activeDays14,
    totalMinutes,
    radar,
    trend14,
    causeCounts,
    bySubject,
    kpReports,
  };
}

export function exportAnalyticsMarkdown(p, analytics) {
  const lines = [
    `# 小小发现园 · AI 学情与真实掌握度分析报告`,
    ``,
    `- **学习者**：${p.nick}`,
    `- **学段**：${analytics.stageName}`,
    `- **生成日期**：${analytics.today}`,
    ``,
    `## 一、核心掌握度指标`,
    `- 知识点总数：${analytics.totalKps}（已学习 ${analytics.startedKps}，真实掌握 ${analytics.verifiedCount}）`,
    `- 表面正确率：${analytics.rawAccuracy}% ｜ **真实掌握均分：${analytics.trueMasteryAvg} / 100**`,
    `- 伪掌握预警数：${analytics.pseudoCount} ｜ 薄弱待突破数：${analytics.weakCount} ｜ 待复习数：${analytics.dueReviewCount}`,
    `- 自信度校准指数：${analytics.calibrationScore}% ｜ 近 14 天活跃：${analytics.activeDays14} 天`,
    ``,
    `## 二、五维能力画像`,
    ...analytics.radar.map((r) => `- ${r.label}：${r.value}%`),
    ``,
    `## 三、知识点逐项真实掌握诊断`,
    ...analytics.kpReports
      .filter((r) => r.status !== "未开始")
      .map(
        (r) =>
          `### ${r.subject} · ${r.title}（${r.status}）\n- 表面正确率：${r.rawAccuracy}% ｜ 真实掌握分：${r.trueMasteryScore} ｜ 记忆留存率：${r.retention}%\n${r.pseudoMasteryFlags.length ? `- [复测提示] 伪掌握证据：${r.pseudoMasteryFlags.join("；")}\n` : ""}- 建议行动：${r.recommendation}`,
      ),
    ``,
    `## 四、高频错因分布`,
    ...analytics.causeCounts.filter((c) => c.count > 0).map((c) => `- **${c.cause}**（${c.count} 次）：${c.tip}`),
  ];
  return lines.join("\n");
}
