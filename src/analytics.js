// Visual Learning Analytics Dashboard: SVG Radar, 14-day Trend Chart, Mastery Matrix, Cause Bars & Report Export.
import { esc } from "./model.js";
import { btn, icon, title } from "./ui.js";

function renderRadarSvg(radar) {
  const cx = 150, cy = 132, maxR = 86;
  const count = radar.length || 5;
  const pt = (i, ratio) => {
    const ang = -Math.PI / 2 + (i / count) * Math.PI * 2;
    return [cx + Math.cos(ang) * maxR * ratio, cy + Math.sin(ang) * maxR * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1].map((r) => {
    const pts = radar.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(",")).join(" ");
    return `<polygon points="${pts}" fill="none" stroke="#c8d6cc" stroke-width="1"/>`;
  }).join("");

  const axes = radar.map((item, i) => {
    const [x, y] = pt(i, 1);
    const [lx, ly] = pt(i, 1.24);
    return `
      <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#c8d6cc" stroke-width="1"/>
      <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#355249">${esc(item.label)}</text>
      <text x="${lx.toFixed(1)}" y="${(ly + 17).toFixed(1)}" text-anchor="middle" font-size="10" fill="#5e766d">${item.value}%</text>
    `;
  }).join("");

  const dataPts = radar
    .map((item, i) => pt(i, Math.max(0.06, item.value / 100)).map((v) => v.toFixed(1)).join(","))
    .join(" ");

  const dots = radar.map((item, i) => {
    const [x, y] = pt(i, Math.max(0.06, item.value / 100));
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#3f7a65" stroke="#fffdf5" stroke-width="1.5"/>`;
  }).join("");

  return `
    <svg class="an-radar-svg" viewBox="0 0 300 265" role="img" aria-label="五维掌握能力雷达图">
      ${rings}
      ${axes}
      <polygon points="${dataPts}" fill="rgba(79,145,116,0.28)" stroke="#3f7a65" stroke-width="2.4"/>
      ${dots}
    </svg>
  `;
}

