// Kid-friendly "拍课本问小芽" AI Learning Studio:
// Photo textbook vision -> Voice/text curiosity Q&A -> Sample treasure box -> Multimodal 3D/Animation -> Little Teacher & Fun Quiz.
import { esc, stages } from "./model.js";
import { btn, icon, title } from "./ui.js";
import { causeKinds, subjects } from "./lessons.js";
import { DEMO_TEXTBOOKS, SAMPLE_MULTIMODAL_PACKS, hasLocalAiKey, loadAiConfig } from "./ai.js";
import { renderMultimodalViewer } from "./multimodal.js";
import {
  CONFIDENCE_LABELS,
  analyzeKnowledgePoint,
  kidFriendlyStatus,
  stageKnowledgePoints,
  studioState,
} from "./mastery.js";
import { sproutBuddySvg } from "./buddy.js";
import { renderInquiryPanel } from "./live-panel.js";

const CURIOSITY_CHIPS = {
  garden: [
    "为什么雨后天上会有彩虹？",
    "过马路红绿灯为什么要变颜色？",
    "小种子喝了水是怎么长大的？",
  ],
  primary: [
    "为什么天会下雨？水蒸气看得见吗？",
    "分数是怎么平均分面包的？",
    "为什么雨后天上会出现七色彩虹？",
  ],
  junior: [
    "为什么插在水杯里的筷子看起来弯了？",
    "杠杆省力的秘密是什么？",
    "为什么雨后阳光能变出彩虹？",
  ],
  senior: [
    "平抛运动落地时间和初速度有关吗？",
    "正弦函数图像是怎么随参数变化的？",
    "白光色散背后的折射率规律是什么？",
  ],
};

function renderStarRow(stars = 0, max = 3) {
  const n = Math.max(0, Math.min(max, Number(stars) || 0));
  return `<span class="kid-stars" data-lit-stars="${n}" aria-label="小芽成长星级 ${n} 星">${Array.from({ length: max }, (_, i) =>
    `<span class="kid-star ${i < n ? "lit" : "unlit"}">${icon("star")}</span>`,
  ).join("")}</span>`;
}

function renderInlineVoiceBubble(voiceTip, target) {
  if (!voiceTip || voiceTip.target !== target || !voiceTip.text) return "";
  return `<div class="voice-inline-bubble" role="status">${icon(voiceTip.listening ? "mic" : "message-circle")}<span>${esc(voiceTip.text)}</span></div>`;
}

