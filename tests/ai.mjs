import assert from "node:assert/strict";
import {
  extractJson,
  validateGardenUnit,
  validateSchoolLesson,
  validateWeeklyDiagnosis,
} from "../src/ai.js";
import { activities, makeProfile, createSession } from "../src/model.js";
import { diagram, lessonRead } from "../src/lessons.js";
import { incomplete } from "../src/guidance.js";

// 1. Robust JSON extraction from raw / fenced / prose-wrapped DeepSeek responses.
assert.deepEqual(extractJson('{"ok":true}'), { ok: true });
assert.deepEqual(extractJson('好的，结果如下：\n```json\n{"a": 1, "b": "测试"}\n```'), {
  a: 1,
  b: "测试",
});
assert.deepEqual(extractJson('说明文字 {"x": [1, 2]} 结束。'), { x: [1, 2] });
assert.throws(() => extractJson("没有花括号的纯文本"));

// 2. Kindergarten AI unit validation + activity/session/validation loop.
const gardenAi = validateGardenUnit(
  {
    goal: "认识红绿灯通行规则",
    storySummary: "红灯停，绿灯行，过马路先左右看。",
    homeNote: "出门散步时请孩子指一指红绿灯，说一说现在该停还是该走。",
    games: [
      {
        type: "ai-pick",
        title: "看灯过马路",
        goal: "红灯停绿灯行",
        instruction: "红灯亮了，我们应该怎么做？",
        tip: "想一想，红灯亮的时候要站在哪里等？",
        items: ["站在安全线后停一停", "快步跑过马路", "在马路中间玩球"],
        answerIndex: 0,
      },
      {
        type: "ai-order",
        title: "安全过马路步骤",
        goal: "过马路顺序",
        instruction: "从第一步开始，依次点出过马路的正确顺序。",
        tip: "先看灯，再左右看，最后拉着大人走。",
        items: ["等绿灯亮起", "先向左看再向右看", "拉好大人的手走斑马线"],
      },
    ],
    questions: [
      {
        stem: "过马路遇到红灯应该怎么做？",
        options: ["停下来等一等", "直接冲过去", "闭上眼睛走"],
        answerIndex: 0,
        tip: "红灯停，绿灯行。",
      },
    ],
  },
  "认识红绿灯",
);

assert.equal(gardenAi.games.length, 2);
assert.equal(gardenAi.questions.length, 1);

const profile = makeProfile("小芽", "rabbit", "garden", "hash");
profile.books.push({
  id: "garden-txt-1",
  title: "生活安全",
  stage: "garden",
  textOnly: true,
  units: [
    {
      id: "1",
      page: 1,
      title: "认识红绿灯 · 第 1 页",
      text: "红灯停绿灯行",
      ready: true,
      games: [],
      ai: gardenAi,
    },
  ],
});

const aiTasks = activities(profile).filter((t) => t.book === "garden-txt-1");
assert.equal(aiTasks.length, 2);
assert.equal(aiTasks[0].type, "ai-pick");
assert.equal(aiTasks[1].type, "ai-order");
assert.equal(aiTasks[0].aiQuestion.answerIndex, 0);

const sPick = Object.assign(createSession("game", aiTasks[0].id, "中班"), { task: aiTasks[0] });
assert.equal(incomplete(sPick), true);
sPick.selection = [0];
assert.equal(incomplete(sPick), false);
assert.equal(sPick.selection[0] === sPick.task.aiGame.answerIndex, true);

const sOrder = Object.assign(createSession("game", aiTasks[1].id, "中班"), { task: aiTasks[1] });
sOrder.selection = [0, 1];
assert.equal(incomplete(sOrder), true);
sOrder.selection = [0, 1, 2];
assert.equal(incomplete(sOrder), false);

// 3. School AI lesson validation + SVG diagram & cause alignment.
const schoolAi = validateSchoolLesson(
  {
    subject: "物理",
    topic: "光学",
    title: "光的折射现象",
    goal: "理解光从空气斜射入水中的偏折规律",
    intro: "拖动滑块观察光线进入水面时的变化。",
    control: "观察阶段",
    steps: [
      { label: "空气入射", visual: "空气 → 水面（斜射）", detail: "光线以一定入射角到达水面。" },
      { label: "发生偏折", visual: "折射角 < 入射角", detail: "进入水中后光线向法线偏折。" },
      { label: "视觉变浅", visual: "看到的鱼比实际更浅", detail: "逆着折射光线看去，像在更上方。" },
    ],
    questions: [
      {
        stem: "光从空气斜射入水中时，折射角与入射角的关系是？",
        options: ["折射角小于入射角", "折射角等于入射角", "折射角大于入射角"],
        correctIndex: 0,
        explanation: "光从空气斜射入水等光密介质时向法线偏折，折射角小于入射角。",
        causes: [null, "概念混淆", "未知原因标签"],
      },
      {
        stem: "站在岸边看清澈池水里的鹅卵石，看到的位置比实际位置？",
        options: ["更深", "更浅", "一样深"],
        correctIndex: 1,
        explanation: "由于光的折射，岸上看水下物体会觉得变浅。",
        causes: ["概念混淆", null, "审题不清"],
      },
    ],
  },
  "junior",
  "光的折射",
  "u1",
);

assert.equal(schoolAi.ai, true);
assert.equal(schoolAi.stage, "junior");
assert.equal(schoolAi.subject, "物理");
assert.deepEqual(schoolAi.range, [0, 2, 0]);
assert.equal(schoolAi.questions[0][4][0], null);
assert.equal(schoolAi.questions[0][4][2], "概念混淆"); // Fallback for unknown cause
const svg = diagram(schoolAi, 1);
assert.match(svg, /<svg/);
assert.match(svg, /折射角 &lt; 入射角/);
assert.match(lessonRead(schoolAi, 1), /向法线偏折/);

// 4. Weekly AI diagnosis normalization.
const diag = validateWeeklyDiagnosis({
  headline: "本周每天坚持探索，动手很专注！",
  strengths: ["独立完成了 3 项配对活动"],
  focusAreas: [],
  nextWeekPlan: ["每天 10 分钟轻松复习"],
  parentActivity: "晚饭前一起摆餐具，顺便聊一聊一一对应。",
});
assert.equal(diag.strengths.length, 1);
assert.equal(diag.focusAreas.length, 1); // Non-empty fallback
assert.match(diag.parentActivity, /摆餐具/);

console.log("PASS ai: JSON extraction, garden/school AI schema validation, SVG diagram & weekly diagnosis");
