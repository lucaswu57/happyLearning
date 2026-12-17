import assert from "node:assert/strict";
import { stages, makeProfile } from "../src/model.js";
import { pictures } from "../src/art.js";
import { lessons } from "../src/lessons.js";
import { SAMPLE_MULTIMODAL_PACKS, validateKnowledgePoint, validateKnowledgeQuestion } from "../src/ai.js";
import { normalizeScene3D, defaultScene3D } from "../src/visual3d.js";
import {
  renderAnimationSvg,
  renderConceptDiagramSvg,
  lessonToKnowledgePoint,
} from "../src/multimodal-core.js";
import {
  analyzeKnowledgePoint,
  buildStageAnalytics,
  exportAnalyticsMarkdown,
  studioState,
} from "../src/mastery.js";

// 1. All 4 stages (Kindergarten -> Primary -> Junior -> Senior) complete
for (const st of ["garden", "primary", "junior", "senior"]) {
  assert.ok(stages[st], `missing stage ${st}`);
  assert.ok(pictures[st]?.includes("<svg"), `missing entry art for ${st}`);
  assert.ok(SAMPLE_MULTIMODAL_PACKS[st]?.knowledgePoints?.length >= 1, `missing sample pack for ${st}`);
}

// 2. 3D Scene normalization & domain archetypes
for (const hint of [
  "光的折射",
  "水分子三态",
  "平抛运动",
  "正弦波",
  "有丝分裂",
  "杠杆平衡",
  "勾股定理几何",
  "红绿灯安全",
  "未知主题",
]) {
  const sc = defaultScene3D(hint, "junior");
  assert.ok(sc.objects.length >= 4, `scene3d too sparse for ${hint}`);
  assert.ok(sc.title && sc.caption);
}
const custom3d = normalizeScene3D({
  title: "自定义棱镜",
  objects: [
    { type: "pyramid", pos: [0, 0, 0], radius: 0.7, height: 1.2, color: "#5f9c88", label: "三棱镜" },
    { type: "arrow", from: [-1.5, 0, 0], to: [0, 0, 0], color: "#e58250", label: "入射光" },
    { type: "invalid-type", pos: [1, 0, 0] },
  ],
});
assert.equal(custom3d.objects.length, 3);
assert.equal(custom3d.objects[2].type, "box"); // sanitized fallback

// 3. Multimodal SVG rendering across all 4 sample packs & all 18 built-in lessons
for (const pack of Object.values(SAMPLE_MULTIMODAL_PACKS)) {
  for (const kp of pack.knowledgePoints) {
    for (let i = 0; i < kp.animation.steps.length; i++) {
      const animSvg = renderAnimationSvg(kp, i);
      assert.match(animSvg, /<svg/);
      assert.ok(!/undefined|NaN/.test(animSvg), `bad anim svg for ${kp.id}@${i}`);
    }
    const diagSvg = renderConceptDiagramSvg(kp, kp.diagram.nodes[0]?.id);
    assert.match(diagSvg, /<svg/);
    assert.ok(!/undefined|NaN/.test(diagSvg), `bad diagram svg for ${kp.id}`);
  }
}

for (const l of lessons) {
  const kp = lessonToKnowledgePoint(l);
  assert.equal(kp.stage, l.stage);
  assert.ok(kp.scene3d.objects.length >= 4);
  assert.match(renderAnimationSvg(kp, 0), /<svg/);
  assert.match(renderConceptDiagramSvg(kp), /<svg/);
}

// 4. Knowledge point & question schema validation
const kpDemo = validateKnowledgePoint(
  {
    title: "牛顿第二定律",
    subject: "物理",
    topic: "动力学",
    summary: "加速度与合外力成正比，与质量成反比。",
    questions: [
      {
        dimension: "应用迁移",
        stem: "合外力加倍、质量不变时加速度如何变化？",
        options: ["不变", "加倍", "减半"],
        correctIndex: 1,
        causes: ["概念混淆", null, "方法不当"],
      },
    ],
  },
  "senior",
);
assert.equal(kpDemo.questions.length, 1);
assert.equal(kpDemo.questions[0].dimension, "应用迁移");
assert.equal(validateKnowledgeQuestion({ stem: "", options: ["A"] }), null);

// 5. True Mastery Verification Engine: distinguish real mastery vs pseudo-mastery!
const kp = SAMPLE_MULTIMODAL_PACKS.junior.knowledgePoints[0];
const today = "2026-12-17";

// 5a. Not started
const r0 = analyzeKnowledgePoint(kp, [], [], today);
assert.equal(r0.status, "未开始");

