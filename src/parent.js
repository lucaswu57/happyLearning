import { title, btn, tile, cap, icon } from "./ui.js";
import {question} from './play.js';
import {duration,seedJournal} from './journal.js';
import {templates,stageBooks} from './model.js';
import {lessons} from './lessons.js';
import {AI_PRESETS, DEMO_TEXTBOOKS, hasLocalAiKey} from './ai.js';
export function pagePreview(text, aiData = null){
  if(!text.trim()) return '还没有文字，先对照 PDF 补录或粘贴教材段落。';
  const games=templates(text);
  const aiCount = aiData?.games?.length || 0;
  const parts = [];
  if (games.length) parts.push(`内置模板：${games.map(k=>modes[k]).join('、')}`);
  if (aiCount) parts.push(`AI 关卡：${aiData.games.map(g=>`${modes[g.type]}（${g.title}）`).join('、')}`);
  const writtenCount = games.filter(hasWrittenQuestion).length + aiCount;
  return parts.length
    ? `发布后：亲子共读、${parts.join('；')}；共 ${writtenCount} 道图文题可用。`
    : '发布后：仅亲子共读。点击下方「Gemini AI 生成互动关卡」，即可为任意教材页自动出关。';
}
function questionPreview(t,level){
  const [line,choices,i]=question(t);
  const showChoices = level === '小班' && i !== 2 ? choices.slice(0, 2) : choices;
  return `<details class="question-preview"><summary>${esc(t.chapter)} · 第 ${t.page} 页 · ${esc(t.goal)}${t.aiGame ? ' · AI' : ''}</summary><p>${esc(line)}</p><p>${showChoices.map(esc).join('　/　')}</p><small>参考答案：${esc(choices[i])}</small></details>`;
}
import { esc, builtIn, stages, activities, modes, dateKey, homeNotes, hasWrittenQuestion } from "./model.js";
export const sections = [
  ["shelf", "book-open", "教材书架", "导入 PDF 或粘贴教材，AI 生成互动活动"],
  ["compose", "pencil", "章节练习", "勾选章节，预览题目"],
  ["report", "notebook", "成长手册", "查看本周记录与 AI 成长诊断"],
  ["mistakes", "rotate-ccw", "错题本", "按来源回看作答"],
  ["ai", "sparkles", "AI 引擎", "Google Gemini 云端托管与自定义模型"],
  ["settings", "settings", "家庭设置", "管理档案和学习阶段"],
  ['family','users','家庭成员','添加孩子、切换学习档案'],
  ['pocket','bookmark','亲子纸条','收下的活动和家长观察'],
  ['voices','volume-2','故事声音','语速和家人录音'],
  ['musicsources','volume-2','中文原站试听','三首儿歌与录音来源'],
];
export const parents = sections
  .map((x) => x[0])
  .concat(["parent", "source", "unit", "remove", "analytics"]);
