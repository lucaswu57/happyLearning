import { title, btn, tile, cap, icon } from "./ui.js";
import {question} from './play.js';
import {duration,seedJournal} from './journal.js';
import {templates,stageBooks} from './model.js';
import {lessons} from './lessons.js';
export function pagePreview(text){
  if(!text.trim()) return '还没有文字，先对照 PDF 补录。';
  const games=templates(text);
  return games.length ? `发布后：亲子共读、${games.map(k=>modes[k]).join('、')}；${games.filter(hasWrittenQuestion).length} 道图文题。` : '发布后：仅亲子共读。这页没有可可靠判定的题目。';
}
function questionPreview(t,level){
  const [line,choices,i]=question(t.type);
  return `<details class="question-preview"><summary>${esc(t.chapter)} · 第 ${t.page} 页 · ${esc(t.goal)}</summary><p>${esc(line)}</p><p>${choices.slice(0,level==='小班'?2:3).map(esc).join('　/　')}</p><small>参考答案：${esc(choices[i])}</small></details>`;
}
import { esc, builtIn, stages, activities, modes, dateKey, homeNotes, hasWrittenQuestion } from "./model.js";
export const sections = [
  ["shelf", "book-open", "教材书架", "导入、核对教材原页"],
  ["compose", "pencil", "章节练习", "勾选章节，预览题目"],
  ["report", "notebook", "成长手册", "查看本周记录和建议"],
  ["mistakes", "rotate-ccw", "错题本", "按来源回看作答"],
  ["settings", "settings", "家庭设置", "管理档案和学习阶段"],
  ['family','users','家庭成员','添加孩子、切换学习档案'],
  ['pocket','bookmark','亲子纸条','收下的活动和家长观察'],
  ['voices','volume-2','故事声音','语速和家人录音'],
  ['musicsources','volume-2','中文原站试听','三首儿歌与录音来源'],
];
export const parents = sections
  .map((x) => x[0])
  .concat(["parent", "source", "unit", "remove"]);
