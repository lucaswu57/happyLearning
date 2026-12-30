// Browser UI shell for Multimodal Knowledge Viewer (delegates pure SVG builders to multimodal-core.js).
import { esc } from "./model.js";
import { btn, icon } from "./ui.js";
import { defaultScene3D, mountScene3D } from "./visual3d.js";
import {
  renderAnimationSvg,
  renderConceptDiagramSvg,
  lessonToKnowledgePoint,
} from "./multimodal-core.js";

export { renderAnimationSvg, renderConceptDiagramSvg, lessonToKnowledgePoint };

export function renderMultimodalViewer(kp, uiState = {}) {
  const mode = uiState.mode || "animation";
  const animStep = uiState.animStep || 0;
  const animPlaying = Boolean(uiState.animPlaying);
  const selectedNodeId = uiState.selectedNodeId || kp.diagram?.nodes?.[0]?.id || "";
  const selectedNode = kp.diagram?.nodes?.find((n) => n.id === selectedNodeId) || kp.diagram?.nodes?.[0];
  const tutorHistory = uiState.tutorHistory || [];
  const tutorBusy = Boolean(uiState.tutorBusy);

  const tabs = [
    ["animation", "play", "动态动画"],
    ["diagram", "map", "知识图解"],
    ["3d", "sparkles", "3D 交互模型"],
    ["tutor", "volume-2", "语音精讲与 AI 追问"],
  ];

  let stageHtml = "";
  if (mode === "animation") {
    const steps = kp.animation?.steps || [];
    const cur = steps[animStep] || steps[0];
    stageHtml = `
      <div class="mm-panel">
        <div class="mm-anim-wrap">${renderAnimationSvg(kp, animStep)}</div>
        <div class="mm-step-bar">
          ${btn("mmanimtoggle", animPlaying ? "暂停动画" : "自动播放", animPlaying ? "pause" : "play", "primary")}
          ${btn("mmanimprev", "上一步", "arrow-left", "", animStep <= 0 ? "disabled" : "")}
          ${btn("mmanimnext", "下一步", "arrow-right", "", animStep >= steps.length - 1 ? "disabled" : "")}
          ${btn("mmspeak", "语音讲解本步", "volume-2")}
        </div>
        <div class="mm-step-pills">
          ${steps.map((st, i) => btn(`mmanimstep:${i}`, `${i + 1}. ${esc(st.title)}`, null, i === animStep ? "chosen" : "")).join("")}
        </div>
        ${cur ? `<div class="mm-step-detail"><b>${esc(cur.title)}</b><p>${esc(cur.caption)}</p></div>` : ""}
      </div>
    `;
  } else if (mode === "diagram") {
    stageHtml = `
      <div class="mm-panel">
        <div class="mm-diag-wrap">${renderConceptDiagramSvg(kp, selectedNodeId)}</div>
        <div class="actions">
          ${btn("mmdiagexport", "导出高清图解 PNG", "upload")}
          ${btn("mmspeak", "朗读选中节点", "volume-2")}
        </div>
        ${selectedNode ? `<div class="mm-node-detail"><span class="mm-role-chip">${esc(selectedNode.role)}</span><b>${esc(selectedNode.label)}</b><p>${esc(selectedNode.detail)}</p></div>` : ""}
      </div>
    `;
  } else if (mode === "3d") {
    stageHtml = `
      <div class="mm-panel">
        <div class="mm-3d-host" data-kp-3d="${esc(kp.id)}"></div>
      </div>
    `;
  } else {
    stageHtml = `
      <div class="mm-panel mm-tutor-panel">
        <div class="mm-knowledge-summary">
          <div class="mm-sum-card">
            <h3>${icon("lightbulb")} 一句话讲透本质</h3>
            <p>${esc(kp.summary)}</p>
          </div>
          <div class="mm-sum-card">
            <h3>${icon("sprout")} 生活直观类比</h3>
            <p>${esc(kp.analogy)}</p>
          </div>
          ${kp.keyFormula ? `<div class="mm-sum-card formula"><h3>${icon("sparkles")} 核心公式 / 口诀</h3><p><b>${esc(kp.keyFormula)}</b></p></div>` : ""}
          ${kp.pitfalls?.length ? `<div class="mm-sum-card pitfall"><h3>${icon("shield-check")} 易错避坑提示</h3><ul>${kp.pitfalls.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
        </div>
        <div class="actions">${btn("mmspeakall", "完整语音朗读精讲", "volume-2", "primary")}</div>
        <div class="mm-tutor-box">
          <h3>${icon("sparkles")} AI 启发式助教追问</h3>
          <div class="actions mm-quick-qs">
            ${["用生活例子再讲一遍", "这个知识点考试最容易怎么挖坑？", "为什么会这样？讲讲背后因果"].map((q) => btn(`mmquickask:${q}`, q, "lightbulb")).join("")}
          </div>
          <form id="mmTutorForm" class="mm-tutor-form">
            <input name="question" maxlength="200" placeholder="输入你不理解的地方，让 AI 助教一步步讲透…" required ${tutorBusy ? "disabled" : ""}>
            <button class="btn primary" ${tutorBusy ? "disabled" : ""}>${tutorBusy ? "思考中…" : "向 AI 提问"}</button>
          </form>
          ${tutorHistory.length ? `<div class="mm-chat-list">${tutorHistory.map((m) => `<article class="mm-chat-item"><p class="mm-chat-q"><b>问：</b>${esc(m.q)}</p><p class="mm-chat-a"><b>AI 助教：</b>${esc(m.answer)}</p>${m.followUp ? `<small>${icon("lightbulb")} 启发思考：${esc(m.followUp)}</small>` : ""}</article>`).join("")}</div>` : '<p class="muted">还没有提问。点击上方快捷问题或输入自己的疑惑即可开始互动。</p>'}
        </div>
      </div>
    `;
  }

  return `
    <section class="mm-viewer">
      <div class="mm-tabs" role="tablist">
        ${tabs.map(([k, ic, label]) => btn(`mmmode:${k}`, label, ic, mode === k ? "chosen" : "", `role="tab" aria-selected="${mode === k}"`)).join("")}
      </div>
      ${stageHtml}
    </section>
  `;
}

export function mountMultimodal3D(rootEl, kp, reducedMotion = false, onInteract = null) {
  const host = rootEl?.querySelector(".mm-3d-host");
  if (!host || !kp) return () => {};
  const scene = kp.scene3d?.objects?.length ? kp.scene3d : defaultScene3D(`${kp.title} ${kp.subject}`, kp.stage);
  return mountScene3D(host, scene, { fallbackTitle: kp.title, reducedMotion, onInteract });
}

export function downloadDiagramPng(svgEl, filename = "knowledge-diagram.png") {
  if (!svgEl || typeof document === "undefined") return;
  const serialized = new XMLSerializer().serializeToString(svgEl);
  const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 700;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fffdf6";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const a = document.createElement("a");
    a.download = filename;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}
