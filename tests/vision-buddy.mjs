import assert from "node:assert/strict";
import { messagesToGeminiPayload } from "../server-ai.mjs";
import { OFFLINE_PHOTO_DEMO, buildPhotoDemoForStage } from "../src/ai.js";
import { makeProfile } from "../src/model.js";
import { renderAnimationSvg, renderConceptDiagramSvg } from "../src/multimodal-core.js";
import {
   analyzeKnowledgePoint,
  CONFIDENCE_LABELS,
  kidFriendlyStatus,
  studioState,
} from "../src/mastery.js";
import {
  sproutBuddySvg,
  renderBuddyGuide,
  computeDailyAdventure,
  renderDailyAdventure,
  computeMedals,
  renderMedalsHub,
} from "../src/buddy.js";
import { isVoiceInputSupported, toggleVoiceDictation } from "../src/voice-input.js";

// 1. Server multimodal Gemini Vision payload conversion (inlineData + text parts)
const fakeBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
const visionPayload = messagesToGeminiPayload(
  [
    { role: "system", content: "你是小芽识图导师，只输出 JSON" },
    {
      role: "user",
      content: "请讲讲这张课本图里的彩虹",
      images: [
        { mimeType: "image/jpeg", data: `data:image/jpeg;base64,${fakeBase64}` },
      ],
    },
  ],
  { temperature: 0.35, maxTokens: 2800, jsonMode: true },
);

assert.equal(visionPayload.systemInstruction.parts[0].text, "你是小芽识图导师，只输出 JSON");
assert.equal(visionPayload.contents.length, 1);
assert.equal(visionPayload.contents[0].role, "user");
assert.equal(visionPayload.contents[0].parts.length, 2);
assert.deepEqual(visionPayload.contents[0].parts[0], {
  inlineData: {
    mimeType: "image/jpeg",
    data: fakeBase64,
  },
});
assert.deepEqual(visionPayload.contents[0].parts[1], {
  text: "请讲讲这张课本图里的彩虹",
});
assert.equal(visionPayload.generationConfig.responseMimeType, "application/json");

// Image-only user turn should not be dropped even if content is empty
const imageOnlyPayload = messagesToGeminiPayload([
  { role: "user", content: "", images: [{ mimeType: "image/png", data: fakeBase64 }] },
]);
assert.equal(imageOnlyPayload.contents[0].parts.length, 1);
assert.equal(imageOnlyPayload.contents[0].parts[0].inlineData.mimeType, "image/png");

// 2. OFFLINE_PHOTO_DEMO integrity across stages (SVG DataURL + animation + diagram + 3D + 3 quiz questions)
assert.match(OFFLINE_PHOTO_DEMO.imageDataUrl, /^data:image\/svg\+xml;utf8,/);
assert.ok(OFFLINE_PHOTO_DEMO.tutorReply.length >= 20);
assert.ok(OFFLINE_PHOTO_DEMO.followUp.length >= 10);

for (const st of ["garden", "primary", "junior", "senior"]) {
  const demo = buildPhotoDemoForStage(st);
  const kp = demo.knowledgePoint;
  assert.equal(kp.stage, st);
  assert.equal(kp.fromPhoto, true);
  assert.match(kp.sourceImage, /^data:image\/svg\+xml;utf8,/);
  assert.ok(kp.tutorReply.length >= 20);
  assert.ok(kp.animation.steps.length >= 3, `animation steps < 3 for ${st}`);
  assert.ok(kp.diagram.nodes.length >= 4, `diagram nodes < 4 for ${st}`);
  assert.ok(kp.scene3d.objects.length >= 5, `scene3d objects < 5 for ${st}`);
  assert.equal(kp.questions.length, 3, `expected 3 fun quiz questions for ${st}`);
  // Regression check: every cloned question must align its kpId with the stage-cloned kp.id!
  for (const q of kp.questions) {
    assert.equal(q.kpId, kp.id, `question kpId mismatch for stage ${st}: ${q.kpId} !== ${kp.id}`);
  }

  for (let i = 0; i < kp.animation.steps.length; i++) {
    const animSvg = renderAnimationSvg(kp, i);
    assert.match(animSvg, /<svg/);
    assert.ok(!/undefined|NaN/.test(animSvg));
    if (i === 1) {
      assert.match(animSvg, /紫光大/, "animation metric should not truncate '红光偏折小 · 紫光大'");
    }
  }
  const diagSvg = renderConceptDiagramSvg(kp, kp.diagram.nodes[0].id);
  assert.match(diagSvg, /<svg/);
  assert.ok(!/undefined|NaN/.test(diagSvg));
}

// Regression check: guessed answers + high Feynman explanation still flags 伪掌握预警 for parent dashboard
{
  const kpTest = buildPhotoDemoForStage("primary").knowledgePoint;
  const repGuessWithFeynman = analyzeKnowledgePoint(
    kpTest,
    [
      { kpId: kpTest.id, dimension: "概念理解", correct: true, confidence: "guess", durationMs: 4000, usedHint: false, day: "2026-12-25", ts: 1 },
      { kpId: kpTest.id, dimension: "应用迁移", correct: true, confidence: "guess", durationMs: 4200, usedHint: false, day: "2026-12-25", ts: 2 },
    ],
    [{ score: 92, verdict: "真懂了", day: "2026-12-25" }],
    "2026-12-25",
  );
  assert.equal(repGuessWithFeynman.attemptCount, 2);
  assert.equal(repGuessWithFeynman.rawAccuracy, 100);
  assert.equal(repGuessWithFeynman.status, "伪掌握预警");
}

