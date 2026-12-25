// Pure, browser/Node-compatible multimodal SVG & knowledge-point transformation utilities.
import { defaultScene3D } from "./visual3d.js";

const ROLE_COLORS = {
  原理: { fill: "#e4f0e7", stroke: "#4f8564", text: "#264d36" },
  条件: { fill: "#e1edf5", stroke: "#4c7d9e", text: "#24475e" },
  案例: { fill: "#fbf0d8", stroke: "#c9953e", text: "#664917" },
  易错: { fill: "#fae3dc", stroke: "#c96a53", text: "#6f3122" },
  结论: { fill: "#ebe6f6", stroke: "#6c5ea3", text: "#382f5e" },
};

function svgEsc(v) {
  return String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

function wrapText(str, maxPerLine = 12) {
  const s = String(str || "").trim();
  if (s.length <= maxPerLine) return [s];
  const splitIdx = s.slice(0, maxPerLine + 1).search(/[·，、/\s][^·，、/\s]*$/);
  if (splitIdx >= 3 && splitIdx <= maxPerLine) {
    const first = s.slice(0, splitIdx + 1).trim();
    const rest = s.slice(splitIdx + 1).trim();
    return [first, rest.length > maxPerLine ? `${rest.slice(0, maxPerLine - 1)}…` : rest];
  }
  return [s.slice(0, maxPerLine), s.slice(maxPerLine, maxPerLine * 2) + (s.length > maxPerLine * 2 ? "…" : "")];
}

export function renderAnimationSvg(kp, stepIndex = 0) {
  const steps = kp.animation?.steps || [];
  const idx = Math.max(0, Math.min(Math.max(0, steps.length - 1), stepIndex));
  const cur = steps[idx] || { title: kp.title, caption: kp.summary, visualTag: "核心原理", metric: "" };
  const archetype = kp.animation?.archetype || "flow";
  const progress = steps.length > 1 ? idx / (steps.length - 1) : 1;

  let sceneBody = "";
  if (archetype === "cycle") {
    const cx = 300, cy = 122, r = 74;
    const count = Math.max(3, steps.length);
    const nodes = steps.map((st, i) => {
      const ang = -Math.PI / 2 + (i / count) * Math.PI * 2;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      const active = i === idx;
      const tagLines = wrapText(st.visualTag, 6);
      return `
        <g class="mm-anim-node ${active ? "is-active" : ""}">
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${active ? 32 : 24}" fill="${active ? "#f2bd5b" : "#fffdf5"}" stroke="${active ? "#b96a38" : "#6c8f7d"}" stroke-width="${active ? 3 : 2}"/>
          ${tagLines
            .map(
              (ln, li) =>
                `<text x="${x.toFixed(1)}" y="${(y + (tagLines.length === 1 ? 4 : li === 0 ? -2 : 11)).toFixed(1)}" text-anchor="middle" font-size="${active ? 11 : 10}" font-weight="700" fill="#29403a">${svgEsc(ln)}</text>`,
            )
            .join("")}
        </g>`;
    }).join("");
    const activeAng = -Math.PI / 2 + (idx / count) * Math.PI * 2;
    const ox = cx + Math.cos(activeAng) * (r + 38);
    const oy = cy + Math.sin(activeAng) * (r + 38);
    sceneBody = `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#8ab09d" stroke-width="3" stroke-dasharray="8 6" class="mm-spin-ring"/>
      <circle cx="${cx}" cy="${cy}" r="30" fill="#e6f2e2" stroke="#5b8b6c" stroke-width="2"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#2c513c">循环演进</text>
      ${nodes}
      <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="6" fill="#e06f55" class="mm-pulse-dot"/>
    `;
  } else if (archetype === "motion") {
    const startX = 76, endX = 524;
    const px = startX + (endX - startX) * progress;
    const py = 172 - Math.sin(progress * Math.PI) * 96 - progress * 12;
    sceneBody = `
      <line x1="56" y1="194" x2="546" y2="194" stroke="#85a28f" stroke-width="3" stroke-linecap="round"/>
      <path d="M 76 172 Q 300 32 524 160" fill="none" stroke="#5a88a8" stroke-width="3" stroke-dasharray="7 5"/>
      <line x1="76" y1="172" x2="${px.toFixed(1)}" y2="172" stroke="#6aa06e" stroke-width="2.5"/>
      <line x1="${px.toFixed(1)}" y1="172" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="#d97157" stroke-width="2.5"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15" fill="#e5805d" stroke="#fffdf5" stroke-width="3" class="mm-bob"/>
      <text x="${px.toFixed(1)}" y="${(py - 22).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#29403a">${svgEsc(cur.visualTag.slice(0, 18))}</text>
      ${cur.metric ? `<rect x="386" y="22" width="186" height="32" rx="16" fill="#fffdf5" stroke="#5a88a8" stroke-width="1.5"/><text x="479" y="43" text-anchor="middle" font-size="12" font-weight="700" fill="#325b78">${svgEsc(cur.metric.slice(0, 16))}</text>` : ""}
    `;
  } else if (archetype === "compare") {
    sceneBody = `
      <rect x="36" y="44" width="236" height="148" rx="18" fill="${idx === 0 ? "#fff5d8" : "#fffdf5"}" stroke="${idx === 0 ? "#d9923f" : "#b8c8bc"}" stroke-width="${idx === 0 ? 3 : 1.5}"/>
      <rect x="328" y="44" width="236" height="148" rx="18" fill="${idx > 0 ? "#e2f0f5" : "#fffdf5"}" stroke="${idx > 0 ? "#4c7e9e" : "#b8c8bc"}" stroke-width="${idx > 0 ? 3 : 1.5}"/>
      <text x="154" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#6b5125">${svgEsc((steps[0]?.title || "条件 A").slice(0, 15))}</text>
      <text x="154" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#2c453e">${svgEsc((steps[0]?.visualTag || "现象").slice(0, 14))}</text>
      <text x="154" y="152" text-anchor="middle" font-size="12" fill="#4e6157">${svgEsc((steps[0]?.metric || "").slice(0, 16))}</text>
      <text x="446" y="76" text-anchor="middle" font-size="13" font-weight="700" fill="#2d5a75">${svgEsc(cur.title.slice(0, 15))}</text>
      <text x="446" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#2c453e">${svgEsc(cur.visualTag.slice(0, 14))}</text>
      <text x="446" y="152" text-anchor="middle" font-size="12" fill="#4e6157">${svgEsc((cur.metric || "").slice(0, 16))}</text>
      <path d="M 278 118 H 320 M 312 110 L 322 118 L 312 126" fill="none" stroke="#d97157" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" class="mm-pulse-dot"/>
    `;
  } else {
    const count = Math.max(1, steps.length);
    const gap = count > 1 ? 416 / (count - 1) : 0;
    const cards = steps.map((st, i) => {
      const x = count > 1 ? 92 + i * gap : 300;
      const active = i === idx;
      const passed = i < idx;
      const w = Math.min(164, Math.floor(500 / count));
      const tagText = String(st.visualTag || "").slice(0, 15);
      const metricText = String(st.metric || st.title || "").slice(0, 18);
      const metricLines = wrapText(metricText, 13);
      return `
        <g>
          ${i > 0 ? `<line x1="${(x - gap + w / 2 + 3).toFixed(1)}" y1="114" x2="${(x - w / 2 - 3).toFixed(1)}" y2="114" stroke="${i <= idx ? "#5c8f6e" : "#c5d1c6"}" stroke-width="3" stroke-dasharray="${i <= idx ? "" : "5 4"}"/>` : ""}
          <rect x="${(x - w / 2).toFixed(1)}" y="${active ? 60 : 70}" width="${w}" height="${active ? 108 : 88}" rx="16" fill="${active ? "#fff4cf" : passed ? "#e4f2e2" : "#fffdf5"}" stroke="${active ? "#d98d41" : passed ? "#5f936a" : "#b9c7bc"}" stroke-width="${active ? 3 : 1.5}"/>
          <circle cx="${x.toFixed(1)}" cy="${active ? 60 : 70}" r="13" fill="${active ? "#d97555" : passed ? "#5f936a" : "#90a69b"}"/>
          <text x="${x.toFixed(1)}" y="${active ? 64 : 74}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${i + 1}</text>
          <text x="${x.toFixed(1)}" y="${active ? 98 : 104}" text-anchor="middle" font-size="${tagText.length > 9 ? 11.5 : active ? 13.5 : 12}" font-weight="700" fill="#27403a">${svgEsc(tagText)}</text>
          ${metricLines
            .map(
              (ln, li) =>
                `<text x="${x.toFixed(1)}" y="${(active ? 124 : 126) + li * 15}" text-anchor="middle" font-size="11" fill="#496055">${svgEsc(ln)}</text>`,
            )
            .join("")}
        </g>`;
    }).join("");
    sceneBody = cards;
  }

  const badgeText = `步骤 ${idx + 1} / ${steps.length || 1} · ${cur.title.length > 12 ? `${cur.title.slice(0, 11)}…` : cur.title}`;
  const badgeWidth = Math.min(320, Math.max(150, badgeText.length * 12 + 24));

  return `
    <svg class="mm-anim-svg" viewBox="0 0 600 240" role="img" aria-label="${svgEsc(kp.title)} 动态演示第 ${idx + 1} 步：${svgEsc(cur.title)}">
      <defs>
        <linearGradient id="mmBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f6faef"/>
          <stop offset="100%" stop-color="#e8f1e4"/>
        </linearGradient>
      </defs>
      <rect width="600" height="240" rx="18" fill="url(#mmBg)"/>
      <rect x="18" y="14" width="${badgeWidth}" height="28" rx="14" fill="#fffdf5" stroke="#c7d5c6"/>
      <text x="${18 + badgeWidth / 2}" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="#3a614e">${svgEsc(badgeText)}</text>
      ${sceneBody}
      <rect x="20" y="206" width="560" height="22" rx="11" fill="rgba(255,253,245,0.88)"/>
      <text x="300" y="221" text-anchor="middle" font-size="12" fill="#355046">${svgEsc(cur.caption.length > 42 ? `${cur.caption.slice(0, 41)}…` : cur.caption)}</text>
    </svg>
  `;
}

export function renderConceptDiagramSvg(kp, selectedNodeId = "") {
  const center = kp.diagram?.center || kp.title;
  const nodes = kp.diagram?.nodes || [];
  const cx = 320, cy = 175, rx = 212, ry = 112;
  const count = Math.max(1, nodes.length);
  const placed = nodes.map((node, i) => {
    const ang = -Math.PI / 2 + (i / count) * Math.PI * 2;
    return {
      ...node,
      x: cx + Math.cos(ang) * rx,
      y: cy + Math.sin(ang) * ry,
      palette: ROLE_COLORS[node.role] || ROLE_COLORS.原理,
    };
  });

  const links = placed
    .map(
      (n) =>
        `<line x1="${cx}" y1="${cy}" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}" stroke="${n.palette.stroke}" stroke-width="${selectedNodeId === n.id ? 3 : 2}" stroke-dasharray="${n.role === "易错" ? "5 4" : ""}" opacity="0.72"/>`,
    )
    .join("");

  const nodeEls = placed
    .map((n) => {
      const active = selectedNodeId === n.id;
      const lines = wrapText(n.label, 8);
      return `
        <g class="mm-diag-node ${active ? "is-selected" : ""}" data-act="mmnode:${svgEsc(n.id)}" tabindex="0" role="button" aria-label="${svgEsc(n.role)}：${svgEsc(n.label)}">
          <rect x="${(n.x - 74).toFixed(1)}" y="${(n.y - 31).toFixed(1)}" width="148" height="62" rx="16" fill="${n.palette.fill}" stroke="${n.palette.stroke}" stroke-width="${active ? 3.5 : 1.8}"/>
          <rect x="${(n.x - 64).toFixed(1)}" y="${(n.y - 42).toFixed(1)}" width="42" height="18" rx="9" fill="${n.palette.stroke}"/>
          <text x="${(n.x - 43).toFixed(1)}" y="${(n.y - 29).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${svgEsc(n.role)}</text>
          ${lines
            .map(
              (ln, li) =>
                `<text x="${n.x.toFixed(1)}" y="${(n.y + (lines.length === 1 ? 5 : li === 0 ? -3 : 15)).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${n.palette.text}">${svgEsc(ln)}</text>`,
            )
            .join("")}
        </g>`;
    })
    .join("");

  const centerLines = wrapText(center, 7);

  return `
    <svg class="mm-diagram-svg" id="mmDiagramSvg" viewBox="0 0 640 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${svgEsc(kp.title)} 知识概念图解">
      <rect width="640" height="350" rx="20" fill="#fffdf6"/>
      <g opacity="0.22" stroke="#99b0a1" stroke-width="1">
        ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="350"/>`).join("")}
        ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${i * 40}" x2="640" y2="${i * 40}"/>`).join("")}
      </g>
      ${links}
      <g>
        <ellipse cx="${cx}" cy="${cy}" rx="78" ry="44" fill="#3a6757" stroke="#f2c464" stroke-width="4"/>
        ${centerLines
          .map(
            (ln, li) =>
              `<text x="${cx}" y="${(cy + (centerLines.length === 1 ? 6 : li === 0 ? -4 : 16)).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="#fffdf5">${svgEsc(ln)}</text>`,
          )
          .join("")}
      </g>
      ${nodeEls}
      ${kp.keyFormula ? `<rect x="110" y="312" width="420" height="28" rx="14" fill="#eef4e6" stroke="#b5c9b0"/><text x="320" y="330" text-anchor="middle" font-size="12" font-weight="700" fill="#325747">${svgEsc(kp.keyFormula.slice(0, 42))}</text>` : ""}
    </svg>
  `;
}

export function lessonToKnowledgePoint(l) {
  const steps = Array.isArray(l.steps) && l.steps.length
    ? l.steps.map((s) => ({
        title: s.label,
        caption: s.detail,
        visualTag: s.visual || s.label,
        metric: "",
      }))
    : [
        { title: "情境导入", caption: l.intro, visualTag: l.topic, metric: l.subject },
        { title: "动态探究", caption: typeof l.read === "function" ? l.read(l.range[2]) : l.goal, visualTag: l.control, metric: l.goal },
        { title: "规律总结", caption: l.questions?.[0]?.[3] || l.goal, visualTag: "核心结论", metric: "迁移应用" },
      ];
  return {
    id: `lesson-kp-${l.id}`,
    stage: l.stage,
    subject: l.subject,
    topic: l.topic,
    title: l.title,
    difficulty: l.stage === "senior" ? "进阶" : "基础",
    summary: `${l.goal}。${l.intro}`,
    analogy: l.questions?.[0]?.[3] || l.intro,
    keyFormula: l.goal,
    pitfalls: [...new Set((l.questions || []).flatMap((q) => (q[4] || []).filter(Boolean)))].map((c) => `注意防范「${c}」`),
    animation: { archetype: "flow", steps },
    diagram: {
      center: l.title,
      nodes: [
        { id: "n1", label: l.topic, detail: l.goal, role: "原理" },
        { id: "n2", label: l.control, detail: l.intro, role: "条件" },
        { id: "n3", label: "核心解析", detail: l.questions?.[0]?.[3] || l.goal, role: "结论" },
        { id: "n4", label: "迁移应用", detail: l.questions?.[1]?.[3] || l.goal, role: "案例" },
      ],
    },
    scene3d: defaultScene3D(`${l.id} ${l.title} ${l.subject} ${l.goal}`, l.stage),
    questions: (l.questions || []).map((q, idx) => ({
      id: `${l.id}-q${idx + 1}`,
      kpId: `lesson-kp-${l.id}`,
      dimension: idx === 0 ? "概念理解" : "应用迁移",
      difficulty: idx === 0 ? "基础" : "进阶",
      stem: q[0],
      options: q[1],
      correctIndex: q[2],
      hint: l.goal,
      explanation: q[3],
      causes: q[4],
    })),
  };
}
