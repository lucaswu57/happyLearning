// Unified AI Self-Study Studio: Textbook Decomposition -> Multimodal Learning -> Targeted AI Quiz -> Feynman & True Mastery.
import { esc, stages } from "./model.js";
import { btn, icon, title } from "./ui.js";
import { causeKinds, subjects } from "./lessons.js";
import { DEMO_TEXTBOOKS, SAMPLE_MULTIMODAL_PACKS, hasLocalAiKey, loadAiConfig } from "./ai.js";
import { renderMultimodalViewer } from "./multimodal.js";
import { CONFIDENCE_LABELS, analyzeKnowledgePoint, stageKnowledgePoints, studioState } from "./mastery.js";

export function renderStudioHome(p, ui = {}) {
  const stageName = stages[p.stage]?.[0] || "全学段";
  const demo = DEMO_TEXTBOOKS[p.stage] || DEMO_TEXTBOOKS.primary;
  const samplePack = SAMPLE_MULTIMODAL_PACKS[p.stage] || SAMPLE_MULTIMODAL_PACKS.primary;
  const kps = stageKnowledgePoints(p);
  const st = studioState(p);
  const aiReady = Boolean(ui.aiServerConfigured || hasLocalAiKey(loadAiConfig()));
  const stageSubjects = subjects[p.stage] || ["科学启蒙", "生活认知", "数感空间", "语言表达"];
  const busy = Boolean(ui.busy);

  return `
    <div class="studio-wrap">
      ${ui.standalone ? title("AI MULTIMODAL STUDIO / AI 教材拆解工坊", `${stageName} · 多模态 AI 自学工坊`, "导入教材 → AI 自动拆解知识点 → 动画/图解/3D直观理解 → 专项出题 → 真实掌握验证") : ""}

      <section class="sheet studio-hero">
        <div class="studio-hero-top">
          <div>
            <h2>${icon("sparkles")} 教材智能拆解（支持 PDF / 文本 / 一键示范）</h2>
            <small>${aiReady ? "Google Gemini AI 引擎已就绪：支持将任意教材章节实时拆解为多模态知识点、3D 模型与变式题。" : "当前为离线示范模式：可直接点「一键加载示范包」体验全流程，或在「家长空间 → AI 引擎」配置 Gemini 密钥解锁任意教材拆解。"}</small>
          </div>
          <div class="actions">
            ${btn("studiosample", `一键加载示范包：${esc(samplePack.packTitle.slice(0, 14))}`, "sparkles", "primary")}
            ${btn("gate", aiReady ? "AI 引擎设置" : "配置 Gemini 密钥", "settings")}
          </div>
        </div>

        <form id="studioDecompose" class="studio-form">
          <div class="studio-upload-row">
            <label class="studio-file-drop">
              ${icon("upload")} 上传教材 PDF / TXT / MD
              <input type="file" id="studioFile" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" ${busy ? "disabled" : ""}>
            </label>
            ${
              ui.pdfPreview
                ? `<div class="studio-pdf-preview"><img src="${ui.pdfPreview.thumb}" alt="教材原页缩略图"><div><b>${esc(ui.pdfPreview.name)}</b><small>共 ${ui.pdfPreview.totalPages} 页 · 已提取第 ${ui.pdfPreview.page} 页文字</small></div></div>`
                : ""
            }
          </div>
          <div class="row">
            <label>教材 / 章节标题
              <input name="title" maxlength="60" required value="${esc(ui.draftTitle || "")}" placeholder="${esc(demo.title)}">
            </label>
            <label>所属学科
              <select name="subject">
                ${stageSubjects.map((s) => `<option value="${esc(s)}" ${ui.draftSubject === s ? "selected" : ""}>${esc(s)}</option>`).join("")}
              </select>
            </label>
          </div>
          <label>教材正文内容（支持直接粘贴整段课文、概念讲义或笔记）
            <textarea name="text" rows="5" maxlength="4200" required placeholder="粘贴教材内容，AI 将自动拆解知识点，生成动态动画、思维导图图解、3D 交互模型与多维检验题…">${esc(ui.draftText || "")}</textarea>
          </label>
          <div class="actions">
            ${btn("studiofilldemo", "填入示例教材文本", "lightbulb")}
            <button class="btn primary" ${busy ? "disabled" : ""}>${icon("sparkles")}${busy ? "Gemini AI 正在多模态拆解教材…" : "Gemini AI 智能拆解为多模态知识点"}</button>
          </div>
        </form>
      </section>

      <section class="sheet">
        <div class="an-sec-head">
          <h2>${icon("book-open")} 已拆解知识点库（${kps.length} 个）</h2>
          <div class="actions">
            ${kps.length ? btn("studioverify", "真实掌握防伪综合测验", "shield-check") : ""}
            ${btn(p.stage === "garden" ? "analytics" : "schooltab:analytics", "查看详细学情分析", "notebook")}
          </div>
        </div>
        ${
          kps.length
            ? `<div class="studio-kp-grid">
                ${kps
                  .map((kp) => {
                    const rep = analyzeKnowledgePoint(kp, st.attempts, st.feynman[kp.id] || []);
                    return `
                      <article class="studio-kp-card tone-${rep.statusTone}">
                        <div class="an-kp-top">
                          <span><span class="subject-tag">${esc(kp.subject)}</span><small class="muted">${esc(kp.topic)} · ${esc(kp.difficulty)}</small></span>
                          <span class="an-status tone-${rep.statusTone}">${esc(rep.status)}</span>
                        </div>
                        <h3>${esc(kp.title)}</h3>
                        <p class="studio-kp-sum">${esc(kp.summary)}</p>
                        <div class="studio-modal-tags">
                          <span>动画 ${kp.animation?.steps?.length || 3} 步</span>
                          <span>图解 ${kp.diagram?.nodes?.length || 4} 节点</span>
                          <span>3D 模型 ${kp.scene3d?.objects?.length || 5} 构件</span>
                          <span>题库 ${kp.questions?.length || 0} 题</span>
                        </div>
                        <div class="an-dual-bars">
                          <div><small>真实掌握 ${rep.trueMasteryScore} 分 · 表面正确 ${rep.rawAccuracy}%</small><div class="an-mini-track real"><span style="width:${rep.trueMasteryScore}%"></span></div></div>
                        </div>
                        <div class="actions">
                          ${btn(`studioopenkp:${kp.id}`, "多模态直观学习", "sparkles", "primary")}
                          ${btn(`studioquizkp:${kp.id}:balanced`, "专项测验", "pencil")}
                          ${btn(`studiodelkp:${kp.id}`, "移除", "rotate-ccw", "link")}
                        </div>
                      </article>`;
                  })
                  .join("")}
              </div>`
            : `<p class="study-empty">还没有拆解的教材知识点。点上方「一键加载示范包」立刻体验动画 + 图解 + 3D + 真实掌握验证，或粘贴你的教材让 DeepSeek 拆解！</p>`
        }
      </section>
    </div>
  `;
}