export function hub(p) {
  return (
    title("家长空间", `${esc(p.nick)}的成长手册`) +
    `<div class="menu-grid">${sections
      .filter((x) => p.stage === "garden" || ['settings','family','shelf','report','ai'].includes(x[0]))
      .map((x) => tile(...x))
      .join("")}${tile("analytics", "map", "AI 学情分析大屏", "五维雷达、伪掌握预警与深度报告", "blue")}</div>`
  );
}
export function aiSettingsPage(cfg, serverStatus, testState = {}) {
  const ready = serverStatus?.serverConfigured || hasLocalAiKey(cfg);
  const providerLabel =
    serverStatus?.provider === "gemini-vertex"
      ? "Google Cloud Vertex AI / Gemini（云端免密钥）"
      : serverStatus?.provider === "gemini-api"
        ? "Google Gemini API（服务端托管）"
        : "服务端托管 AI 引擎";
  return (
    title("AI 引擎设置", "Google Gemini 与兼容大模型", "默认优先使用 Google Cloud Gemini，也兼容 Gemini API Key、DeepSeek、魔搭 Qwen 与本地 Ollama。") +
    `<section class="sheet ai-status-card"><div class="ai-status-row">${icon(ready ? "shield-check" : "sparkles")}<div><b>${serverStatus?.serverConfigured ? `${providerLabel} 已就绪` : ready ? "本机已配置 AI 引擎" : "当前处于离线示范模式"}</b><small>${serverStatus?.serverConfigured ? `当前默认通过同源安全代理调用 ${esc(serverStatus.model || cfg.model)}，无需浏览器填写密钥。` : ready ? `当前接口：${esc(cfg.baseUrl)} · 模型：${esc(cfg.model)}` : "填写 Gemini API Key，或部署至 Google Cloud Run 启用 Vertex AI 即可自动开启全功能 AI。"}</small></div></div></section>` +
    `<form class="sheet" id="aiConfig">` +
    `<label>模型预设<select id="aiPreset" name="preset">${Object.entries(AI_PRESETS).map(([id, item]) => `<option value="${id}" ${cfg.preset === id ? "selected" : ""}>${esc(item.label)}</option>`).join("")}</select></label>` +
    `<label>接口地址（Base URL）<input name="baseUrl" type="url" required value="${esc(cfg.baseUrl)}" placeholder="https://generativelanguage.googleapis.com"></label>` +
    `<label>模型名称（Model）<input name="model" required value="${esc(cfg.model)}" placeholder="gemini-2.5-flash"></label>` +
    `<label>API Key${serverStatus?.serverConfigured ? "（留空即直接使用云端托管 Gemini，免填密钥）" : ""}<input name="apiKey" type="password" autocomplete="off" value="${esc(cfg.apiKey)}" placeholder="AIza... 或 sk-..."></label>` +
    `<small>密钥仅保存在当前浏览器本机存储中；在 Cloud Run 云端免密钥模式或本地 Ollama 模式下保持留空即可。</small>` +
    `<div class="actions"><button class="btn primary">${icon("check")}保存配置</button>${btn("aitest", testState.busy ? "测试中…" : "测试 Gemini / AI 连接", "sparkles", "", testState.busy ? "disabled" : "")}</div>` +
    (testState.result ? `<p class="ai-test-result" role="status">${esc(testState.result)}</p>` : "") +
    `</form>`
  );
}
export function shelf(p, busy) {
  const demo = DEMO_TEXTBOOKS[p.stage] || DEMO_TEXTBOOKS.garden;
  return (
    title("教材书架", "我的教材") +
    `<div class="sheet"><label>${icon("upload")} 导入有权使用的 PDF<input type="file" id="upload" accept=".pdf,application/pdf" ${busy ? "disabled" : ""}></label><small>本机读取文字层，每页可对照原文核对，并用 Gemini AI 一键转为互动关卡或微课。上限 50 MB、200 页。</small>${busy ? '<p role="status">解析中…</p>' : ""}</div>` +
    `<form class="sheet ai-quick-form" id="quickText"><h2>${icon("sparkles")} 直接粘贴教材段落（快速 AI 体验）</h2><small>手头没有 PDF 时，可直接贴入一段课文、绘本或知识点，立刻用 Gemini AI 生成可玩活动。</small><label>教材标题<input name="title" maxlength="60" required placeholder="${esc(demo.title)}"></label><label>教材正文内容<textarea name="text" rows="4" maxlength="4000" required placeholder="粘贴任意一段教材内容…"></textarea></label><div class="actions">${btn("aidemo", "填入示例教材", "lightbulb")}<button class="btn primary">${icon("plus")}创建并去 AI 生成</button></div></form>` +
    [...stageBooks(p), ...(p.stage==='garden'?[builtIn]:[])]
      .map(
        (b) =>
          `<section class="sheet"><h2>${esc(b.title)}</h2><small>${b.sample ? "内置绘本" : "本地教材"} · ${b.units.filter(u=>u.ready).length} / ${b.units.length} 页已开放</small>${b.units.map((u) => {
            const aiTag = u.ai?.games?.length ? ` · AI ${u.ai.games.length} 关` : u.aiLessonId ? " · AI 微课" : "";
            return `<div class="listrow"><span><b>${esc(u.title)}</b><small>第 ${u.page} 页 · ${u.ready ? "可用" : u.text ? "待确认" : "无法识别"} · ${u.games.map((t) => modes[t]).join("、") || (u.ai?.games?.length ? u.ai.games.map((g) => modes[g.type]).join("、") : p.stage==="garden"?"亲子共读":"原文阅读")}${aiTag}</small></span>${btn(`unit:${b.id}:${u.id}`, b.sample ? "查看" : "核对", "book-open")}</div>`;
          }).join("")}${!b.sample ? btn("remove:" + b.id, "移除教材", "settings", "link") : ""}</section>`,
      )
      .join("")
  );
}
export function unitPage(b, u, { aiBusy = false, aiLessons = [] } = {}) {
  if(b.stage && b.stage!=='garden'){
    const allStageLessons = [...lessons, ...aiLessons].filter(l=>l.stage===b.stage);
    const linkedAi = aiLessons.find(l=>l.id===u.aiLessonId || l.id===u.related);
    const aiPreview = linkedAi
      ? `<div class="ai-preview-box"><b>${icon("sparkles")} 已生成 AI 微课：${esc(linkedAi.title)}</b><p>${esc(linkedAi.subject)} · ${esc(linkedAi.topic)} · 目标：${esc(linkedAi.goal)}</p><small>${linkedAi.steps.length} 步交互图解 · ${linkedAi.questions.length} 道带错因归因习题（发布后自动加入「${stages[b.stage][1]}」）</small></div>`
      : "";
    return title(esc(b.title),esc(u.title))+(b.textOnly ? "" : btn(`source:${b.id}:${u.page}`,'查看 PDF 原页','book-open'))+`<form class="sheet" id="unit"><label>章节名称<input name="title" value="${esc(u.title)}" required maxlength="90"></label><label>第 ${u.page} 页原文<textarea name="text" required maxlength="4000">${esc(u.text)}</textarea></label><div class="ai-action-bar">${btn("aigenunit", aiBusy ? "Gemini AI 正在生成微课…" : linkedAi ? "重新用 Gemini AI 生成微课" : "用 Gemini AI 生成交互微课与错因题", "sparkles", "", aiBusy ? "disabled" : "")}${btn("ai", "配置 AI", "settings", "link")}</div>${aiPreview}<label>拓展微课<select name="related"><option value="">仅阅读原文</option>${allStageLessons.map(l=>`<option value="${l.id}" ${u.related===l.id?'selected':''}>${l.ai ? "[AI] " : ""}${esc(l.subject)} · ${esc(l.title)}</option>`).join('')}</select></label><button class="btn primary">确认并开放阅读</button></form>`;
  }
  const aiPreview = u.ai?.games?.length
    ? `<div class="ai-preview-box"><b>${icon("sparkles")} Gemini AI 已解析本页 · 目标：${esc(u.ai.goal)}</b><p>${esc(u.ai.storySummary)}</p><ul>${u.ai.games.map(g=>`<li><b>${esc(modes[g.type])} · ${esc(g.title)}</b>：${esc(g.instruction)}（选项：${g.items.map(esc).join(" / ")}）</li>`).join("")}</ul><small>线下亲子建议：${esc(u.ai.homeNote)}</small></div>`
    : "";
  return (
    title(esc(b.title), esc(u.title)) +
    `<section class="sheet">${cap("bookmark", `第 ${u.page} 页`)}${b.sample ? `<p>${esc(u.text)}</p>` : `${b.textOnly ? "" : btn(`source:${b.id}:${u.page}`, "查看 PDF 原页", "book-open")}<form id="unit"><label>活动名称<input name="title" value="${esc(u.title)}" required maxlength="90"></label><label>核对或补录该页的教材内容<textarea name="text" required maxlength="4000">${esc(u.text)}</textarea></label><div class="ai-action-bar">${btn("aigenunit", aiBusy ? "Gemini AI 正在出关…" : u.ai ? "重新用 Gemini AI 生成关卡" : "用 Gemini AI 生成互动关卡", "sparkles", "", aiBusy ? "disabled" : "")}${btn("ai", "配置 AI", "settings", "link")}</div>${aiPreview}<output id="unitPreview">${pagePreview(u.text, u.ai)}</output><p>确认后开放共读。与玩法模板匹配或经 AI 生成的内容可直接进入游戏屋及章节练习；修改正文会建立新的活动版本。</p><button class="btn primary">确认并发布</button></form>`}</section>`
  );
}
export function compose(p, bookId, draft) {
  const books = [builtIn, ...stageBooks(p)];
  const b = books.find((x) => x.id === bookId) || builtIn;
  return (
    title("章节练习", "给孩子准备练习") +
    `<form id="compose" class="sheet"><label>教材<select id="bookSelect">${books.map((x) => `<option value="${x.id}" ${x === b ? "selected" : ""}>${esc(x.title)}</option>`).join("")}</select></label><fieldset><legend>章节与活动</legend>${b.units.map((u) => {
      const qCount = (u.games || []).filter(hasWrittenQuestion).length + (u.ai?.games?.length || 0);
      return `<label class="check"><input type="checkbox" name="unit" value="${esc(u.id)}" ${!u.ready || !qCount ? "disabled" : ""} ${draft?.units.includes(u.id) ? "checked" : ""}>${esc(u.title)} · ${u.ready && qCount ? qCount + " 道可用" : "暂无图文题"}</label>`;
    }).join("")}</fieldset><div class="row"><label>期望图文题量<select name="count"><option>3</option><option ${draft?.count === 5 ? "selected" : ""}>5</option></select></label><label>操作难度<select name="level">${["小班", "中班", "大班"].map((x) => `<option ${x === (draft?.level || p.settings.level) ? "selected" : ""}>${x}</option>`).join("")}</select></label></div><button class="btn">预览题组</button></form>` +
    (draft
      ? `<section class="sheet"><h2>可布置 ${draft.tasks.length} / ${draft.count} 题</h2>${draft.tasks.map(t=>questionPreview(t,draft.level)).join("")}${draft.tasks.length ? btn("assign", "确认交给孩子", "check", "primary") : "本范围暂无适配题，请改选章节。"}</section>`
      : "")
  );
}
export function settings(p) {
  const isGarden = p.stage === "garden";
  return (
    title("家庭设置", "孩子的档案") +
    `<form class="sheet" id="settings"><label>昵称<input name="nick" maxlength="14" required value="${esc(p.nick)}"></label><label>陪伴伙伴头像<select name="avatar">${[["rabbit","兔兔"],["cat","小猫"],["bird","小鸟"]].map(([id,label])=>`<option value="${id}" ${p.avatar===id?"selected":""}>${label}</option>`).join("")}</select></label><label>学习阶段<select name="stage" id="settingsStage">${Object.keys(
      stages,
    )
      .map(
        (k) =>
          `<option value="${k}" ${k === p.stage ? "selected" : ""}>${stages[k][0]}</option>`,
      )
      .join(
        "",
      )}</select></label><div id="gardenLevelRow" style="${isGarden ? "" : "display:none"}"><label>幼儿园活动难度<select name="level">${["小班", "中班", "大班"].map((x) => `<option ${x === (p.settings.level || "中班") ? "selected" : ""}>${x}</option>`).join("")}</select></label></div>${!isGarden ? `<p class="settings-stage-tip">${icon("sparkles")} 当前为${stages[p.stage][0]}阶段，微课与闯关题目将按「基础 → 进阶 → 挑战」自动匹配难度。</p>` : ""}<label class="check"><input type="checkbox" name="sound" ${p.settings.sound ? "checked" : ""}>语音引导与朗读</label><label class="check"><input type="checkbox" name="motion" ${p.settings.motion ? "checked" : ""}>界面与动画动效</label><button class="btn primary">保存并返回孩子首页</button></form>${btn("deleteprofile", "删除孩子档案", "settings", "link")}`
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
export function aiReportSection(p, a, b, aiBusy = false) {
  const reportKey = `${p.stage}/${a}_${b}`;
  const diag = p.aiReports?.[reportKey];
  return (
    `<section class="sheet ai-report-card"><div class="ai-report-head"><h2>${icon("sparkles")} Gemini AI 成长诊断</h2><div class="actions">${btn("aireport", aiBusy ? "正在生成诊断…" : diag ? "刷新 AI 诊断" : "生成 AI 成长诊断", "sparkles", "primary", aiBusy ? "disabled" : "")}${btn("ai", "AI 设置", "settings", "link")}</div></div>` +
    (diag
      ? `<p class="ai-headline"><b>${esc(diag.headline)}</b></p><div class="ai-diag-grid"><div><h3>做得很好</h3><ul>${diag.strengths.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h3>轻柔关注</h3><ul>${diag.focusAreas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div><h3>下周陪伴计划</h3><ul>${diag.nextWeekPlan.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="ai-parent-tip">${icon("house")} <b>5 分钟亲子小游戏：</b>${esc(diag.parentActivity)}</p><small>由 ${esc(diag.model || "Gemini")} 基于本周脱敏学习记录生成，仅供家庭陪伴参考。</small>`
      : `<p>点击「生成 AI 成长诊断」，由 Gemini AI 结合本周打卡、作答轨迹与错因分布，为家长定制下周复习与亲子活动建议。</p>`) +
    `</section>`
  );
}
export function report(p, offset, aiBusy = false) {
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
    `<div class="actions">${btn("prevweek", "上一周", "arrow-left")}${btn("nextweek", "下一周", "arrow-right", "", offset === 0 ? "disabled" : "")}</div><section class="sheet"><h2>花园足迹</h2><p>完成 ${rec.length} 次活动 · 打卡 ${new Set(rec.map((x) => x.day)).size} 天 · 有效活动 ${duration(hours)}</p><p>${["独立完成", "提示后完成", "亲子共玩"].map((k) => `${k} ${rec.filter((x) => x.help === k).length} 次`).join("　")}</p></section>${aiReportSection(p, a, b, aiBusy)}<section class="sheet"><h2>在家也能玩</h2>${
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