export function hub(p) {
  return (
    title("家长空间", `${esc(p.nick)}的成长手册`) +
    `<div class="menu-grid">${sections
      .filter((x) => p.stage === "garden" || ['settings','family','shelf','report'].includes(x[0]))
      .map((x) => tile(...x))
      .join("")}</div>`
  );
}
export function shelf(p, busy) {
  return (
    title("教材书架", "我的教材") +
    `<div class="sheet"><label>${icon("upload")} 导入有权使用的 PDF<input type="file" id="upload" accept=".pdf,application/pdf" ${busy ? "disabled" : ""}></label><small>本机读取文字层，每页可对照原文核对。上限 50 MB、200 页。</small>${busy ? '<p role="status">解析中…</p>' : ""}</div>` +
    [...stageBooks(p), ...(p.stage==='garden'?[builtIn]:[])]
      .map(
        (b) =>
          `<section class="sheet"><h2>${esc(b.title)}</h2><small>${b.sample ? "内置绘本" : "本地教材"} · ${b.units.filter(u=>u.ready).length} / ${b.units.length} 页已开放</small>${b.units.map((u) => `<div class="listrow"><span><b>${esc(u.title)}</b><small>第 ${u.page} 页 · ${u.ready ? "可用" : u.text ? "待确认" : "无法识别"} · ${u.games.map((t) => modes[t]).join("、") || (p.stage==="garden"?"亲子共读":"原文阅读")}</small></span>${btn(`unit:${b.id}:${u.id}`, b.sample ? "查看" : "核对", "book-open")}</div>`).join("")}${!b.sample ? btn("remove:" + b.id, "移除教材", "settings", "link") : ""}</section>`,
      )
      .join("")
  );
}
export function unitPage(b, u) {
  if(b.stage && b.stage!=='garden')return title(esc(b.title),esc(u.title))+btn(`source:${b.id}:${u.page}`,'查看 PDF 原页','book-open')+`<form class="sheet" id="unit"><label>章节名称<input name="title" value="${esc(u.title)}" required maxlength="90"></label><label>第 ${u.page} 页原文<textarea name="text" required maxlength="4000">${esc(u.text)}</textarea></label><label>拓展微课<select name="related"><option value="">仅阅读原文</option>${lessons.filter(l=>l.stage===b.stage).map(l=>`<option value="${l.id}" ${u.related===l.id?'selected':''}>${l.subject} · ${l.title}</option>`).join('')}</select></label><button class="btn primary">确认并开放阅读</button></form>`;
  return (
    title(esc(b.title), esc(u.title)) +
    `<section class="sheet">${cap("bookmark", `第 ${u.page} 页`)}${b.sample ? `<p>${esc(u.text)}</p>` : `${btn(`source:${b.id}:${u.page}`, "查看 PDF 原页", "book-open")}<form id="unit"><label>活动名称<input name="title" value="${esc(u.title)}" required maxlength="90"></label><label>核对或补录该页的教材内容<textarea name="text" required maxlength="4000">${esc(u.text)}</textarea></label><output id="unitPreview">${pagePreview(u.text)}</output><p>确认后开放共读。与玩法模板匹配的内容可用于游戏及练习；修改会建立新的活动版本。</p><button class="btn primary">确认并发布</button></form>`}</section>`
  );
}
export function compose(p, bookId, draft) {
  const books = [builtIn, ...stageBooks(p)];
  const b = books.find((x) => x.id === bookId) || builtIn;
  return (
    title("章节练习", "给孩子准备练习") +
    `<form id="compose" class="sheet"><label>教材<select id="bookSelect">${books.map((x) => `<option value="${x.id}" ${x === b ? "selected" : ""}>${esc(x.title)}</option>`).join("")}</select></label><fieldset><legend>章节与活动</legend>${b.units.map((u) => `<label class="check"><input type="checkbox" name="unit" value="${esc(u.id)}" ${!u.ready || !u.games.filter(hasWrittenQuestion).length ? "disabled" : ""} ${draft?.units.includes(u.id) ? "checked" : ""}>${esc(u.title)} · ${u.ready && u.games.filter(hasWrittenQuestion).length ? u.games.filter(hasWrittenQuestion).length + " 道可用" : "暂无图文题"}</label>`).join("")}</fieldset><div class="row"><label>期望图文题量<select name="count"><option>3</option><option ${draft?.count === 5 ? "selected" : ""}>5</option></select></label><label>操作难度<select name="level">${["小班", "中班", "大班"].map((x) => `<option ${x === (draft?.level || p.settings.level) ? "selected" : ""}>${x}</option>`).join("")}</select></label></div><button class="btn">预览题组</button></form>` +
    (draft
      ? `<section class="sheet"><h2>可布置 ${draft.tasks.length} / ${draft.count} 题</h2>${draft.tasks.map(t=>questionPreview(t,draft.level)).join("")}${draft.tasks.length ? btn("assign", "确认交给孩子", "check", "primary") : "本范围暂无适配题，请改选章节。"}</section>`
      : "")
  );
}
export function settings(p) {
  return (
    title("家庭设置", "孩子的档案") +
    `<form class="sheet" id="settings"><label>昵称<input name="nick" maxlength="14" required value="${esc(p.nick)}"></label><label>花园伙伴<select name="avatar">${[["rabbit","兔兔"],["cat","小猫"],["bird","小鸟"]].map(([id,label])=>`<option value="${id}" ${p.avatar===id?"selected":""}>${label}</option>`).join("")}</select></label><label>学习阶段<select name="stage">${Object.keys(
      stages,
    )
      .map(
        (k) =>
          `<option value="${k}" ${k === p.stage ? "selected" : ""}>${stages[k][0]}</option>`,
      )
      .join(
        "",
      )}</select></label><label>新活动难度<select name="level">${["小班", "中班", "大班"].map((x) => `<option ${x === p.settings.level ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="check"><input type="checkbox" name="sound" ${p.settings.sound ? "checked" : ""}>语音引导</label><label class="check"><input type="checkbox" name="motion" ${p.settings.motion ? "checked" : ""}>花园动效</label><button class="btn primary">保存并返回孩子首页</button></form>${btn("deleteprofile", "删除孩子档案", "settings", "link")}`
  );
}
export function pocketPage(p){
  const notes=p.pocket||[];
  return title('成长手册','亲子纸条','一起玩过的事，留下一句话。')+(notes.length?notes.slice().reverse().map(n=>`<form class="pocket-note" data-key="${esc(n.id)}" data-observation><small>${esc(n.day)} · ${esc(n.title)}</small><h2>${esc(n.note)}</h2><label>家长观察<textarea name="observation" maxlength="240" placeholder="孩子说了什么？">${esc(n.observation||'')}</textarea></label><button class="btn">保存观察</button></form>`).join(''):'<p class="study-empty">还没有纸条。活动结束时，可以把「带回家玩」收进口袋。</p>');
}
export function weekRange(p, offset) {
  const day = new Date(dateKey(Date.now(), p.zone) + "T12:00:00Z");
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7) + offset * 7);
  const a = day.toISOString().slice(0, 10);
  day.setUTCDate(day.getUTCDate() + 6);
  return [a, day.toISOString().slice(0, 10)];
}
export function report(p, offset) {
  const [a, b] = weekRange(p, offset),
    inside = (d) => d >= a && d <= b;
  const rec = p.records.filter((r) => inside(r.day) && r.stage === p.stage),
    hours = Object.entries(p.time)
      .filter(([k]) => inside(k))
      .reduce((s, [, v]) => s + Object.values(v).reduce((a, b) => a + b, 0), 0);
  const facts = Object.values(p.mistakes).filter((m) =>
    m.history.some(
      (h) => !h.passed && inside(h.day) && !h.help.includes("亲子共玩"),
    ),
  );
  const goals = Object.groupBy(facts, (x) => x.task.goal);
  return (
    title("成长手册", "一周的小发现", `${a} 至 ${b}`) +
    `<div class="actions">${btn("prevweek", "上一周", "arrow-left")}${btn("nextweek", "下一周", "arrow-right", "", offset === 0 ? "disabled" : "")}</div><section class="sheet"><h2>花园足迹</h2><p>完成 ${rec.length} 次活动 · 打卡 ${new Set(rec.map((x) => x.day)).size} 天 · 有效活动 ${duration(hours)}</p><p>${["独立完成", "提示后完成", "亲子共玩"].map((k) => `${k} ${rec.filter((x) => x.help === k).length} 次`).join("　")}</p></section><section class="sheet"><h2>在家也能玩</h2>${
      Object.entries(goals)
        .map(
          ([g, items]) =>
            `<p>${esc(g)} · 本周在 ${new Set(items.map(m=>m.task.baseId||m.task.id)).size} 项活动中遇到过困难。${new Set(items.map(m=>m.task.baseId||m.task.id)).size >= 2 ? homeNotes[items[0].task.type] || "一起再试一次。" : "再观察一次独立尝试。"}</p>`,
        )
        .join("") ||
      "<p>一起回忆今天最喜欢的活动。有了作答记录后，这里会出现具体观察。</p>"
    }${btn("mistakes", "查看作答与来源", "notebook")}</section>${seedJournal(p,a,b)}<section class="sheet"><h2>活动记录</h2>${
      rec
        .slice()
        .reverse()
        .map((r) => `<p>${esc(r.day)} · ${esc(r.title)} · ${r.help}</p>`)
        .join("") || "这周还没有完成的活动。"
    }</section>`
  );
}
