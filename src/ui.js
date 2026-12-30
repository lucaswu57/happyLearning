import { icon } from "./icons.js";
import { pictures, flower } from "./art.js";
import { stages, esc, balance } from "./model.js";
import { bindBuddyIconRenderer, sproutBuddySvg, renderBuddyGuide, renderDailyAdventure } from "./buddy.js";
import { bindLivePanelIcons } from "./live-panel.js";
import { bindReadingIcons } from "./reading-stage.js";

bindBuddyIconRenderer(icon);
bindLivePanelIcons(icon);
bindReadingIcons(icon);

export { icon, pictures, flower };

export const btn = (action, label, i, cls = "", extra = "") =>
  `<button type="button" class="btn ${cls}" data-act="${esc(action)}" ${extra}>${i ? icon(i) : ""}${label}</button>`;

export const cap = (i, label) => `<span class="cap">${icon(i)}${label}</span>`;

export const title = (_kicker, h, sub = "") =>
  `<div class="sectionhead"><h1>${h}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;

export const tile = (action, i, h, p, color = "green") =>
  `<button type="button" data-act="${esc(action)}" class="tile ${color}"><span class="tileicon">${icon(i)}</span><span><b>${h}</b><small>${p}</small></span>${icon("chevron-right")}</button>`;

export function header(p, view, isParent = false) {
  const activity = view === "play";
  return `<header class="top"><div class="top-inner"><div class="brand">${flower}<div><strong>小小发现园</strong><small>AI 学伴小芽 · 儿童探索天地</small></div></div>${
    isParent
      ? `<span class="brandtag parent-mode-tag">${icon("shield-check")}家长管理模式</span>`
      : p && !activity
        ? `<div class="top-actions">${cap("bean", `${balance(p)} 颗种子`)}${btn("gate", "家长空间", "lock-keyhole", "quiet")}</div>`
        : `<span class="brandtag">${icon(activity ? "leaf" : "book-open")}${activity ? "我的活动" : "成长手册"}</span>`
  }</div></header>`;
}

const ENTRY_KIDS = [
  [
    "garden",
    "幼儿园",
    "3–6 岁 · 启蒙花园",
    "听绘本故事、玩动手小游戏、拍绘本问小芽，零识字也能玩。",
    "sprout",
  ],
  [
    "primary",
    "小学",
    "6–12 岁 · 探索乐园",
    "拍课本变 3D 动画图解、开口问小芽、趣味闯关赢取成长勋章。",
    "backpack",
  ],
];

const ENTRY_TEENS = [
  [
    "junior",
    "初中",
    "12–15 岁 · 学习工作台",
    "多模态实验拆解、因果推导与错题归因。",
    "telescope",
  ],
  [
    "senior",
    "高中",
    "15–18 岁 · 深度研习台",
    "三维空间建模、本质推演与系统知识网络。",
    "graduation-cap",
  ],
];

export function entry() {
  return `<main class="wrap entry">
    <div class="entry-hero">
      <div class="entry-buddy">${sproutBuddySvg("happy")}</div>
      ${title("", "选择你的学习阶段", "点一下马上开玩，AI 学伴小芽全程语音陪你学")}
    </div>

    <div class="sectionline"><span>${icon("sparkles")} 3–12 岁儿童主乐园（免填表 5 秒开玩）</span></div>
    <div class="tickets tickets-kids">
      ${ENTRY_KIDS.map(
        ([id, label, ageTag, desc, ic]) => `
        <article class="ticket ticket-featured ${id}">
          <div class="art">${pictures[id]}</div>
          <div class="ticketbody">
            <div class="tickhead"><span class="stageicon">${icon(ic)}</span><small>${ageTag}</small></div>
            <h2>${label}</h2>
            <p>${desc}</p>
            <div class="ticket-actions">
              ${btn(`quickstart:${id}`, "马上开始体验", "play", "primary ticket-main-btn")}
              ${btn(`stage:${id}`, "自定义昵称建档", "pencil", "ticket-sub-btn")}
            </div>
          </div>
        </article>`,
      ).join("")}
    </div>

    <div class="sectionline entry-teen-head"><span>${icon("compass")} 大孩子进阶模式（初中 / 高中）</span></div>
    <div class="tickets tickets-teen">
      ${ENTRY_TEENS.map(
        ([id, label, ageTag, desc, ic]) => `
        <article class="ticket ticket-compact ${id}">
          <div class="art">${pictures[id]}</div>
          <div class="ticketbody">
            <div class="tickhead"><span class="stageicon">${icon(ic)}</span><small>${ageTag}</small></div>
            <h2>${label}</h2>
            <p>${desc}</p>
            <div class="ticket-actions">
              ${btn(`quickstart:${id}`, "马上开始体验", "play", "primary ticket-main-btn")}
              ${btn(`stage:${id}`, "自定义昵称建档", "pencil", "ticket-sub-btn")}
            </div>
          </div>
        </article>`,
      ).join("")}
    </div>

    <div class="entrynote">${icon("shield-check")} 档案与记录保存在本机浏览器；快速体验进入后，首次打开「家长空间」时再设置密码即可。</div>
  </main>`;
}

export function profileForm(stage) {
  return `<main class="wrap narrow">${btn("entry", "重选阶段", "arrow-left", "link")}${title("入园通行证", "这是谁的小花园？", `当前阶段：${stages[stage][0]}`)}<form id="profile" class="sheet"><label>孩子的昵称<input name="nick" maxlength="14" autocomplete="off" placeholder="如：小芽" required></label><fieldset><legend>选一位花园伙伴</legend><div class="row">${["rabbit", "cat", "bird"].map((a, i) => `<label class="pick"><input type="radio" name="avatar" value="${a}" ${!i ? "checked" : ""}>${icon(a)}${["兔兔", "小猫", "小鸟"][i]}</label>`).join("")}</div></fieldset><label>设置家长 PIN（4 位数字）<input name="pin" type="password" pattern="[0-9]{4}" maxlength="4" inputmode="numeric" required autocomplete="new-password"></label><small>仅保存在这个浏览器，请家长记住 PIN。</small><button class="btn primary">${icon("footprints")}领取通行证</button></form></main>`;
}

export const nav = (v) =>
  `<nav class="nav garden-nav-bar" aria-label="花园导航">
    <div class="nav-core">
      ${[
        ["home", "compass", "今日冒险"],
        ["studio", "camera", "拍课本问小芽"],
        ["games", "gamepad-2", "趣味闯关"],
        ["stickers", "medal", "勋章花园"],
      ]
        .map(([id, i, t]) => btn("go:" + id, t, i, v === id ? "selected" : ""))
        .join("")}
    </div>
    <div class="nav-pocket">
      ${btn("go:stories", "故事屋", "book-open", v === "stories" ? "selected quiet-pill" : "quiet-pill")}
      ${btn("music", "儿歌律动", "volume-2", v === "music" || v === "dance" ? "selected quiet-pill" : "quiet-pill")}
    </div>
  </nav>`;

export function home(p, proceed, bookmark) {
  return `${title("花园地图", `${esc(p.nick)}，来花园玩吧！`, "点开卡片听故事、拍课本、玩闯关，小芽陪你一起发现新秘密。")}${renderDailyAdventure(p, { includeGuide: true })}<div class="gardenmap"><div class="scene">${pictures.garden}</div><div class="footstep">${cap(p.avatar || "footprints", "今天的小脚印")}<h2>${p.last ? esc(bookmark || "上次玩到这里") : !p.demo ? "我的第一颗种子" : proceed ? "今天的教材活动" : "花园野餐日"}</h2>${btn(p.last ? "resume" : !p.demo ? "demo" : proceed ? "start:" + proceed : "games", p.last ? "接着上次" : "出发吧", "arrow-right", "primary")}</div></div><div class="menu-grid">${tile("studio", "camera", "拍课本问小芽", "拍张照片或开口问，看 3D 动画", "green")}${tile("stickers", "medal", "勋章花园", "点亮 8 枚勋章，用种子换贴纸", "yellow")}${tile("stories", "book-open", "故事屋", "翻开绘本故事，慢慢听")}${tile("games", "gamepad-2", "游戏屋", "动动小手，趣味闯一关", "red")}${tile("music", "volume-2", "儿歌律动", "跟着音乐唱唱跳跳", "blue")}${tile("practice", "pencil", "试一试", p.assigned ? "有一份章节练习" : "看看今天的小任务", "yellow")}${tile("reviews", "rotate-ccw", "再玩一回", "换个场景，再来试试", "blue")}${tile("footprints", "footprints", "我的脚印", "看看来过花园的日子")}</div>`;
}

export function preview(stage) {
  const primary = stage === "primary";
  return `<div class="stagepreview ${stage}">${title("学段预览", stages[stage][1], `${stages[stage][0]}内容筹备中。`)}<div class="scene">${pictures[stage]}</div><div class="menu-grid">${(primary ? ["课本", "章节闯关", "动手挑战", "错题回顾"] : ["学科", "专题", "错题归因", "复习计划"]).map((t) => `<div class="previewitem">${icon(primary ? "backpack" : "notebook")} ${t}<small>筹备中</small></div>`).join("")}</div>${btn("gate", "设置与切换学段", "settings", "primary")}</div>`;
}