export function renderStudioHome(p, ui = {}) {
  const stageName = stages[p.stage]?.[0] || "探索";
  const demo = DEMO_TEXTBOOKS[p.stage] || DEMO_TEXTBOOKS.primary;
  const samplePack = SAMPLE_MULTIMODAL_PACKS[p.stage] || SAMPLE_MULTIMODAL_PACKS.primary;
  const kps = stageKnowledgePoints(p);
  const st = studioState(p);
  const aiReady = Boolean(ui.aiServerConfigured || hasLocalAiKey(loadAiConfig()));
  const stageSubjects = subjects[p.stage] || ["科学启蒙", "生活认知", "数感空间", "语言表达"];
  const busy = Boolean(ui.busy);
  const photoDraft = ui.photoDraft || null;
  const voiceState = ui.voiceState || { listening: false, target: "" };
  const voiceTip = ui.voiceTip || null;
  const chips = CURIOSITY_CHIPS[p.stage] || CURIOSITY_CHIPS.primary;

  const askListening = voiceState.listening && voiceState.target === "ask";
  const photoListening = voiceState.listening && voiceState.target === "photo";

  return `
    <div class="studio-wrap">
      ${
        ui.standalone
          ? title(
              "拍课本问小芽",
              `${stageName} · 拍课本问小芽`,
              "拍下课本或作业、按麦克风开口问，小芽变出动画、思维图解和 3D 模型陪你学！",
            )
          : ""
      }

      <section class="studio-buddy-welcome">
        <div class="adventure-buddy">${sproutBuddySvg(busy ? "curious" : "happy")}</div>
        <div>
          <b>${busy ? "小芽正在认真看图、搭 3D 积木和动画，请稍等几秒钟哦…" : `嗨，${esc(p.nick)}！今天遇到什么好奇的课本或题目啦？`}</b>
          <p>${
            aiReady
              ? "拍下课本页或不会的题目，小芽不会直接替你抄答案，而是先给你魔法线索、再变出 3D 动画讲透它！"
              : "点一下就能玩：点「试试拍课本示例」、好奇心提问卡片或「一键打开示范宝盒」，马上看动画和 3D 模型！"
          }</p>
        </div>
      </section>

      <section class="studio-entry-cards studio-entry-grid" aria-label="三大探索入口">
        <!-- 1. 拍课本 / 传作业图 -->
        <article class="sheet studio-entry-card card-photo">
          <div class="studio-card-head">
            <span class="studio-card-icon">${icon("camera")}</span>
            <div>
              <h2>拍课本 / 传作业图</h2>
              <small>拍下绘本、课本插图或不会的题，看图讲透</small>
            </div>
          </div>

          <div class="studio-photo-picker">
            <label class="btn primary studio-photo-label ${busy ? "is-disabled" : ""}">
              ${icon("camera")}<span>点这里拍课本 / 选照片</span>
              <input type="file" id="studioPhoto" class="sr-only" accept="image/*" capture="environment" ${busy ? "disabled" : ""}>
            </label>
            ${btn("studiophotodemo", "试试拍课本示例", "image", "", busy ? "disabled" : "")}
          </div>

          ${
            photoDraft
              ? `<form id="studioPhotoForm" class="studio-photo-preview-box">
                  <div class="studio-photo-thumb-row">
                    <img src="${esc(photoDraft.dataUrl)}" alt="已选择的课本照片缩略图">
                    <div>
                      <b>已选好照片啦！</b>
                      <small>${esc(photoDraft.name || "课本拍照")} · 可以直接让小芽看图，也能顺便问一句</small>
                      ${btn("studiophotoclear", "换一张照片", "rotate-ccw", "link")}
                    </div>
                  </div>
                  <div class="studio-voice-input-row">
                    <input name="question" id="studioPhotoQuestion" maxlength="200" value="${esc(ui.photoQuestion || "")}" placeholder="可选：指着这张图想问什么？" ${busy ? "disabled" : ""}>
                    ${btn(
                      "studiomic:photo",
                      photoListening ? "听写中…" : "语音问",
                      photoListening ? "mic-off" : "mic",
                      photoListening ? "chosen" : "",
                      busy ? "disabled" : "",
                    )}
                  </div>
                  ${renderInlineVoiceBubble(voiceTip, "photo")}
                  <button class="btn primary" ${busy ? "disabled" : ""}>${icon("wand-sparkles")}${busy ? "小芽正在看图变动画…" : "让小芽看图讲给我听"}</button>
                </form>`
              : `<p class="studio-card-hint">手边没有课本？直接点「试试拍课本示例」，一秒看小芽如何把《雨后彩虹》插图变成 3D 动画！</p>`
          }
        </article>

        <!-- 2. 开口问小芽 -->
        <article class="sheet studio-entry-card card-ask">
          <div class="studio-card-head">
            <span class="studio-card-icon">${icon("mic")}</span>
            <div>
              <h2>开口问小芽</h2>
              <small>按麦克风说话或点好奇心卡片，把问题变动画</small>
            </div>
          </div>

          <form id="studioQuickAskForm" class="studio-ask-form">
            <textarea name="question" id="studioAskInput" rows="2" maxlength="300" required placeholder="比如：为什么天会下雨？分数是怎么分面包的？" ${busy ? "disabled" : ""}>${esc(ui.askDraft || "")}</textarea>
            <div class="actions">
              ${btn(
                "studiomic:ask",
                askListening ? "正在听你说…点击完成" : "按麦克风说话",
                askListening ? "mic-off" : "mic",
                askListening ? "chosen" : "",
                busy ? "disabled" : "",
              )}
              <button class="btn primary" ${busy ? "disabled" : ""}>${icon("message-circle")}${busy ? "小芽思考中…" : "问问小芽"}</button>
            </div>
            ${renderInlineVoiceBubble(voiceTip, "ask")}
          </form>

          <div class="studio-curiosity-chips">
            <small>点一个好奇问题马上试试：</small>
            <div class="actions">
              ${chips.map((q) => btn(`studiocuriosity:${q}`, q, "sparkles", "chip-btn", busy ? "disabled" : "")).join("")}
            </div>
          </div>
        </article>

        <!-- 3. 一键打开示范宝盒 -->
        <article class="sheet studio-entry-card card-sample">
          <div class="studio-card-head">
            <span class="studio-card-icon">${icon("wand-sparkles")}</span>
            <div>
              <h2>一键打开示范宝盒</h2>
              <small>不用打字不用拍图，直接玩转精选 3D 与动画</small>
            </div>
          </div>
          <p class="studio-sample-desc">宝盒主题：<b>${esc(samplePack.packTitle)}</b>。${esc(samplePack.overview)}</p>
          <div class="actions">
            ${btn("studiosample", "一键打开示范宝盒", "wand-sparkles", "primary", busy ? "disabled" : "")}
          </div>
        </article>
      </section>

      <details class="sheet studio-advanced" ${ui.pdfPreview || ui.draftText ? "open" : ""}>
        <summary>${icon("book-open")} 粘贴课文段落或导入整本 PDF（家长 / 进阶）</summary>
        <form id="studioDecompose" class="studio-form">
          <div class="studio-upload-row">
            <label class="studio-file-drop">
              ${icon("upload")}<span>上传教材 PDF / TXT / MD</span>
              <input type="file" id="studioFile" class="sr-only" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" ${busy ? "disabled" : ""}>
            </label>
            ${
              ui.pdfPreview
                ? `<div class="studio-pdf-preview"><img src="${ui.pdfPreview.thumb}" alt="教材原页缩略图"><div><b>${esc(ui.pdfPreview.name)}</b><small>共 ${ui.pdfPreview.totalPages} 页 · 已提取第 ${ui.pdfPreview.page} 页文字</small></div></div>`
                : ""
            }
            ${btn("gate", aiReady ? "家长 AI 引擎设置" : "家长配置 Gemini 密钥", "settings", "quiet")}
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
          <label>教材正文内容（支持粘贴整段课文、概念讲义或笔记）
            <textarea name="text" rows="4" maxlength="4200" required placeholder="粘贴教材内容，小芽将自动拆解知识点，生成动态动画、知识图解、3D 交互模型与趣味闯关题…">${esc(ui.draftText || "")}</textarea>
          </label>
          <div class="actions">
            ${btn("studiofilldemo", "填入示例教材文本", "lightbulb")}
            <button class="btn primary" ${busy ? "disabled" : ""}>${icon("sparkles")}${busy ? "小芽正在拆解教材…" : "生成多模态动画与 3D 卡片"}</button>
          </div>
        </form>
      </details>

      <section class="sheet">
        <div class="an-sec-head">
          <h2>${icon("compass")} 我的发现宝盒（${kps.length} 个知识卡片）</h2>
          <div class="actions">
            ${btn("reading", "英语阅读小剧场", "book-open")}
            ${kps.length ? btn("studioverify", "混合趣味大闯关", "gamepad-2") : ""}
          </div>
        </div>
        ${
          kps.length
            ? `<div class="studio-kp-grid">
                ${kps
                  .map((kp) => {
                    const rep = analyzeKnowledgePoint(kp, st.attempts, st.feynman[kp.id] || []);
                    const kid = kidFriendlyStatus(rep);
                    return `
                      <article class="studio-kp-card tone-${kid.tone}">
                        <div class="an-kp-top">
                          <span><span class="subject-tag">${esc(kp.subject)}</span>${kp.fromPhoto ? `<span class="subject-tag">${icon("camera")} 识图</span>` : ""}<small class="muted">${esc(kp.topic)}</small></span>
                          <span class="kid-badge tone-${kid.tone}">${renderStarRow(kid.stars)} ${esc(kid.badge)}</span>
                        </div>
                        <h3>${esc(kp.title)}</h3>
                        <p class="studio-kp-sum">${esc(kp.summary)}</p>
                        <div class="studio-modal-tags">
                          <span>动画 ${kp.animation?.steps?.length || 3} 步</span>
                          <span>图解 ${kp.diagram?.nodes?.length || 4} 卡片</span>
                          <span>3D 模型 ${kp.scene3d?.objects?.length || 5} 零件</span>
                          <span>闯关 ${kp.questions?.length || 0} 题</span>
                        </div>
                        <div class="actions">
                          ${btn(`studioopenkp:${kp.id}`, "看动画与 3D", "sparkles", "primary")}
                          ${btn(`studioquizkp:${kp.id}:balanced`, "趣味闯关", "gamepad-2")}
                          ${btn(`studiodelkp:${kp.id}`, "收起", "rotate-ccw", "link")}
                        </div>
                      </article>`;
                  })
                  .join("")}
              </div>`
            : `<p class="study-empty">你的发现宝盒还是空的哦！点上面的「试试拍课本示例」或「一键打开示范宝盒」，马上收获第一张 3D 知识卡片吧！</p>`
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
  const kid = kidFriendlyStatus(report);
  const voiceState = ui.voiceState || { listening: false, target: "" };
  const voiceTip = ui.voiceTip || null;
  const feynmanListening = voiceState.listening && voiceState.target === "feynman";
  const tutorReplyText = kp.tutorReply || kp.photoReply || "";

  return `
    <div class="studio-wrap">
      <div class="actions kp-top-nav">
        ${btn(backAct, "返回拍课本问小芽", "arrow-left", "link")}
        ${btn(p.stage === "garden" ? "stickers" : "schooltab:medals", "去勋章花园", "medal", "link")}
      </div>

      ${title(`${esc(kp.subject)} · ${esc(kp.topic)}`, esc(kp.title), esc(kp.summary))}

      ${
        kp.sourceImage || tutorReplyText
          ? `<section class="sheet studio-photo-reply-card">
              <div class="studio-photo-reply-layout ${kp.sourceImage ? "has-photo" : ""}">
                ${
                  kp.sourceImage
                    ? `<figure class="kp-photo-figure">
                        <img class="kp-photo-thumb" src="${esc(kp.sourceImage)}" alt="我拍的课本原图：${esc(kp.title)}">
                        <figcaption>${icon("image")} 我拍的课本原图</figcaption>
                      </figure>`
                    : ""
                }
                <div class="studio-photo-reply-content">
                  <div class="studio-photo-reply-head">
                    <div class="adventure-buddy">${sproutBuddySvg("happy")}</div>
                    <div>
                      <span class="cap">${icon("camera")} 小芽看图启发线索</span>
                      ${tutorReplyText ? `<p class="studio-photo-reply-text">${esc(tutorReplyText)}</p>` : ""}
                      ${kp.photoFollowUp ? `<p class="studio-photo-followup">${icon("lightbulb")}<span><b>动脑小追问：</b>${esc(kp.photoFollowUp)}</span></p>` : ""}
                    </div>
                  </div>
                  <div class="actions">
                    ${btn("studiospeakreply", "听小芽读给我听", "volume-2", "primary")}
                  </div>
                </div>
              </div>
            </section>`
          : ""
      }

      <div class="studio-mastery-strip tone-${kid.tone}">
        <div>
          ${renderStarRow(kid.stars)}
          <b>小芽成长星级：${esc(kid.badge)}</b>
          ${report.attemptCount ? `<small>已挑战 ${report.attemptCount} 题 · 答对 ${report.correctCount} 题</small>` : ""}
        </div>
        <p>${esc(kid.encourage)}</p>
      </div>

      ${renderMultimodalViewer(kp, ui.mm)}

      ${renderInquiryPanel(p, kp, { compact: true })}

      <section class="sheet studio-quiz-launcher">
        <div class="an-sec-head">
          <h2>${icon("gamepad-2")} 趣味小闯关（试试看懂了没）</h2>
          <small>宝盒里已有 ${kp.questions?.length || 0} 道趣味闯关题</small>
        </div>
        <div class="actions">
          ${kp.questions?.length ? btn(`studioquizkp:${kp.id}:balanced`, `开始趣味闯关（${Math.min(5, kp.questions.length)} 题）`, "play", "primary") : ""}
          ${btn(`studiogenq:${kp.id}:balanced`, qBusy ? "小芽正在出新题…" : "让小芽再出 3 道新题", "sparkles", "", qBusy ? "disabled" : "")}
          ${btn(`studiogenq:${kp.id}:transfer`, qBusy ? "出题中…" : "换个生活场景考考我", "lightbulb", "", qBusy ? "disabled" : "")}
        </div>
      </section>

      <section class="sheet studio-feynman" id="littleTeacherBox">
        <div class="studio-feynman-head">
          <div class="adventure-buddy">${sproutBuddySvg("curious")}</div>
          <div>
            <h2>${icon("message-circle")} 我来当小老师 · 讲给小芽听</h2>
            <small>如果你能用自己的话把这个秘密讲明白，才是真正学会啦！按麦克风开口讲，或点下面的提示词开个头吧。</small>
          </div>
        </div>

        <div class="actions feynman-chips">
          ${[
            ["我觉得这是因为", "「我觉得这是因为……」"],
            ["举个例子，就像", "「举个例子，就像……」"],
            ["最需要注意的是", "「最需要注意的是……」"],
          ]
            .map(([prefix, label]) => btn(`feynmanchip:${prefix}`, label, "sparkles", "chip-btn", fBusy ? "disabled" : ""))
            .join("")}
        </div>

        <form id="feynmanForm" data-kp="${esc(kp.id)}">
          <textarea name="explanation" id="feynmanInput" rows="3" maxlength="800" required placeholder="嗨小芽，我来给你讲讲「${esc(kp.title)}」是怎么回事…" ${fBusy ? "disabled" : ""}>${esc(ui.feynmanDraft || "")}</textarea>
          <div class="actions">
            ${btn(
              "studiomic:feynman",
              feynmanListening ? "小芽正在听你讲…点击结束" : "按麦克风讲给小芽听",
              feynmanListening ? "mic-off" : "mic",
              feynmanListening ? "chosen" : "",
              fBusy ? "disabled" : "",
            )}
            <button class="btn primary" ${fBusy ? "disabled" : ""}>${icon("check")}${fBusy ? "小芽正在认真听并鼓掌…" : "讲好啦，请小芽听一听"}</button>
          </div>
          ${renderInlineVoiceBubble(voiceTip, "feynman")}
        </form>

        ${
          latestFeynman
            ? `<div class="ai-preview-box feynman-result-box">
                <div class="an-sec-head">
                  <b>${icon("award")} 小芽为小老师鼓掌：${latestFeynman.score >= 80 ? "闪亮金牌小讲师" : "棒棒见习小讲师"}（${latestFeynman.score} 分）</b>
                  ${btn("feynmanspeak", "听小芽点评", "volume-2")}
                </div>
                <p>${esc(latestFeynman.feedback)}</p>
                ${latestFeynman.grasped?.length ? `<small>${icon("check")} 你讲得超棒的地方：${latestFeynman.grasped.map(esc).join("；")}</small>` : ""}
                ${latestFeynman.missing?.length ? `<p class="cause-note">${icon("lightbulb")} 下次还可以补充这一句：${latestFeynman.missing.map(esc).join("；")}</p>` : ""}
              </div>`
            : ""
        }
      </section>
    </div>
  `;
}

export function renderStudioQuizView(p, quiz) {
  const backAct = quiz?.kpId ? `studioopenkp:${quiz.kpId}` : p.stage === "garden" ? "studio" : "schooltab:studio";
  if (!quiz || !quiz.items?.length) {
    return `<div class="studio-wrap"><div class="quiz-back-row">${btn(backAct, "返回拍课本问小芽", "arrow-left", "link")}</div><p class="study-empty">当前没有进行中的趣味闯关。</p></div>`;
  }

  if (quiz.done) {
    const right = quiz.results.filter((r) => r.correct).length;
    const total = quiz.items.length;
    const ratio = right / Math.max(1, total);
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
    const st = studioState(p);
    const kp = quiz.kpId ? st.points.find((x) => x.id === quiz.kpId) : null;
    const rep = kp ? analyzeKnowledgePoint(kp, st.attempts, st.feynman[kp.id] || []) : null;
    const kid = rep ? kidFriendlyStatus(rep) : null;
    const cheerLine =
      stars === 3
        ? "哇！三颗金星全部点亮啦！这组闯关你完成得又稳又准！"
        : stars === 2
          ? "做得真棒！点亮了两颗成长金星，看看下面小芽的提示会更厉害哦！"
          : "勇敢尝试就是最棒的开始！点亮第一颗萌芽金星，回看一遍 3D 动画再战一局吧！";
    const subEncourage =
      stars === 3
        ? "你已经把这个知识卡片里的关键规律吃透啦，快去勋章花园看看新收获吧！"
        : kid
          ? kid.encourage
          : "";

    return `
      <div class="studio-wrap">
        <div class="quiz-back-row">${btn(backAct, kp ? `回到「${esc(kp.title)}」` : "返回拍课本问小芽", "arrow-left", "link")}</div>
        ${title("趣味闯关完成", `答对 ${right} / ${total} 题`, quiz.title)}

        <section class="sheet studio-quiz-summary kid-quiz-celebrate">
          <div class="kid-celebrate-hero">
            <div class="adventure-buddy">${sproutBuddySvg(stars >= 2 ? "proud" : "happy")}</div>
            <div>
              <div class="kid-celebrate-stars"><span>小芽成长星级 · ${stars} 颗星</span>${renderStarRow(stars, 3)}</div>
              <h2>${esc(cheerLine)}</h2>
              ${quiz.earnedSeeds ? `<p class="seed-win-line">${icon("bean")} 今日闯关奖励：收获 <b>${quiz.earnedSeeds}</b> 颗小种子！</p>` : ""}
              ${subEncourage ? `<p class="muted">${esc(subEncourage)}</p>` : ""}
            </div>
          </div>
          <div class="actions">
            ${kp ? btn(`studioopenkp:${kp.id}`, "回看动画与 3D 模型", "sparkles", "primary") : ""}
            ${kp ? btn(`studiogenq:${kp.id}:transfer`, "换一组新题再玩一局", "rotate-ccw") : ""}
            ${btn(p.stage === "garden" ? "stickers" : "schooltab:medals", "去勋章花园换贴纸", "medal")}
          </div>
        </section>

        <section class="sheet">
          <h2>${icon("book-open")} 和小芽一起看看每道题的小秘密</h2>
          ${quiz.items
            .map((q, i) => {
              const r = quiz.results[i];
              return `
                <article class="study-entry">
                  <small><span class="subject-tag">${esc(q.dimension)}</span> ${r.correct ? "答对啦" : "小芽陪你再看一眼"} · 把握度：${CONFIDENCE_LABELS[r.confidence] || "我想试一试"}${r.usedHint ? " · 看了小提示" : ""}</small>
                  <h3>${esc(q.stem)}</h3>
                  <p>你的选择：${esc(q.options[r.answer])} ｜ 正确答案：${esc(q.options[q.correctIndex])}</p>
                  <p>${esc(q.explanation)}</p>
                  ${!r.correct && r.cause ? `<p class="cause-note">${icon("lightbulb")} 小芽贴心提醒：<b>${esc(r.cause)}</b>（${esc(causeKinds[r.cause] || "")}）</p>` : ""}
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
    <div class="studio-wrap studio-quiz-active">
      <div class="quiz-back-row">${btn(backAct, "先不闯关，回去看动画", "arrow-left", "link")}</div>
      ${title("趣味闯关", `第 ${quiz.step + 1} / ${quiz.items.length} 关`, quiz.title)}
      <div class="challenge-dots">${dots}</div>
      <section class="sheet study-question challenge-card">
        <div class="an-kp-top">
          <span><span class="subject-tag">${esc(q.dimension)}</span><span class="subject-tag">${esc(q.difficulty)}</span></span>
          ${!answered ? btn("sqhint", quiz.hintShown ? "已打开小芽锦囊" : "打开小芽提示锦囊", "lightbulb", "quiet", quiz.hintShown ? "disabled" : "") : ""}
        </div>
        <h2>${esc(q.stem)}</h2>
        ${quiz.hintShown ? `<p class="cause-note">${icon("lightbulb")} 小芽提示锦囊：${esc(q.hint)}</p>` : ""}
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
                <span>选一选你现在的把握度（选哪个都不会扣分哦）：</span>
                <div class="actions">
                  ${Object.entries(CONFIDENCE_LABELS)
                    .map(([k, label]) =>
                      btn(`sqconf:${k}`, label, null, quiz.confidence === k ? "chosen" : "", `aria-pressed="${quiz.confidence === k}"`),
                    )
                    .join("")}
                </div>
              </div>
              <div class="actions">
                ${btn("sqsubmit", "选好啦，看看对不对", "check", "primary", quiz.selection == null ? "disabled" : "")}
              </div>`
            : `<div class="study-feedback" role="status" tabindex="-1">
                <b>${answered.correct ? (answered.confidence === "guess" ? "哇，猜对啦！顺便看一眼下面的小道理就真的变成你的本领啦！" : "答对啦！给你点个大大的赞！") : "没关系，正好发现了一个有趣的小秘密！"}</b>
                <p>${answered.correct ? "" : `正确答案是：${esc(q.options[q.correctIndex])}。`}${esc(q.explanation)}</p>
                ${!answered.correct && answered.cause ? `<p class="cause-note">${icon("lightbulb")} 小芽小提醒：${esc(answered.cause)} — ${esc(causeKinds[answered.cause] || "")}</p>` : ""}
              </div>
              <div class="actions">${btn("sqnext", quiz.step + 1 < quiz.items.length ? "下一关" : "看看我的成长星级", "arrow-right", "primary")}</div>`
        }
      </section>
    </div>
  `;
}