function renderTrendSvg(trend14) {
  const w = 520, h = 190, padL = 32, padR = 16, padT = 20, padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxAtt = Math.max(4, ...trend14.map((d) => d.attempts));
  const step = plotW / Math.max(1, trend14.length);

  const bars = trend14.map((d, i) => {
    const x = padL + i * step + step * 0.18;
    const bw = Math.max(8, step * 0.64);
    const bh = (d.attempts / maxAtt) * plotH;
    const y = padT + plotH - bh;
    return `
      <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#a8cf9d">
        <title>${d.day}：作答 ${d.attempts} 次${d.accuracy != null ? `，正确率 ${d.accuracy}%` : ""}</title>
      </rect>
      ${i % 2 === 0 ? `<text x="${(x + bw / 2).toFixed(1)}" y="${h - 9}" text-anchor="middle" font-size="10" fill="#63786f">${d.short}</text>` : ""}
    `;
  }).join("");

  const linePts = trend14
    .map((d, i) => {
      if (d.accuracy == null) return null;
      const x = padL + i * step + step * 0.5;
      const y = padT + plotH - (d.accuracy / 100) * plotH;
      return { x, y, d };
    })
    .filter(Boolean);

  const polyline = linePts.length >= 2
    ? `<polyline fill="none" stroke="#d97157" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${linePts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}"/>`
    : "";

  const circles = linePts
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="#d97157" stroke="#fffdf5" stroke-width="1.5"><title>${p.d.day} 正确率 ${p.d.accuracy}%</title></circle>`)
    .join("");

  return `
    <svg class="an-trend-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="近 14 天学习活跃度与正确率趋势">
      <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="#b9c9be" stroke-width="1.5"/>
      <line x1="${padL}" y1="${padT}" x2="${w - padR}" y2="${padT}" stroke="#e2eae2" stroke-dasharray="4 4"/>
      <text x="4" y="${padT + 4}" font-size="10" fill="#73877e">100%</text>
      <text x="12" y="${padT + plotH + 4}" font-size="10" fill="#73877e">0</text>
      ${bars}
      ${polyline}
      ${circles}
    </svg>
  `;
}

export function renderAnalyticsDashboard(p, analytics, { subjectFilter = "", aiBusy = false, standalone = false } = {}) {
  const subjects = [...new Set(analytics.kpReports.map((r) => r.subject))];
  const filteredReports = subjectFilter
    ? analytics.kpReports.filter((r) => r.subject === subjectFilter)
    : analytics.kpReports;
  const pseudoAlerts = analytics.kpReports.filter((r) => r.status === "伪掌握预警" || r.status === "薄弱待突破");
  const maxCause = Math.max(1, ...analytics.causeCounts.map((c) => c.count));
  const gap = analytics.rawAccuracy - analytics.trueMasteryAvg;

  const diagKey = `${p.stage}/analytics`;
  const aiDiag = p.aiReports?.[diagKey];

  return `
    <div class="an-dash">
      ${standalone ? title("AI LEARNING ANALYTICS / 详细学情分析", `${esc(p.nick)} 的真实掌握度驾驶舱`, `${analytics.stageName} · 区分「表面做对」与「真实掌握」，定位伪掌握与知识盲区`) : ""}

      <section class="an-kpi-grid">
        <article class="an-kpi verified">
          <small>真实掌握均分</small>
          <strong>${analytics.trueMasteryAvg}<span>/100</span></strong>
          <em>表面正确率 ${analytics.rawAccuracy}%${gap >= 12 ? `（水分约 ${gap}%）` : ""}</em>
        </article>
        <article class="an-kpi">
          <small>真实掌握知识点</small>
          <strong>${analytics.verifiedCount}<span>/${analytics.totalKps}</span></strong>
          <em>已探索 ${analytics.startedKps} 个知识点</em>
        </article>
        <article class="an-kpi ${analytics.pseudoCount ? "warn" : ""}">
          <small>伪掌握预警</small>
          <strong>${analytics.pseudoCount}<span>项</span></strong>
          <em>薄弱待突破 ${analytics.weakCount} 项 · 到期复习 ${analytics.dueReviewCount} 项</em>
        </article>
        <article class="an-kpi">
          <small>自信校准 & 投入</small>
          <strong>${analytics.calibrationScore}<span>%</span></strong>
          <em>近 14 天活跃 ${analytics.activeDays14} 天 · 共 ${analytics.totalAttempts} 次作答</em>
        </article>
      </section>

      ${
        pseudoAlerts.length
          ? `<section class="sheet an-alert-box">
              <div class="an-sec-head">
                <h2>${icon("shield-check")} 真实掌握防伪预警（需重点复测）</h2>
                ${btn("studioverify", "一键发起防伪复测", "sparkles", "primary")}
              </div>
              <div class="an-alert-list">
                ${pseudoAlerts
                  .slice(0, 4)
                  .map(
                    (r) => `
                  <article class="an-alert-item tone-${r.statusTone}">
                    <div>
                      <span class="an-status tone-${r.statusTone}">${esc(r.status)}</span>
                      <b>${esc(r.subject)} · ${esc(r.title)}</b>
                      <small>表面正确率 ${r.rawAccuracy}% vs 真实掌握分 ${r.trueMasteryScore}</small>
                      ${r.pseudoMasteryFlags.length ? `<p>${r.pseudoMasteryFlags.map(esc).join("；")}</p>` : `<p>${esc(r.recommendation)}</p>`}
                    </div>
                    <div class="actions">
                      ${btn(`studioopenkp:${r.kpId}`, "多模态复盘", "sparkles")}
                      ${btn(`studioquizkp:${r.kpId}:verify`, "变式复测", "pencil")}
                    </div>
                  </article>`,
                  )
                  .join("")}
              </div>
            </section>`
          : ""
      }

      <section class="an-charts-grid">
        <article class="sheet">
          <h2>${icon("sparkles")} 五维真实掌握画像</h2>
          <small>从概念理解、应用迁移、易错辨析、独立作答与自信校准综合评估。</small>
          ${renderRadarSvg(analytics.radar)}
        </article>
        <article class="sheet">
          <h2>${icon("clock")} 近 14 天练习量与正确率走势</h2>
          <small>绿色柱体为每日作答次数，红色折线为当日正确率。</small>
          ${renderTrendSvg(analytics.trend14)}
        </article>
      </section>

      <section class="an-charts-grid">
        <article class="sheet">
          <h2>${icon("notebook")} 学科掌握度分布</h2>
          ${
            analytics.bySubject.length
              ? `<div class="an-bar-list">${analytics.bySubject
                  .map(
                    (s) => `
                  <div class="an-bar-row">
                    <div class="an-bar-label"><b>${esc(s.subject)}</b><small>真实掌握 ${s.verified}/${s.total} · 均分 ${s.avgMastery}</small></div>
                    <div class="an-bar-track"><span style="width:${s.avgMastery}%"></span></div>
                  </div>`,
                  )
                  .join("")}</div>`
              : '<p class="muted">暂无学科数据。</p>'
          }
        </article>
        <article class="sheet">
          <h2>${icon("lightbulb")} 五类错因诊断分布</h2>
          ${
            analytics.causeCounts.some((c) => c.count > 0)
              ? `<div class="an-bar-list">${analytics.causeCounts
                  .map(
                    (c) => `
                  <div class="an-bar-row cause">
                    <div class="an-bar-label"><b>${esc(c.cause)}</b><small>${c.count} 次</small></div>
                    <div class="an-bar-track"><span style="width:${Math.round((c.count / maxCause) * 100)}%"></span></div>
                    <small class="an-cause-tip">${esc(c.tip)}</small>
                  </div>`,
                  )
                  .join("")}</div>`
              : '<p class="muted">暂无错题归因记录，继续保持细心观察！</p>'
          }
        </article>
      </section>

      <section class="sheet">
        <div class="an-sec-head">
          <h2>${icon("map")} 知识点真实掌握热力矩阵</h2>
          <div class="actions">
            ${btn("anexportmd", "导出详细分析报告 (.md)", "upload")}
            ${btn("anairun", aiBusy ? "DeepSeek 正在深度诊断…" : aiDiag ? "刷新 AI 深度学情诊断" : "生成 DeepSeek 深度学情诊断", "sparkles", "primary", aiBusy ? "disabled" : "")}
          </div>
        </div>
        ${
          aiDiag
            ? `<div class="ai-preview-box an-ai-diag">
                <b>${icon("sparkles")} DeepSeek 深度学情诊断 · ${esc(aiDiag.headline)}</b>
                <div class="ai-diag-grid">
                  <div><h3>已扎实掌握</h3><ul>${aiDiag.strengths.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
                  <div><h3>伪掌握与薄弱突破</h3><ul>${aiDiag.focusAreas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
                </div>
                <h3>个性化提分/提升路径</h3>
                <ul>${aiDiag.nextWeekPlan.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
                <p class="ai-parent-tip">${icon("house")} <b>推荐实践：</b>${esc(aiDiag.parentActivity)}</p>
              </div>`
            : ""
        }
        <div class="actions subject-chips">
          ${[["", "全部学科"], ...subjects.map((s) => [s, s])]
            .map(([k, label]) => btn(`ansubject:${k || "all"}`, label, null, subjectFilter === k ? "chosen" : ""))
            .join("")}
        </div>
        <div class="an-matrix">
          ${filteredReports
            .map(
              (r) => `
            <article class="an-kp-card tone-${r.statusTone}">
              <div class="an-kp-top">
                <span class="subject-tag">${esc(r.subject)}</span>
                <span class="an-status tone-${r.statusTone}">${esc(r.status)}</span>
              </div>
              <h3>${esc(r.title)}</h3>
              <div class="an-dual-bars">
                <div><small>真实掌握 ${r.trueMasteryScore}分</small><div class="an-mini-track real"><span style="width:${r.trueMasteryScore}%"></span></div></div>
                <div><small>表面正确 ${r.rawAccuracy}% · 留存 ${r.retention}%</small><div class="an-mini-track raw"><span style="width:${r.rawAccuracy}%"></span></div></div>
              </div>
              <p class="an-kp-rec">${esc(r.pseudoMasteryFlags[0] || r.recommendation)}</p>
              <div class="actions">
                ${btn(`studioopenkp:${r.kpId}`, "多模态学习", "sparkles")}
                ${btn(`studioquizkp:${r.kpId}:balanced`, "专项测验", "pencil")}
              </div>
            </article>`,
            )
            .join("")}
        </div>
      </section>
    </div>
  `;
}
