import { straw, vessel } from "./art.js";
import { workshopBoard, canSubmit } from "./workshop.js";
import {nextAction} from './guidance.js';
import { icon, btn, cap, title } from "./ui.js";
import { esc, instructions, tips, names } from "./model.js";
export const sequence = ["种子", "发芽", "开花"];
const shapeNames = ["三角形", "圆形", "正方形"];
export const question = (t) => {
  if (t && typeof t === "object") {
    if (t.aiQuestion) {
      return [t.aiQuestion.stem, t.aiQuestion.options, t.aiQuestion.answerIndex, t.aiQuestion.tip];
    }
    if (t.aiGame) {
      const g = t.aiGame;
      if (g.type === "ai-pick") return [g.instruction, g.items, g.answerIndex, g.tip];
      return [`「${g.title}」第一步应该先做什么？`, g.items, 0, g.tip];
    }
    return question(t.type);
  }
  return ({
    bridge: ["小桥搭好后，树种在哪里？", ["桥旁的岸上", "河中央", "桥下面"], 0],
    puzzle: ["两块半圆的直边贴在一起，能拼成什么？", ["圆形", "三角形", "正方形"], 0],
    pattern: ["花、叶、花、叶，下一块铺什么？", ["叶", "花", "石头"], 1],
    match: [
      "三只杯子各放一根，一共需要几根吸管？",
      ["两根", "三根", "一根"],
      1,
    ],
    find: ["找一找，下面哪一个是圆形？", shapeNames, 1],
    order: [
      "小种子发芽以后，会出现什么？",
      ["开花", "变成种子", "变成石头"],
      0,
    ],
  })[t];
};
const glyphs = ["triangle", "circle", "square"];
export function prompt(s, tasks) {
  if (s.kind === "demo")
    return s.step ? "点一点种子，让它住进花盆。" : "点一点空花盆。";
  if (s.kind === "story") return s.text;
  if (s.kind === "quiz") return question(tasks[s.step])[0];
  if (s.task?.aiGame?.instruction) return s.task.aiGame.instruction;
  if (s.alt && s.task.type === "match") return "给每只碗配一把勺子。";
  return instructions[s.task.type];
}
function board(s) {
  const t = s.task.type;
  const alt = s.alt;
  const workshop = workshopBoard(s);
  if (workshop) return workshop;
  if (t === "match") {
    const items = s.slots
      .map((_, i) =>
        btn(
          `hold:${i}`,
          `<span class="prop">${alt ? icon("utensils") : straw(i)}</span>${alt ? "勺子" : "吸管"} ${i + 1}`,
          null,
          `piece ${s.held === i ? "chosen" : ""}`,
          `draggable="true" data-piece="${i}" aria-pressed="${s.held === i}"`,
        ),
      )
      .join("");
    return `<div class="playtable"><div class="tray">${items}</div><div class="cups">${s.slots
      .map((_, i) => {
        const count = s.slots.filter((x) => x === i).length;
        return btn(
          `cup:${i}`,
          `<span class="prop cup">${vessel(count, alt)}</span><b>${alt ? "碗" : "杯子"} ${i + 1}</b><small>${count ? `${count} ${alt ? "把勺子" : "根吸管"}` : "空的"}</small>`,
          null,
          `vessel v${i} ${count ? "filled" : ""}`,
          `data-target="${i}"`,
        );
      })
      .join("")}</div></div>`;
  }
  if (t === "ai-pick" && s.task.aiGame) {
    const items = s.task.aiGame.items;
    const ans = s.task.aiGame.answerIndex;
    const order = s.level === "小班" && !alt ? [ans, (ans + 1) % 3].sort((a, b) => a - b) : alt ? [2, 0, 1] : [0, 1, 2];
    const icons = ["sparkles", "sun", "star"];
    return `<div class="objects">${order
      .map((i) =>
        btn(
          `choose:${i}`,
          esc(items[i]),
          icons[i % icons.length],
          `object v${i} ${s.selection[0] === i ? "chosen" : ""}`,
        ),
      )
      .join("")}</div>`;
  }
  if (t === "ai-order" && s.task.aiGame) {
    const items = s.task.aiGame.items;
    const icons = ["sprout", "sun", "flower"];
    return `<div class="objects">${(alt ? [1, 2, 0] : [2, 0, 1])
      .map((i) =>
        btn(
          `choose:${i}`,
          `${s.selection.includes(i) ? `${s.selection.indexOf(i) + 1} · ` : ""}${esc(items[i])}`,
          icons[i % icons.length],
          `object v${i} ${s.selection.includes(i) ? "chosen" : ""}`,
        ),
      )
      .join("")}</div>`;
  }
  if (t === "find")
    return `<div class="objects">${(alt ? [2, 0, 1] : [0, 1, 2])
      .slice(0, s.level === "小班" && !alt ? 2 : 3)
      .map((i) =>
        btn(
          `choose:${i}`,
          alt ? ["三角旗", "圆盘", "方手帕"][i] : shapeNames[i],
          glyphs[i],
          `object v${i} ${s.selection[0] === i ? "chosen" : ""}`,
        ),
      )
      .join("")}</div>`;
  return `<div class="objects">${(alt ? [1, 2, 0] : [2, 0, 1]).map((i) => btn(`choose:${i}`, `${s.selection.includes(i) ? `${s.selection.indexOf(i) + 1} · ` : ""}${sequence[i]}`, ["bean", "sprout", "flower"][i], `object v${i} ${s.selection.includes(i) ? "chosen" : ""}`)).join("")}</div>`;
}
function storySteps(type) {
  const steps = {
    bridge: [["map","看河面"],["map","搭小桥"],["sprout","桥旁种树"]],
    float: [["bean","看软木塞"],["glass-water","放入水中"],["circle-dot","观察位置"]],
    theatre: [["users","选角色"],["map","选场景"],["book-open","讲故事"]],
    puzzle: [["circle", "找两块半圆"],["rotate-ccw", "转一转"],["circle-dot", "拼成整圆"]],
    pattern: [["flower", "一朵花"],["leaf", "一片叶"],["rotate-ccw", "重复铺下去"]],
    chime: [["volume-2", "听铃声"],["hand", "伸手指"],["check", "数一数"]],
    order: [
      ["bean", "种下种子"],
      ["sprout", "长出小芽"],
      ["flower", "开出花朵"],
    ],
    match: [
      ["glass-water", "看杯子"],
      ["cup-soda", "放吸管"],
      ["check", "每杯一根"],
    ],
    find: [
      ["circle", "沿边绕一圈"],
      ["hand", "摸摸边缘"],
      ["circle-dot", "找到圆形"],
    ],
    "ai-pick": [
      ["book-open", "听一听故事"],
      ["sparkles", "想一想特点"],
      ["check", "挑出答案"],
    ],
    "ai-order": [
      ["sprout", "先做什么"],
      ["sun", "接着做什么"],
      ["flower", "最后怎样"],
    ],
  }[type];
  if (!steps) return "";
  return `<div class="storyfilm">${steps.map(([glyph, caption], i) => `<span style="--i:${i}">${icon(glyph)}<small>${caption}</small></span>`).join("")}</div>`;
}
export function play(s, paused) {
  if (paused)
    return `${title("GARDEN BENCH / 花园长椅", "歇一歇", "现场已经留好了。")}<div class="actions">${btn("unpause", "接着玩", "play", "primary")}${btn("home", "下次再玩", "house")}</div>`;
  const tasks = s.tasks || [];
  const line = prompt(s, tasks);
  const type = s.kind;
  let body = "";
  if (type === "demo")
    body = `<div class="objects">${btn("demostep", s.step ? "放种子" : "摸摸花盆", s.step ? "bean" : "glass-water", "object yellow")}</div>`;
  else if (type === "story")
    body = `<div class="storypanel">${s.step && s.visual ? storySteps(s.visual) : ""}${icon(s.step ? "sprout" : "book-open")}<p>${esc(s.text)}</p></div>${btn("storynext", s.step ? "听好了" : "看下一步", s.step ? "check" : "arrow-right", "primary")}`;
  else if (type === "quiz") {
    const t = tasks[s.step],
      q = question(t);
    const tipText = q[3] || t.aiGame?.tip || tips[t.type];
    const allowSkipThird = s.level === "小班" && q[2] !== 2;
    body = `<div class="objects">${q[1].map((v, i) => (allowSkipThird && i === 2 ? "" : btn(`answer:${i}`, esc(v), t.type === "find" ? glyphs[i] : t.type === "order" ? ["flower", "bean", "mountain"][i] : t.aiGame ? "sparkles" : "pencil", `object ${s.held === i ? "chosen" : ""}`, s.feedback ? "disabled" : ""))).join("")}</div>${s.feedback ? `<p role="status">${s.feedback.ok ? "发现啦！" : "一起看一看："}${esc(q[1][q[2]])}。${esc(tipText)}</p>${btn("next", s.step + 1 === tasks.length ? "完成练习" : "下一题", "arrow-right", "primary")}` : btn("answercheck", "选好了", "check", "primary", s.held === null ? "disabled" : "")}`;
  } else
    body =
      `<p class="next-action">${icon('hand')} ${nextAction(s)}</p>`+board(s) +
      (s.back?.length ? btn('backone','撤回一步','rotate-ccw','link'):'')+
      `<div class="actions">${btn("undo", "重新开始", "rotate-ccw")}${btn("check", s.task.type === "theatre" ? "讲完了" : ["chime","float","ai-pick"].includes(s.task.type) ? "选好了" : "摆好了", "check", "primary", canSubmit(s) ? "" : "disabled")}</div>`;
  const h =
    type === "demo"
      ? "我的第一颗种子"
      : type === "story"
        ? s.task.chapter
        : type === "quiz"
          ? `试一试 · ${s.step + 1} / ${tasks.length}`
          : s.alt
            ? "换个场景"
            : s.task.title || names[s.task.type];
  return `<div class="playtop">${cap(type === "demo" ? "sprout" : "bookmark", type === "demo" ? "入园示例" : type === "quiz" ? "章节练习" : `${esc(s.task.source)} · 第 ${s.task.page} 页`)}${btn("pause", "暂停", "pause", "quiet")}</div>${title("LITTLE DISCOVERY ACTIVITY", esc(h), type === "story" ? "听一听，再翻一页。" : esc(line))}${body}<p class="message" role="status">${esc(s.message)}</p><div class="tools">${btn("listen", "重听", "volume-2")}${type === "demo" ? btn("home", "跳过", "arrow-right") : type === "story" ? "" : btn("hint", "给我提示", "lightbulb") + btn("together", "亲子接力", "users")}</div>`;
}
export function valid(s) {
  if(s.task.type === "ai-pick") return s.selection[0] === s.task.aiGame?.answerIndex;
  if(s.task.type === "ai-order") return String(s.selection) === "0,1,2";
  if(s.task.type === "float") return s.observed && s.selection[0]===0;
  if(s.task.type === "bridge") return s.bridge%3===1 && Math.floor(s.bridge/3)===Math.floor(s.tree/3) && Math.abs(s.bridge-s.tree)===1;
  if(s.task.type === "puzzle") { const [a,b]=s.turns||[0,1]; return Math.abs(a-b)===2; }
  if(s.task.type === "pattern") return String(s.selection)==="0,1";
  if(s.task.type === "chime") return s.heard && s.selection[0]===s.rings;
  return s.task.type === "match"
    ? s.slots.every((x) => x !== null) &&
        new Set(s.slots).size === s.slots.length
    : s.task.type === "find"
      ? s.selection[0] === 1
      : String(s.selection) === "0,1,2";
}
