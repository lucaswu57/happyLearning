import { randomId } from './crypto.js';

export const stages = {
  garden: ["幼儿园", "启蒙花园", "在故事和游戏里，发现小小的知识。", "sprout"],
  primary: ["小学", "探索手册", "背上小书包，踏上知识探索之旅。", "backpack"],
  junior: ["初中", "学习工作台", "整理线索，建立自己的知识地图。", "telescope"],
  senior: ["高中", "深度研习台", "多模态建模与本质推演，构建系统思维。", "sparkles"],
};
export const modes = { match: "送一送", find: "找一找", order: "排一排", puzzle: "拼一拼", pattern: "接着铺", chime: "听声小站", "ai-pick": "AI 找一找", "ai-order": "AI 排一排" };
export const names = {
  match: "野餐摆桌",
  find: "圆形在哪里",
  order: "种子的旅行",
  puzzle: "合上小月饼", pattern: "花叶小路", chime: "铃声响几下",
  "ai-pick": "AI 探索选一选",
  "ai-order": "AI 步骤排一排",
};
export const goals = { match: "一一对应", find: "辨认圆形", order: "生长顺序", puzzle: "图形拼合", pattern: "重复规律", chime: "听辨次数", "ai-pick": "教材理解", "ai-order": "事件顺序" };
export const homeNotes = {
  match: "准备吃饭时，请孩子给每只碗配一把勺子，再看看有没有空位。",
  find: "在家找两件圆形物品，用手指沿着它们的边缘走一圈。",
  order: "一起画出种子、小芽和花，打乱三张画，请孩子排一排。",
  puzzle: "把一个纸圆对折，由大人沿折痕剪开。转一转两块纸，看能拼出几种方向的圆。",
  pattern: "用手边两种积木交替铺一条路，轮流接上下一块。",
  chime: "一人轻轻拍手，另一人闭眼听，再用手指表示听到了几下。轮流试试。",
  "ai-pick": "结合刚刚的故事内容，请孩子在生活中找一个相似的例子讲给你听。",
  "ai-order": "用三张小纸片画出今天的三步顺序，打乱后再请孩子排一排。",
};
export const instructions = {
  match: "给每个杯子放一根吸管。",
  find: "找一找，哪一个是圆形？",
  order: "从最早开始，依次点出植物长大的样子。",
  puzzle: "转动两块半圆月饼，把盘子里的圆拼满。", pattern: "看看花和叶子怎么排，接着铺两块。", chime: "听小铃响完，再选听到了几下。",
  "ai-pick": "听一听题目，挑出最合适的一张卡片。",
  "ai-order": "想一想先后顺序，依次点出三张卡片。",
};
export const tips = {
  match: "看看，还有哪只杯子是空的？每杯只放一根。",
  find: "用手指绕一圈，圆形没有尖尖的角。",
  order: "种子先发芽，最后才会开花。",
  puzzle: "让两条直边贴在一起，两块月饼不要叠起来。", pattern: "一朵花，一片叶，再来一朵花、一片叶。", chime: "每听到一声就伸出一根手指，再数一数。",
  "ai-pick": "再听一遍题目里的提示词，慢慢挑一挑。",
  "ai-order": "先想一想最开始发生什么，最后又是什么。",
};
export const symbols = { match: "cup-soda", find: "shapes", order: "sprout", puzzle: "circle", pattern: "flower", chime: "volume-2", "ai-pick": "sparkles", "ai-order": "list-ordered" };
const extraStations = [
  ["bridge", "搭一搭", "河边的小桥", "空间关系", "把桥搭在河上，再把树种在桥旁的岸上。", "桥在蓝色河面，树在紧挨着桥的草地。", "map", "用一条布当河，两侧放纸当岸，换个位置再搭一次桥。"],
  ["float", "小小实验桌", "水盆里的发现", "观察沉浮", "先猜哪一样会浮起来，再放进水盆看一看。", "看看水面的蓝线，什么留在了线上？", "glass-water", "回想刚才的水盆，说一说软木塞停在哪里、小石子停在哪里。"],
  ["theatre", "故事小剧场", "我的花园故事", "故事表达", "选一个角色，挑两张场景图，讲讲你的花园故事。", "可以从“有一天，我来到……”开始。", "users", "和家人交换角色，把刚才的两幅图讲成另一个故事。"],
];
for(const [k,mode,name,goal,line,tip,symbol,note] of extraStations) {
  modes[k]=mode; names[k]=name; goals[k]=goal; instructions[k]=line; tips[k]=tip; symbols[k]=symbol; homeNotes[k]=note;
}
// Listening, experiments and storytelling require an activity, not a written score.
export const hasWrittenQuestion = type => !["chime","float","theatre"].includes(type);
export const builtIn = {
  id: "garden-reader",
  title: "花园里的发现",
  sample: true,
  units: [
    {
      id: "picnic",
      title: "第一章 · 野餐日",
      page: 1,
      text: "小兔带来了三个杯子。给每个杯子放一根吸管，每个朋友就能喝到水。找一找桌上的圆形盘子。",
      games: ["match", "find"],
      ready: true,
    },
    {
      id: "seeds",
      title: "第二章 · 小种子",
      page: 2,
      text: "先种下一颗种子，再看它发芽，最后看它开花。",
      games: ["order"],
      ready: true,
    },
    { id: "workshop", title: "第三章 · 花园游园会", page: 3, ready: true,
      text: "把两块半圆拼成一个圆。按一朵花、一片叶的规律重复排列。听小铃响了几下，伸出相同数量的手指。",
      games: ["puzzle", "pattern", "chime"] },
    { id: "riverside", title: "第四章 · 河边的朋友", page: 4, ready: true,
      text: "把桥搭在河上，把树种在桥旁。看水盆里的软木塞浮在水面，小石子沉到盆底。选小兔或小鸟，用花园、小桥和小屋的图讲故事。",
      games: ["bridge", "float", "theatre"] },
  ],
};
export const key = "little-discovery-garden.v1";
export const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function makeProfile(nick, avatar, stage, pin) {
  return {
    id: randomId(),
    nick,
    avatar,
    stage,
    pin,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    settings: { sound: true, motion: true, level: "中班" },
    books: [],
    ledger: {},
    sessions: {},
    records: [],
    mistakes: {},
    time: {},
    stickers: {},
    demo: false,
    assigned: null,
    last: null,
  };
}
export const dateKey = (t = Date.now(), zone) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(t);
export const balance = (p) =>
  Object.values(p.ledger).reduce((a, b) => a + b.amount, 0);
