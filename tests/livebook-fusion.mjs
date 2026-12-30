import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { esc } from "../src/model.js";
import { lessons } from "../src/lessons.js";
import {
  LESSON_INQUIRY_SPECS,
  getInquirySpec,
  pickInquiryPredict,
  markInquiryExplored,
  flipInquiryConclusion,
  resetInquiry,
  renderInquiryPanel,
} from "../src/live-panel.js";
import {
  READING_LESSONS,
  flattenSentences,
  findWordCard,
  findWordForEntity,
  renderReadingStagePage,
} from "../src/reading-stage.js";
import { validateReadingLesson, buildPhotoDemoForStage } from "../src/ai.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// 1. Workspace Skills derived from livebook methodology exist with valid YAML frontmatter
for (const skillName of ["livebook-reading-stage", "livebook-inquiry-lesson"]) {
  const skillPath = path.join(root, ".agents", "skills", skillName, "SKILL.md");
  assert.equal(existsSync(skillPath), true, `Missing workspace skill: ${skillPath}`);
  const text = readFileSync(skillPath, "utf8");
  assert.match(text, /^---\r?\nname:\s*.+\r?\ndescription:\s*.+\r?\n---/, `Invalid YAML frontmatter in ${skillName}`);
}

// 2. Inquiry specs cover all 18 built-in lessons + dynamic AI KnowledgePoints
assert.equal(Object.keys(LESSON_INQUIRY_SPECS).length, 18);
for (const l of lessons) {
  const spec = getInquirySpec(l);
  assert.ok(spec, `Missing inquiry spec for lesson ${l.id}`);
  assert.ok(spec.question.length >= 10);
  assert.ok(spec.options.length >= 2);
  assert.ok(spec.quote.length >= 10);
  assert.ok(spec.stamp.length >= 2);
}

const demoKp = buildPhotoDemoForStage("primary").knowledgePoint;
const kpSpec = getInquirySpec(demoKp);
assert.ok(kpSpec.question.includes(demoKp.title));

// 3. 3-Step Inquiry flow: predict -> cannot flip before explore -> explore -> flip & stamp -> reset
const profile = { nick: "小芽", stage: "primary", zone: "Asia/Shanghai" };
pickInquiryPredict(profile, "fraction", 1);
const earlyFlip = flipInquiryConclusion(profile, "fraction", "给野餐面包分一分");
assert.equal(earlyFlip.flipped, false, "Should not flip conclusion before hands-on exploration");

markInquiryExplored(profile, "fraction");
const unlockedFlip = flipInquiryConclusion(profile, "fraction", "给野餐面包分一分");
assert.equal(unlockedFlip.flipped, true);
assert.equal(unlockedFlip.newlyStamped, true);
assert.ok(profile.liveStamps.fraction, "Stamp should persist on profile");

const panelHtml = renderInquiryPanel(profile, lessons[0]);
assert.ok(panelHtml.includes("活页探究三步法"));
assert.ok(panelHtml.includes("亲手分清"));
assert.equal(panelHtml.includes("undefined"), false);
assert.equal(panelHtml.includes("NaN"), false);

resetInquiry(profile, "fraction");
assert.equal(profile._inquiry.fraction.step, 0);
assert.equal(profile._inquiry.fraction.flipped, false);

// 4. Built-in Reading Stage lessons (3 stages) + bidirectional word <-> entity lookup
assert.equal(READING_LESSONS.length, 3);
for (const rl of READING_LESSONS) {
  assert.ok(rl.entities.length >= 4, `${rl.id} should have >=4 interactive entities`);
  const sents = flattenSentences(rl);
  assert.ok(sents.length >= 2, `${rl.id} should have >=2 sentences`);
  assert.ok(rl.anatomy.length >= 2, `${rl.id} should have >=2 sentence anatomy breakdowns`);
  assert.ok(rl.exercises.length >= 2, `${rl.id} should have >=2 post-reading exercises`);

  // Click word -> card & linked entity
  const firstWord = sents[0].words[0];
  const cardRes = findWordCard(rl, 0, firstWord.w);
  assert.ok(cardRes, `findWordCard failed for ${firstWord.w}`);
  assert.ok(cardRes.word.mean && cardRes.word.pos && cardRes.word.role);

  // Click stage entity -> find corresponding word in passage
  const entRes = findWordForEntity(rl, rl.entities[0].id, 0);
  assert.ok(entRes, `findWordForEntity failed for ${rl.entities[0].id}`);

  const pageHtml = renderReadingStagePage(profile, {
    lessonId: rl.id,
    selectedWord: cardRes,
    anatomySplit: 80,
    showZh: true,
  });
  assert.ok(pageHtml.includes(esc(rl.title)));
  assert.ok(pageHtml.includes("rs-word-card"));
  assert.ok(pageHtml.includes("长难句拆开"));
  assert.equal(pageHtml.includes("undefined"), false);
  assert.equal(pageHtml.includes("NaN"), false);
}

// 5. AI Reading Stage schema validator
const validated = validateReadingLesson(
  {
    title: "The Bird in the Garden",
    zhTitle: "花园里的小鸟",
    topic: "自然故事",
    mood: "mist",
    entities: [
      { id: "bird", name: "小鸟", word: "bird", kind: "person", x: 40, y: 40 },
      { id: "tree", name: "绿树", word: "tree", kind: "flower", x: 70, y: 65 },
    ],
    paragraphs: [
      {
        zh: "小鸟在绿树上歌唱。",
        mainIdea: "小鸟歌唱",
        sentences: [
          {
            text: "A small bird sings on the green tree.",
            zh: "一只小鸟在绿树上唱歌。",
            focusEntities: ["bird", "tree"],
            words: [
              { w: "sings", pos: "v.", ipa: "/sɪŋz/", mean: "唱歌", role: "谓语", ent: "bird", replay: true },
            ],
          },
        ],
      },
    ],
    anatomy: [
      {
        sentence: "A small bird sings on the green tree.",
        zh: "一只小鸟在绿树上唱歌。",
        grammar: "主谓 + 地点状语",
        parts: [
          { kind: "trunk", text: "A small bird sings", role: "主干", question: "谁在做什么？", zh: "一只小鸟唱歌", ent: "bird" },
          { kind: "mod", text: "on the green tree.", role: "地点状语", question: "在哪里？", zh: "在绿树上", ent: "tree" },
        ],
      },
    ],
    exercises: [{ type: "tf", statement: "The bird sings on the tree.", answer: true }],
  },
  "primary",
);
assert.ok(validated);
assert.equal(validated.ai, true);
assert.equal(validated.entities.length, 2);
assert.equal(validated.paragraphs[0].sentences[0].words[0].replay, true);

console.log("PASS livebook-fusion: 2 workspace skills, 18 inquiry specs + flap/stamp flow, 3 reading stages + bidirectional lookup & AI schema");