export function renderKnowledgePointView(p, kp, report, ui = {}) {
  const st = studioState(p);
  const feynmanLogs = st.feynman[kp.id] || [];
  const latestFeynman = feynmanLogs.at(-1);
  const qBusy = Boolean(ui.quizGenBusy);
  const fBusy = Boolean(ui.feynmanBusy);
  const backAct = p.stage === "garden" ? "studio" : "schooltab:studio";

  return `
    <div class="studio-wrap">
      <div class="actions">
        ${btn(backAct, "返回 AI 教材工坊", "arrow-left", "link")}
        ${btn(p.stage === "garden" ? "analytics" : "schooltab:analytics", "查看详细学情分析", "notebook", "link")}
      </div>

      ${title(
        `${esc(kp.subject)} · ${esc(kp.topic)} / ${esc(kp.difficulty)}`,
        esc(kp.title),
        esc(kp.summary),
      )}

      <div class="studio-mastery-strip tone-${report.statusTone}">
        <div>
          <span class="an-status tone-${report.statusTone}">${esc(report.status)}</span>
          <b>真实掌握分：${report.trueMasteryScore} / 100</b>
          <small>表面正确率 ${report.rawAccuracy}% · 独立答对 ${report.independentCorrect} 次 · 记忆留存 ${report.retention}%</small>
        </div>
        <p>${esc(report.pseudoMasteryFlags[0] || report.recommendation)}</p>
      </div>

      ${renderMultimodalViewer(kp, ui.mm)}

      <section class="sheet studio-quiz-launcher">
        <div class="an-sec-head">
          <h2>${icon("pencil")} 按本知识点 AI 自动出题 & 真实掌握检验</h2>
          <small>已有 ${kp.questions?.length || 0} 道多维度题目（覆盖概念理解 / 应用迁移 / 易错辨析）</small>
        </div>
        <div class="studio-dim-pills">
          ${Object.entries(report.dimensions)
            .map(
              ([dim, stat]) =>
                `<span class="studio-dim-pill">${esc(dim)}：<b>${stat.total ? `${stat.correct}/${stat.total} (${stat.rate}%)` : "待测"}</b></span>`,
            )
            .join("")}
        </div>
        <div class="actions">
          ${kp.questions?.length ? btn(`studioquizkp:${kp.id}:balanced`, `立即自测（${Math.min(5, kp.questions.length)} 题）`, "play", "primary") : ""}
          ${btn(`studiogenq:${kp.id}:balanced`, qBusy ? "Gemini AI 正在命题…" : "AI 生成 3 道均衡检验题", "sparkles", "", qBusy ? "disabled" : "")}
          ${btn(`studiogenq:${kp.id}:transfer`, qBusy ? "命题中…" : "AI 生成变式迁移题", "lightbulb", "", qBusy ? "disabled" : "")}
          ${btn(`studiogenq:${kp.id}:verify`, qBusy ? "命题中…" : "AI 生成防伪复测题", "shield-check", "", qBusy ? "disabled" : "")}
        </div>
      </section>

      <section class="sheet studio-feynman">
        <h2>${icon("users")} 费曼自述检验（验证是否真的懂了）</h2>
        <small>真正的掌握不是选对 ABCD，而是能用自己的话把道理讲清楚。写下你的理解，AI 将检查核心因果并更新真实掌握分。</small>
        <form id="feynmanForm" data-kp="${esc(kp.id)}">
          <textarea name="explanation" rows="3" maxlength="800" required placeholder="试着用自己的话讲一讲「${esc(kp.title)}」的核心原理，并举一个例子…" ${fBusy ? "disabled" : ""}></textarea>
          <div class="actions">
            <button class="btn primary" ${fBusy ? "disabled" : ""}>${icon("check")}${fBusy ? "AI 正在批改你的讲解…" : "提交费曼自述检验"}</button>
          </div>
        </form>
        ${
          latestFeynman
            ? `<div class="ai-preview-box">
                <b>${icon("sparkles")} 最近费曼评测：${latestFeynman.score} 分 · ${esc(latestFeynman.verdict)}</b>
                <p>${esc(latestFeynman.feedback)}</p>
                ${latestFeynman.grasped?.length ? `<small>已讲透：${latestFeynman.grasped.map(esc).join("；")}</small>` : ""}
                ${latestFeynman.missing?.length ? `<p class="cause-note">${icon("lightbulb")} 尚需补强：${latestFeynman.missing.map(esc).join("；")}</p>` : ""}
              </div>`
            : ""
        }
      </section>

      ${
        report.pseudoMasteryFlags.length
          ? `<section class="sheet an-alert-box">
              <h2>${icon("shield-check")} 伪掌握风险明细</h2>
              <ul>${report.pseudoMasteryFlags.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
            </section>`
          : ""
      }
    </div>
  `;
}

export function renderStudioQuizView(p, quiz) {
  const backAct = quiz.kpId ? `studioopenkp:${quiz.kpId}` : p.stage === "garden" ? "studio" : "schooltab:studio";
  if (!quiz || !quiz.items?.length) {
    return `<div class="studio-wrap">${btn(backAct, "返回工坊", "arrow-left", "link")}<p class="study-empty">当前没有进行中的测验。</p></div>`;
  }

  if (quiz.done) {
    const right = quiz.results.filter((r) => r.correct).length;
    const guessedRight = quiz.results.filter((r) => r.correct && r.confidence === "guess").length;
    const overconfidentWrong = quiz.results.filter((r) => !r.correct && r.confidence === "sure").length;
    const st = studioState(p);
    const kp = quiz.kpId ? st.points.find((x) => x.id === quiz.kpId) : null;
    const rep = kp ? analyzeKnowledgePoint(kp, st.attempts, st.feynman[kp.id] || []) : null;

    return `
      <div class="studio-wrap">
        ${btn(backAct, kp ? `回到「${esc(kp.title)}」` : "返回 AI 工坊", "arrow-left", "link")}
        ${title("MASTERY ASSESSMENT / 真实掌握检验结果", `答对 ${right} / ${quiz.items.length} 题`, quiz.title)}

        <section class="sheet studio-quiz-summary">
          <div class="an-kpi-grid">
            <article class="an-kpi">
              <small>本次表面正确率</small>
              <strong>${Math.round((right / quiz.items.length) * 100)}<span>%</span></strong>
              <em>平均每题耗时 ${Math.round(quiz.results.reduce((s, r) => s + r.durationMs, 0) / Math.max(1, quiz.results.length) / 1000)} 秒</em>
            </article>
            ${
              rep
                ? `<article class="an-kpi ${rep.statusTone === "verified" ? "verified" : rep.statusTone === "warn" ? "warn" : ""}">
                    <small>最新真实掌握判定</small>
                    <strong>${rep.trueMasteryScore}<span>分</span></strong>
                    <em>判定：${esc(rep.status)}</em>
                  </article>`
                : ""
            }
            <article class="an-kpi ${guessedRight || overconfidentWrong ? "warn" : ""}">
              <small>防伪校准信号</small>
              <strong>${guessedRight + overconfidentWrong}<span>条预警</span></strong>
              <em>靠猜答对 ${guessedRight} 题 · 过度自信答错 ${overconfidentWrong} 题</em>
            </article>
          </div>
          ${rep ? `<p class="studio-verdict-line">${icon("lightbulb")} <b>诊断建议：</b>${esc(rep.pseudoMasteryFlags[0] || rep.recommendation)}</p>` : ""}
          <div class="actions">
            ${btn(p.stage === "garden" ? "analytics" : "schooltab:analytics", "查看详细数据分析大屏", "notebook", "primary")}
            ${kp ? btn(`studioopenkp:${kp.id}`, "回多模态视图复盘（动画/3D/图解）", "sparkles") : ""}
            ${kp ? btn(`studiogenq:${kp.id}:verify`, "AI 生成新变式复测", "rotate-ccw") : ""}
          </div>
        </section>

        <section class="sheet">
          <h2>逐题作答与归因复盘</h2>
          ${quiz.items
            .map((q, i) => {
              const r = quiz.results[i];
              return `
                <article class="study-entry">
                  <small><span class="subject-tag">${esc(q.dimension)}</span> ${esc(q.difficulty)} · ${r.correct ? "答对" : "答错"} · 自信度：${CONFIDENCE_LABELS[r.confidence] || "未选"} · 用时 ${Math.max(1, Math.round(r.durationMs / 1000))} 秒${r.usedHint ? " · 使用了提示" : ""}</small>
                  <h3>${esc(q.stem)}</h3>
                  <p>你的选择：${esc(q.options[r.answer])} ｜ 正确答案：${esc(q.options[q.correctIndex])}</p>
                  <p>${esc(q.explanation)}</p>
                  ${!r.correct && r.cause ? `<p class="cause-note">${icon("lightbulb")} 错因归因：<b>${esc(r.cause)}</b>（${esc(causeKinds[r.cause] || "")}）</p>` : ""}
                </article>`;
            })
            .join("")}
        </section>
      </div>
    `;
  }

  const q = quiz.items[quiz.step];
  const answered = quiz.results[quiz.step];
  const dots = quiz.items
    .map((_, i) => `<span class="${i < quiz.step || (answered && i === quiz.step) ? (quiz.results[i]?.correct ? "ok" : "miss") : i === quiz.step ? "now" : ""}"></span>`)
    .join("");

  return `
    <div class="studio-wrap">
      ${btn(backAct, "退出测验", "arrow-left", "link")}
      ${title(`真实掌握检验 · ${esc(q.dimension)}`, `第 ${quiz.step + 1} / ${quiz.items.length} 题`, quiz.title)}
      <div class="challenge-dots">${dots}</div>
      <section class="sheet study-question challenge-card">
        <div class="an-kp-top">
          <span><span class="subject-tag">${esc(q.dimension)}</span><span class="subject-tag">${esc(q.difficulty)}</span></span>
          ${!answered ? btn("sqhint", quiz.hintShown ? "已查看引导提示" : "需要引导提示", "lightbulb", "quiet", quiz.hintShown ? "disabled" : "") : ""}
        </div>
        <h2>${esc(q.stem)}</h2>
        ${quiz.hintShown ? `<p class="cause-note">${icon("lightbulb")} 引导提示：${esc(q.hint)}</p>` : ""}
        <div class="study-options">
          ${q.options
            .map((opt, i) =>
              btn(
                `sqpick:${i}`,
                esc(opt),
                quiz.selection === i ? "circle-dot" : "circle",
                quiz.selection === i ? "chosen" : "",
                `aria-pressed="${quiz.selection === i}" ${answered ? "disabled" : ""}`,
              ),
            )
            .join("")}
        </div>
        ${
          !answered
            ? `<div class="studio-confidence">
                <span>答题前诚实自评把握度（帮助 AI 识别是否真实掌握）：</span>
                <div class="actions">
                  ${Object.entries(CONFIDENCE_LABELS)
                    .map(([k, label]) =>
                      btn(`sqconf:${k}`, label, null, quiz.confidence === k ? "chosen" : "", `aria-pressed="${quiz.confidence === k}"`),
                    )
                    .join("")}
                </div>
              </div>
              <div class="actions">
                ${btn("sqsubmit", "确认提交本题", "check", "primary", quiz.selection == null ? "disabled" : "")}
              </div>`
            : `<div class="study-feedback" role="status" tabindex="-1">
                <b>${answered.correct ? (answered.confidence === "guess" ? "答对了（系统已标记：靠猜答对，建议变式复测）" : "答对了！") : "本题未答对，正好定位到盲区"}</b>
                <p>${answered.correct ? "" : `正确答案：${esc(q.options[q.correctIndex])}。`}${esc(q.explanation)}</p>
                ${!answered.correct && answered.cause ? `<p class="cause-note">${icon("lightbulb")} 错因归因：${esc(answered.cause)} — ${esc(causeKinds[answered.cause] || "")}</p>` : ""}
              </div>
              <div class="actions">${btn("sqnext", quiz.step + 1 < quiz.items.length ? "下一题" : "查看真实掌握诊断报告", "arrow-right", "primary")}</div>`
        }
      </section>
    </div>
  `;
}