// 3. Sprout Buddy SVG, Gentle Guide, Daily 3-Step Adventure & 8 Growth Medals
for (const mood of ["happy", "curious", "proud"]) {
  const svg = sproutBuddySvg(mood);
  assert.match(svg, /<svg/);
  assert.ok(!/undefined|NaN/.test(svg));
}

const p = makeProfile("小芽伙伴", "rabbit", "primary", "");
p.onboarded = false;
p.guideStep = 0;

const guideHtml = renderBuddyGuide(p);
assert.match(guideHtml, /buddyspeak/);
assert.match(guideHtml, /buddynext/);
assert.match(guideHtml, /buddydismiss/);
assert.ok(!/undefined|NaN/.test(guideHtml));

p.onboarded = true;
assert.equal(renderBuddyGuide(p), "");

// Initial medals: 0 unlocked for a brand-new profile
const medals0 = computeMedals(p);
assert.equal(medals0.length, 8);
assert.deepEqual(
  medals0.map((m) => m.title),
  [
    "初识小芽",
    "好奇拍照家",
    "3D 探索家",
    "小小讲师",
    "真懂小达人",
    "坚持小脚印",
    "闯关小勇士",
    "故事收藏家",
  ],
);
assert.equal(medals0.filter((m) => m.unlocked).length, 0);

// Initial daily adventure: 0/3 steps lit, no undefined/NaN
const adv0 = computeDailyAdventure(p);
assert.equal(adv0.doneCount, 0);
const advHtml0 = renderDailyAdventure(p);
assert.match(advHtml0, /今日 3 步小冒险/);
assert.ok(!/undefined|NaN/.test(advHtml0));

// Simulate rich kid learning journey -> unlock all 8 medals & light up 3/3 daily adventure steps!
const today = adv0.today;
const demoKp = buildPhotoDemoForStage("primary").knowledgePoint;
studioState(p).points.push(demoKp);
p.photoCount = 1;
p.viewed3dCount = 2;
studioState(p).feynman[demoKp.id] = [{ score: 92, verdict: "真懂了", day: today }];
studioState(p).attempts.push(
  { kpId: demoKp.id, stage: "primary", dimension: "概念理解", correct: true, confidence: "sure", durationMs: 6000, day: "2026-12-20", ts: 1 },
  { kpId: demoKp.id, stage: "primary", dimension: "应用迁移", correct: true, confidence: "sure", durationMs: 6200, day: "2026-12-22", ts: 2 },
  { kpId: demoKp.id, stage: "primary", dimension: "易错辨析", correct: true, confidence: "sure", durationMs: 6500, day: today, ts: 3 },
);
p.records.push(
  { day: "2026-12-20", title: "数学 · 分数条", kind: "lesson", stage: "primary", help: "独立完成", answers: [] },
  { day: "2026-12-22", title: "科学 · 影子的方向", kind: "lesson", stage: "primary", help: "独立完成", answers: [] },
  { day: today, title: "章节闯关 · 综合", kind: "challenge", stage: "primary", help: "独立完成", answers: [] },
  { day: today, title: "AI 自测 · 雨后彩虹", kind: "quiz", stage: "primary", help: "独立完成", answers: [] },
);

const advFull = computeDailyAdventure(p);
assert.equal(advFull.doneCount, 3, "all 3 daily adventure steps should light up");
const advHtmlFull = renderDailyAdventure(p);
assert.match(advHtmlFull, /已点亮 3 \/ 3/);
assert.ok(!/undefined|NaN/.test(advHtmlFull));

const medalsFull = computeMedals(p);
assert.equal(
  medalsFull.filter((m) => m.unlocked).length,
  8,
  `expected all 8 medals unlocked, got: ${medalsFull.map((m) => `${m.title}:${m.unlocked}`).join(", ")}`,
);

const medalsHubHtml = renderMedalsHub(p, "<div class=\"sticker-stub\">贴纸草坪</div>");
assert.match(medalsHubHtml, /8 \/ 8/);
assert.match(medalsHubHtml, /贴纸草坪/);
assert.ok(!/undefined|NaN/.test(medalsHubHtml));

// 4. Kid-friendly terminology & graceful fallback for voice input in Node
assert.equal(CONFIDENCE_LABELS.sure, "我超有把握");
assert.equal(CONFIDENCE_LABELS.unsure, "我想试一试");
assert.equal(CONFIDENCE_LABELS.guess, "猜一猜看");
assert.equal(kidFriendlyStatus({ status: "伪掌握预警" }).stars, 2);
assert.ok(!kidFriendlyStatus({ status: "伪掌握预警" }).badge.includes("伪掌握"));

assert.equal(isVoiceInputSupported(), false);
let voiceErr = "";
const started = toggleVoiceDictation({
  onError: (msg) => {
    voiceErr = msg;
  },
});
assert.equal(started, false);
assert.match(voiceErr, /暂不支持语音听写/);

console.log("PASS vision-buddy: Gemini inlineData multimodal adapter, OFFLINE_PHOTO_DEMO, Sprout Buddy guide/adventure/8 medals & voice fallback");