// 5b. Pseudo-mastery: 100% raw accuracy, but guessed & rushed (< 2.2s)
const rGuess = analyzeKnowledgePoint(
  kp,
  [
    { kpId: kp.id, dimension: "概念理解", correct: true, confidence: "guess", durationMs: 1200, usedHint: false, day: today, ts: 1 },
    { kpId: kp.id, dimension: "应用迁移", correct: true, confidence: "guess", durationMs: 1500, usedHint: false, day: today, ts: 2 },
  ],
  [],
  today,
);
assert.equal(rGuess.rawAccuracy, 100);
assert.equal(rGuess.status, "伪掌握预警");
assert.ok(rGuess.pseudoMasteryFlags.length >= 2);
assert.ok(rGuess.trueMasteryScore < 60, `guessed score should be penalized, got ${rGuess.trueMasteryScore}`);

// 5c. Pseudo-mastery: concept right, transfer wrong (transfer gap)
const rGap = analyzeKnowledgePoint(
  kp,
  [
    { kpId: kp.id, dimension: "概念理解", correct: true, confidence: "sure", durationMs: 6000, usedHint: false, day: today, ts: 1 },
    { kpId: kp.id, dimension: "概念理解", correct: true, confidence: "sure", durationMs: 6500, usedHint: false, day: today, ts: 2 },
    { kpId: kp.id, dimension: "应用迁移", correct: false, confidence: "sure", durationMs: 7000, usedHint: false, cause: "概念混淆", day: today, ts: 3 },
  ],
  [],
  today,
);
assert.equal(rGap.status, "伪掌握预警");
assert.ok(rGap.pseudoMasteryFlags.some((f) => f.includes("迁移")));

// 5d. Weak / struggling
const rWeak = analyzeKnowledgePoint(
  kp,
  [
    { kpId: kp.id, dimension: "概念理解", correct: false, confidence: "unsure", durationMs: 8000, usedHint: false, cause: "概念混淆", day: today, ts: 1 },
    { kpId: kp.id, dimension: "应用迁移", correct: false, confidence: "unsure", durationMs: 9000, usedHint: false, cause: "方法不当", day: today, ts: 2 },
  ],
  [],
  today,
);
assert.equal(rWeak.status, "薄弱待突破");

// 5e. Verified True Mastery: independent, multi-dimension (concept + transfer + trap), calibrated confidence + Feynman
const rTrue = analyzeKnowledgePoint(
  kp,
  [
    { kpId: kp.id, dimension: "概念理解", correct: true, confidence: "sure", durationMs: 7500, usedHint: false, day: "2026-12-16", ts: 1 },
    { kpId: kp.id, dimension: "应用迁移", correct: true, confidence: "sure", durationMs: 9200, usedHint: false, day: today, ts: 2 },
    { kpId: kp.id, dimension: "易错辨析", correct: true, confidence: "sure", durationMs: 8400, usedHint: false, day: today, ts: 3 },
  ],
  [{ score: 88, verdict: "真懂了", day: today }],
  today,
);
assert.equal(rTrue.status, "真实掌握");
assert.ok(rTrue.trueMasteryScore >= 85);
assert.equal(rTrue.pseudoMasteryFlags.length, 0);
assert.equal(rTrue.retention, 100);

// 6. Stage Analytics & Markdown Report export
const profile = makeProfile("小思", "cat", "junior", "hash");
studioState(profile).points.push(structuredClone(kp));
studioState(profile).attempts.push(
  { id: "a1", kpId: kp.id, stage: "junior", subject: "物理", dimension: "概念理解", correct: true, confidence: "sure", durationMs: 7000, usedHint: false, cause: null, day: today, ts: 1 },
  { id: "a2", kpId: kp.id, stage: "junior", subject: "物理", dimension: "应用迁移", correct: false, confidence: "sure", durationMs: 6500, usedHint: false, cause: "审题不清", day: today, ts: 2 },
);
const analytics = buildStageAnalytics(
  profile,
  studioState(profile).points,
  lessons.filter((l) => l.stage === "junior"),
  today,
);
assert.equal(analytics.radar.length, 5);
assert.equal(analytics.trend14.length, 14);
assert.equal(analytics.pseudoCount, 1);
assert.equal(analytics.causeCounts[0].cause, "审题不清");
assert.equal(analytics.causeCounts[0].count, 1);

const md = exportAnalyticsMarkdown(profile, analytics);
assert.match(md, /AI 学情与真实掌握度分析报告/);
assert.match(md, /伪掌握预警/);
assert.match(md, /审题不清/);

console.log("PASS multimodal-mastery: 4 stages, 3D scenes, SVG animations/diagrams, true-mastery anti-guess engine & analytics");
