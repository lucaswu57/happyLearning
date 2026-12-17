import { icon } from "./icons.js";
import { pictures, flower } from "./art.js";
import { stages, esc, balance } from "./model.js";
export { icon, pictures, flower };
export const btn = (action, label, i, cls = "", extra = "") =>
  `<button type="button" class="btn ${cls}" data-act="${esc(action)}" ${extra}>${i ? icon(i) : ""}${label}</button>`;
export const cap = (i, label) => `<span class="cap">${icon(i)}${label}</span>`;
export const title = (kicker, h, sub = "") =>
  `<div class="sectionhead"><div class="overline">${kicker}</div><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;
export const tile = (action, i, h, p, color = "green") =>
  `<button data-act="${esc(action)}" class="tile ${color}"><span class="tileicon">${icon(i)}</span><span><b>${h}</b><small>${p}</small></span>${icon("chevron-right")}</button>`;
export function header(p, view) {
  const activity = view === "play";
  return `<header class="top"><div class="top-inner"><div class="brand">${flower}<div><strong>小小发现园</strong><small>LITTLE DISCOVERY GARDEN</small></div></div>${p && !activity ? `<div class="top-actions">${p.stage === "garden" ? cap("bean", `${balance(p)} 颗种子`) : ""}${btn("gate", "家长空间", "lock-keyhole", "quiet")}</div>` : `<span class="brandtag">${icon(activity ? "leaf" : "book-open")}${activity ? "我的活动" : "成长手册"}</span>`}</div></header>`;
}
export function entry() {
  return `<main class="wrap entry">${title("GARDEN ENTRY &nbsp; / &nbsp; 入园第一站", "选择你的学习阶段", "每个阶段，都有一片属于自己的发现天地。")}<div class="sectionline"><span>${icon("map")} 入园通行证</span></div><div class="tickets">${Object.entries(
    stages,
  )
    .map(
      ([id, [label, area, desc, i]]) =>
        `<button class="ticket ${id}" data-act="stage:${id}"><div class="art">${pictures[id]}</div><div class="ticketbody"><div class="tickhead"><span class="stageicon">${icon(i)}</span><small>${area}</small></div><h2>${label}</h2><p>${desc}</p><div class="tear"><span>${id === "garden" ? "进入花园" : "开始学习"}</span>${icon("arrow-right")}</div></div></button>`,
    )
    .join(
      "",
    )}</div><div class="entrynote">${icon("shield-check")} 学习阶段随孩子档案保存，可在家长设置中更改。</div></main>`;
}
export function profileForm(stage) {
  return `<main class="wrap narrow">${btn("entry", "重选阶段", "arrow-left", "link")}${title("GARDEN PASS &nbsp; / &nbsp; 入园通行证", "这是谁的小花园？", `当前阶段：${stages[stage][0]}`)}<form id="profile" class="sheet"><label>孩子的昵称<input name="nick" maxlength="14" autocomplete="off" placeholder="如：小芽" required></label><fieldset><legend>选一位花园伙伴</legend><div class="row">${["rabbit", "cat", "bird"].map((a, i) => `<label class="pick"><input type="radio" name="avatar" value="${a}" ${!i ? "checked" : ""}>${icon(a)}${["兔兔", "小猫", "小鸟"][i]}</label>`).join("")}</div></fieldset><label>设置家长 PIN（4 位数字）<input name="pin" type="password" pattern="[0-9]{4}" maxlength="4" inputmode="numeric" required autocomplete="new-password"></label><small>仅保存在这个浏览器，请家长记住 PIN。</small><button class="btn primary">${icon("footprints")}领取通行证</button></form></main>`;
}
export const nav = (v) =>
  `<nav class="nav" aria-label="花园导航">${[
    ["home", "map", "花园地图"],
    ["stories", "book-open", "故事屋"],
    ["games", "gamepad-2", "游戏屋"],
    ["studio", "sparkles", "AI 发现工坊"],
  ]
    .map(([id, i, t]) => btn("go:" + id, t, i, v === id ? "selected" : ""))
    .join("")}</nav>`;
export function home(p, proceed, bookmark) {
  return `${title("MY DISCOVERY GARDEN &nbsp; / &nbsp; 花园地图", `${esc(p.nick)}，来花园玩吧！`)}<div class="gardenmap"><div class="scene">${pictures.garden}</div><div class="footstep">${cap(p.avatar || "footprints", "今天的小脚印")}<h2>${p.last ? esc(bookmark || "上次玩到这里") : !p.demo ? "我的第一颗种子" : proceed ? "今天的教材活动" : "花园野餐日"}</h2>${btn(p.last ? "resume" : !p.demo ? "demo" : proceed ? "start:" + proceed : "games", p.last ? "接着上次" : "出发吧", "arrow-right", "primary")}</div></div><div class="menu-grid">${tile("studio", "sparkles", "AI 发现工坊", "动画、图解与 3D 直观探索", "green")}${tile("stories", "book-open", "故事屋", "翻开故事，听一听")}${tile("games", "gamepad-2", "游戏屋", "动动小手，玩一局", "red")}${tile("music", "volume-2", "儿歌律动", "跟着音乐唱唱跳跳", "blue")}${tile("practice", "pencil", "试一试", p.assigned ? "有一份章节练习" : "看看今天的小任务", "yellow")}${tile("reviews", "rotate-ccw", "再玩一回", "换个场景，再来试试", "blue")}${tile("analytics", "notebook", "学习分析", "看看哪些知识真懂了", "blue")}${tile("stickers", "flower", "贴纸花园", "用种子换一张贴纸", "yellow")}${tile("footprints", "footprints", "我的脚印", "看看来过花园的日子")}</div>`;
}
export function preview(stage) {
  const primary = stage === "primary";
  return `<div class="stagepreview ${stage}">${title("STAGE PREVIEW &nbsp; / &nbsp; 学段预览", stages[stage][1], `${stages[stage][0]}内容筹备中。`)}<div class="scene">${pictures[stage]}</div><div class="menu-grid">${(primary ? ["课本", "章节闯关", "动手挑战", "错题回顾"] : ["学科", "专题", "错题归因", "复习计划"]).map((t) => `<div class="previewitem">${icon(primary ? "backpack" : "notebook")} ${t}<small>筹备中</small></div>`).join("")}</div>${btn("gate", "设置与切换学段", "settings", "primary")}</div>`;
}