export const stageBooks=p=>p.books.filter(b=>(b.stage||'garden')===p.stage);
export function activities(p) {
  return [builtIn, ...p.books.filter(b=>(b.stage||'garden')==='garden')].flatMap((b) =>
    b.units
      .filter((u) => u.ready)
      .flatMap((u) => {
        const builtinTasks = (u.games || []).map((type) => ({
          id: [b.id, u.id, type].join(":"),
          book: b.id,
          unit: u.id,
          page: u.page,
          source: b.title,
          chapter: u.title,
          type,
          title: names[type],
          goal: goals[type],
        }));
        const aiGames = (u.ai?.games || []).map((g, idx) => ({
          id: [b.id, u.id, g.id || `${g.type}-${idx + 1}`].join(":"),
          book: b.id,
          unit: u.id,
          page: u.page,
          source: b.title,
          chapter: u.title,
          type: g.type,
          title: g.title,
          goal: g.goal || u.ai.goal,
          homeNote: g.homeNote || u.ai.homeNote,
          aiGame: g,
          aiQuestion: u.ai?.questions?.[idx] || null,
        }));
        return [...builtinTasks, ...aiGames];
      }),
  );
}
export function templates(text) {
  const result = [];
  const s = text.replace(/\s+/g, "");
  if (
    /(?:每[个只]杯子.{0,8}(?:放|配)一根吸管|one straw (?:in|for) each cup)/i.test(
      text,
    ) ||
    /每[个只]杯子.{0,8}(?:放|配)一根吸管/.test(s)
  )
    result.push("match");
  if (
    /(?:找|认|选|辨).{0,10}圆形|find (?:a |the )?circle/i.test(s) ||
    /find (?:a |the )?circle/i.test(text)
  )
    result.push("find");
  if (/种子.{0,18}发芽.{0,18}开花|seed.{0,20}sprout.{0,20}flower/i.test(s))
    result.push("order");
  if (/两[块个片]半圆(?:形)?拼成(?:一[个整])?圆/.test(s)) result.push("puzzle");
  if (/按一朵花[、，,]?一片叶(?:子)?的规律重复排列/.test(s)) result.push("pattern");
  if (/听小铃响了几下/.test(s)) result.push("chime");
  if (/把桥搭在河上[，,]把树种在桥旁/.test(s)) result.push("bridge");
  if (/软木塞浮在水面[，,]小石子沉到盆底/.test(s)) result.push("float");
  if (/选小兔或小鸟[，,]用花园、小桥和小屋的图讲故事/.test(s)) result.push("theatre");
  return result;
}
export function createSession(kind, id, level) {
  return {
    kind,
    id,
    level,
    step: 0,
    help: [],
    answers: [],
    selection: [],
    slots: Array(level === "小班" ? 2 : level === "大班" ? 4 : 3).fill(null),
    held: null,
    message: "",
    feedback: null,
  };
}
export const helpLabel = (h) =>
  h.includes("亲子共玩")
    ? "亲子共玩"
    : h.includes("提示后完成")
      ? "提示后完成"
      : "独立完成";
export function observe(p, task, passed, answer, help, alternate = false) {
  const day = dateKey(Date.now(), p.zone);
  const old = p.mistakes[task.id];
  if (!old && passed) return;
  const m =
    old ?? (p.mistakes[task.id] = { task, day, status: "待回顾", history: [] });
  m.history.push({ day, passed, answer, help: [...help], alternate });
  if (!passed) {
    m.status = "待回顾";
    m.day = day;
  } else if (alternate && day > m.day && !help.length) {
    m.status = "已巩固";
  } else if (!alternate && m.status !== "已巩固") m.status = "已订正";
}
export function settle(p, s, title, amount, task) {
  const day = dateKey(Date.now(), p.zone),
    id = `${s.kind}/${s.id}`;
  const earned = !p.ledger[id] && amount > 0 ? amount : 0;
  if (earned) p.ledger[id] = { amount: earned, day, title };
  p.records.push({
    day,
    title,
    kind: s.kind,
    book: task?.book,
    page: task?.page,
    help: helpLabel(s.help),
    answers: s.answers,
    stage: "garden",
  });
  delete p.sessions[id];
  if (p.last === id)
    p.last =
      Object.keys(p.sessions)
        .filter((k) => !k.startsWith("demo/"))
        .at(-1) || null;
  return earned;
}
