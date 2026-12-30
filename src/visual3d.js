// Zero-dependency interactive 3D knowledge visualizer (Canvas 2D perspective + shaded faces + orbit/explode/labels).

const PALETTE = ["#5f9c88", "#e39162", "#6589b5", "#e2b857", "#8d79b8", "#c96f63"];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function vec3(v, fallback = [0, 0, 0]) {
  if (!Array.isArray(v) || v.length < 3) return [...fallback];
  return [Number(v[0]) || 0, Number(v[1]) || 0, Number(v[2]) || 0];
}

function hexToRgb(hex) {
  const clean = String(hex || "#6c9888").replace("#", "").trim();
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [108, 152, 136];
}

function shadeHex(hex, factor, alpha = 1) {
  const [r, g, b] = hexToRgb(hex);
  const s = (c) => clamp(Math.round(c * factor), 0, 255);
  return `rgba(${s(r)},${s(g)},${s(b)},${clamp(alpha, 0.08, 1)})`;
}

function rotX([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}
function rotY([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}
function rotZ([x, y, z], a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [x * c - y * s, x * s + y * c, z];
}
function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function norm(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

const LIGHT = norm([0.55, 0.82, 0.65]);

export function normalizeScene3D(raw, fallbackTitle = "3D 知识模型") {
  if (!raw || typeof raw !== "object") {
    return defaultScene3D(fallbackTitle);
  }
  const validTypes = new Set([
    "box",
    "sphere",
    "cylinder",
    "cone",
    "pyramid",
    "ring",
    "plane",
    "arrow",
    "line",
    "curve",
  ]);
  const objects = (Array.isArray(raw.objects) ? raw.objects : [])
    .slice(0, 28)
    .map((o, idx) => {
      const type = validTypes.has(o?.type) ? o.type : "box";
      const base = {
        type,
        color: typeof o?.color === "string" && /^#[0-9a-f]{3,6}$/i.test(o.color.trim())
          ? o.color.trim()
          : PALETTE[idx % PALETTE.length],
        opacity: o?.opacity != null ? clamp(Number(o.opacity) || 1, 0.15, 1) : 1,
        label: o?.label ? String(o.label).trim().slice(0, 20) : "",
        anim: ["spin", "orbit", "bob", "pulse", "wave"].includes(o?.anim) ? o.anim : "",
        orbitRadius: Number(o?.orbitRadius) || 0,
        orbitSpeed: Number(o?.orbitSpeed) || 1,
      };
      if (type === "arrow" || type === "line") {
        return {
          ...base,
          from: vec3(o.from, [-1, 0, 0]),
          to: vec3(o.to, [1, 0, 0]),
          dashed: Boolean(o.dashed),
        };
      }
      if (type === "curve") {
        const pts = (Array.isArray(o.points) ? o.points : [])
          .slice(0, 40)
          .map((pt) => vec3(pt));
        return { ...base, points: pts.length >= 2 ? pts : [[-1.5, 0, 0], [0, 1, 0], [1.5, 0, 0]] };
      }
      return {
        ...base,
        pos: vec3(o.pos, [0, 0, 0]),
        rot: vec3(o.rot, [0, 0, 0]),
        size: vec3(o.size, type === "plane" ? [3.6, 0.06, 2.8] : [0.9, 0.9, 0.9]),
        radius: clamp(Number(o.radius) || (type === "ring" ? 1.4 : 0.45), 0.08, 3.2),
        height: clamp(Number(o.height) || 1.1, 0.08, 4.2),
      };
    });

  if (!objects.length) return defaultScene3D(fallbackTitle);

  const cam = raw.camera || {};
  return {
    title: String(raw.title || fallbackTitle).trim().slice(0, 32),
    caption: String(raw.caption || "按住拖动可 360° 旋转模型，调节拆解滑块观察内部结构。").trim().slice(0, 80),
    paramLabel: String(raw.paramLabel || "动态演示速度").trim().slice(0, 20),
    camera: {
      yaw: Number.isFinite(Number(cam.yaw)) ? Number(cam.yaw) : 0.62,
      pitch: clamp(Number.isFinite(Number(cam.pitch)) ? Number(cam.pitch) : 0.38, -1.2, 1.2),
      zoom: clamp(Number(cam.zoom) || 1, 0.55, 1.8),
    },
    objects,
  };
}

export function defaultScene3D(topicHint = "", stage = "primary") {
  const s = String(topicHint || "");

  if (/折射|光|棱镜|透镜|影|太阳|shadow|refract/i.test(s)) {
    return normalizeScene3D({
      title: "3D 光路与折射空间模型",
      caption: "拖动旋转观察入射光、法线与折射光在介质分界面的空间关系。",
      camera: { yaw: 0.58, pitch: 0.32, zoom: 1.02 },
      objects: [
        { type: "plane", pos: [0, 0, 0], size: [4.2, 0.06, 3.0], color: "#7cc2d1", opacity: 0.52, label: "空气/水分界面" },
        { type: "box", pos: [0, -0.75, 0], size: [4.0, 1.4, 2.8], color: "#9ad1dc", opacity: 0.22 },
        { type: "line", from: [0, 1.75, 0], to: [0, -1.75, 0], color: "#4e6b64", dashed: true, label: "法线" },
        { type: "sphere", pos: [-1.55, 1.45, 0], radius: 0.28, color: "#f6c656", anim: "pulse", label: "光源" },
        { type: "arrow", from: [-1.4, 1.32, 0], to: [0, 0, 0], color: "#e8844c", label: "入射光线" },
        { type: "arrow", from: [0, 0, 0], to: [0.78, -1.45, 0], color: "#3d7ea8", label: "折射光线" },
        { type: "line", from: [0, 0, 0], to: [1.18, -1.05, 0], color: "#d67a7a", dashed: true, label: "视深虚像" },
        { type: "sphere", pos: [0.78, -1.45, 0], radius: 0.2, color: "#5e9c78", label: "真实位置" },
      ],
    });
  }

  if (/水|三态|分子|氢|氧|化学|酸|碱|pH|ph-scale|atom|原子/i.test(s)) {
    return normalizeScene3D({
      title: "3D 水分子与微观粒子模型",
      caption: "观察 H₂O 分子 104.5° 键角与空间立体排布，拖动可从不同视角检查。",
      camera: { yaw: 0.65, pitch: 0.35, zoom: 1.05 },
      objects: [
        { type: "sphere", pos: [0, 0.15, 0], radius: 0.58, color: "#df6e5d", anim: "bob", label: "氧原子 O" },
        { type: "sphere", pos: [-0.95, -0.45, 0.3], radius: 0.36, color: "#689ec4", anim: "bob", label: "氢原子 H" },
        { type: "sphere", pos: [0.95, -0.45, -0.3], radius: 0.36, color: "#689ec4", anim: "bob", label: "氢原子 H" },
        { type: "line", from: [0, 0.15, 0], to: [-0.95, -0.45, 0.3], color: "#4d5f5b" },
        { type: "line", from: [0, 0.15, 0], to: [0.95, -0.45, -0.3], color: "#4d5f5b" },
        { type: "ring", pos: [0, 0.15, 0], radius: 1.55, rot: [0.45, 0.2, 0], color: "#88a4c7", anim: "spin", label: "电子云轨道" },
        { type: "ring", pos: [0, 0.15, 0], radius: 1.55, rot: [-0.55, 0.8, 0.4], color: "#90b59c", anim: "spin" },
      ],
    });
  }

  if (/平抛|曲线|速度|运动|projectile|speed/i.test(s)) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push([-1.6 + t * 3.2, 1.35 - 2.35 * t * t, 0]);
    }
    return normalizeScene3D({
      title: "3D 平抛运动与分速度合成",
      caption: "曲线为合运动轨迹，绿色与红色箭头分别代表水平匀速与竖直加速。",
      camera: { yaw: 0.48, pitch: 0.3, zoom: 1.02 },
      objects: [
        { type: "plane", pos: [0, -1.0, 0], size: [4.2, 0.06, 2.4], color: "#b6cf9f", opacity: 0.65, label: "水平地面" },
        { type: "box", pos: [-1.75, 0.15, 0], size: [0.7, 2.3, 1.0], color: "#8ca49d", label: "抛出平台" },
        { type: "curve", points: pts, color: "#4c7ba8", label: "抛物线轨迹" },
        { type: "sphere", pos: [-0.15, 0.82, 0], radius: 0.22, color: "#e57f5d", anim: "bob", label: "运动小球" },
        { type: "arrow", from: [-0.15, 0.82, 0], to: [0.85, 0.82, 0], color: "#5f9c6f", label: "水平分速度 vₓ" },
        { type: "arrow", from: [-0.15, 0.82, 0], to: [-0.15, -0.05, 0], color: "#d66853", label: "竖直分速度 vᵧ" },
      ],
    });
  }

  if (/正弦|三角|函数|linear|sine-wave|坐标/i.test(s)) {
    const wave = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = -1.9 + t * 3.8;
      const y = Math.sin(t * Math.PI * 2 * 2) * 0.85;
      const z = Math.cos(t * Math.PI * 2 * 2) * 0.45;
      wave.push([x, y, z]);
    }
    return normalizeScene3D({
      title: "3D 空间波形与坐标系模型",
      caption: "沿 X 轴观察周期波动，旋转到侧面可看到圆周投影如何形成正弦波。",
      camera: { yaw: 0.55, pitch: 0.34, zoom: 1.02 },
      objects: [
        { type: "arrow", from: [-2.1, 0, 0], to: [2.2, 0, 0], color: "#52706b", label: "X 轴" },
        { type: "arrow", from: [0, -1.4, 0], to: [0, 1.5, 0], color: "#52706b", label: "Y 轴" },
        { type: "arrow", from: [0, 0, -1.3], to: [0, 0, 1.4], color: "#52706b", label: "Z 轴" },
        { type: "ring", pos: [-1.9, 0, 0], radius: 0.85, rot: [0, Math.PI / 2, 0], color: "#e2b253", label: "单位圆投影" },
        { type: "curve", points: wave, color: "#4e73b5", label: "空间螺旋正弦波" },
        { type: "sphere", pos: [-1.9, 0, 0.45], radius: 0.16, color: "#df6e5d", anim: "orbit", orbitRadius: 0.65 },
      ],
    });
  }

  if (/有丝分裂|细胞|生物|mitosis/i.test(s)) {
    return normalizeScene3D({
      title: "3D 细胞结构与染色体排布",
      caption: "使用拆解滑块可将细胞膜、纺锤丝与染色体分层展开观察。",
      camera: { yaw: 0.6, pitch: 0.36, zoom: 1.05 },
      objects: [
        { type: "sphere", pos: [0, 0, 0], radius: 1.45, color: "#9ad1a3", opacity: 0.25, label: "细胞膜" },
        { type: "sphere", pos: [-1.25, 0, 0], radius: 0.22, color: "#e5a94c", anim: "pulse", label: "中心体（左极）" },
        { type: "sphere", pos: [1.25, 0, 0], radius: 0.22, color: "#e5a94c", anim: "pulse", label: "中心体（右极）" },
        { type: "box", pos: [0, 0.48, 0.1], size: [0.22, 0.52, 0.22], color: "#d66c5c", anim: "bob", label: "染色体" },
        { type: "box", pos: [0, 0, -0.25], size: [0.22, 0.52, 0.22], color: "#d66c5c", anim: "bob" },
        { type: "box", pos: [0, -0.48, 0.2], size: [0.22, 0.52, 0.22], color: "#d66c5c", anim: "bob" },
        { type: "line", from: [-1.25, 0, 0], to: [0, 0.48, 0.1], color: "#5986a3" },
        { type: "line", from: [1.25, 0, 0], to: [0, 0.48, 0.1], color: "#5986a3" },
        { type: "line", from: [-1.25, 0, 0], to: [0, -0.48, 0.2], color: "#5986a3" },
        { type: "line", from: [1.25, 0, 0], to: [0, -0.48, 0.2], color: "#5986a3" },
      ],
    });
  }

  if (/杠杆|天平|方程|平衡|lever|equation/i.test(s)) {
    return normalizeScene3D({
      title: "3D 杠杆与等式平衡模型",
      caption: "观察支点、动力臂与阻力臂的立体空间对称关系。",
      camera: { yaw: 0.52, pitch: 0.3, zoom: 1.05 },
      objects: [
        { type: "plane", pos: [0, -1.0, 0], size: [4.2, 0.08, 2.2], color: "#cfd8be", opacity: 0.7 },
        { type: "pyramid", pos: [0, -0.35, 0], radius: 0.55, height: 1.15, color: "#6e9b6b", label: "支点" },
        { type: "box", pos: [0, 0.3, 0], size: [3.6, 0.18, 0.36], color: "#c99b5b", label: "平衡梁" },
        { type: "box", pos: [-1.2, 0.72, 0], size: [0.58, 0.65, 0.58], color: "#57879c", anim: "bob", label: "左侧力矩 F₁L₁" },
        { type: "box", pos: [1.2, 0.66, 0], size: [0.52, 0.52, 0.52], color: "#d6725a", anim: "bob", label: "右侧力矩 F₂L₂" },
      ],
    });
  }

  if (/勾股|三角|几何|面积|周长|分数|乘法|方砖|形状|圆|pythagoras|area|perimeter|fraction|triangle|multiply/i.test(s)) {
    return normalizeScene3D({
      title: "3D 几何构造与面积体积模型",
      caption: "通过立体方块与几何体的拆分组合，直观感受数形结合。",
      camera: { yaw: 0.68, pitch: 0.42, zoom: 1.05 },
      objects: [
        { type: "plane", pos: [0, -0.95, 0], size: [4.0, 0.06, 4.0], color: "#dde6cf", opacity: 0.65 },
        { type: "box", pos: [-0.75, -0.35, -0.5], size: [1.1, 1.1, 1.1], color: "#88b683", label: "主体单元" },
        { type: "box", pos: [0.55, -0.35, -0.5], size: [1.1, 1.1, 1.1], color: "#f0be67", label: "对比单元" },
        { type: "pyramid", pos: [-0.1, 0.75, 0.45], radius: 0.75, height: 1.05, color: "#e58a72", anim: "spin", label: "棱锥" },
        { type: "cylinder", pos: [0.95, -0.15, 0.85], radius: 0.42, height: 1.4, color: "#6898b0", label: "圆柱" },
      ],
    });
  }

  if (/红绿灯|交通|马路|安全/i.test(s)) {
    return normalizeScene3D({
      title: "3D 立体红绿灯与斑马线",
      caption: "转一转观察信号灯的红、黄、绿三盏灯和地面的斑马线。",
      camera: { yaw: 0.62, pitch: 0.34, zoom: 1.05 },
      objects: [
        { type: "plane", pos: [0, -1.1, 0], size: [4.2, 0.08, 3.0], color: "#8e9a94", opacity: 0.75, label: "人行横道" },
        { type: "box", pos: [-0.9, -1.04, 0], size: [0.35, 0.05, 1.8], color: "#fffdf5" },
        { type: "box", pos: [0, -1.04, 0], size: [0.35, 0.05, 1.8], color: "#fffdf5" },
        { type: "box", pos: [0.9, -1.04, 0], size: [0.35, 0.05, 1.8], color: "#fffdf5" },
        { type: "cylinder", pos: [1.35, -0.1, -0.7], radius: 0.1, height: 2.0, color: "#63726c" },
        { type: "box", pos: [1.35, 0.95, -0.7], size: [0.58, 1.35, 0.42], color: "#3d4c48", label: "信号灯箱" },
        { type: "sphere", pos: [1.35, 1.34, -0.46], radius: 0.16, color: "#e05a4f", anim: "pulse", label: "红灯停" },
        { type: "sphere", pos: [1.35, 0.95, -0.46], radius: 0.16, color: "#f2c14e", label: "黄灯等" },
        { type: "sphere", pos: [1.35, 0.56, -0.46], radius: 0.16, color: "#5cb874", label: "绿灯行" },
      ],
    });
  }

  // Generic rich 3D conceptual model (works for kindergarten plants/stories or any abstract concept).
  const isGarden = stage === "garden";
  return normalizeScene3D({
    title: isGarden ? "3D 小小发现模型" : "3D 知识结构立体模型",
    caption: isGarden ? "用手指轻轻拖动，从四面八方看一看这个立体模型吧！" : "中心为核心概念，外围轨道与模块展示关联要素与演进层次。",
    camera: { yaw: 0.62, pitch: 0.38, zoom: 1.02 },
    objects: [
      { type: "plane", pos: [0, -1.1, 0], size: [4.2, 0.06, 4.2], color: "#d5e4c8", opacity: 0.55 },
      { type: "sphere", pos: [0, 0.2, 0], radius: 0.62, color: "#f2bd5b", anim: "pulse", label: "核心概念" },
      { type: "ring", pos: [0, 0.2, 0], radius: 1.45, rot: [0.35, 0, 0.15], color: "#6f9f82", anim: "spin" },
      { type: "box", pos: [-1.35, 0.3, 0.5], size: [0.55, 0.55, 0.55], color: "#6b99b5", anim: "bob", label: "关键要素 A" },
      { type: "cone", pos: [1.35, 0.3, -0.4], radius: 0.38, height: 0.78, color: "#e38368", anim: "bob", label: "关键要素 B" },
      { type: "cylinder", pos: [0, 0.35, 1.35], radius: 0.28, height: 0.65, color: "#8c7ab5", anim: "bob", label: "应用场景" },
    ],
  });
}

function makeBoxFaces(cx, cy, cz, [sx, sy, sz], rot) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const raw = [
    [-hx, -hy, -hz], [hx, -hy, -hz], [hx, hy, -hz], [-hx, hy, -hz],
    [-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz],
  ].map((p) => {
    let q = rotX(p, rot[0]);
    q = rotY(q, rot[1]);
    q = rotZ(q, rot[2]);
    return [q[0] + cx, q[1] + cy, q[2] + cz];
  });
  return [
    [raw[4], raw[5], raw[6], raw[7]], // front
    [raw[1], raw[0], raw[3], raw[2]], // back
    [raw[3], raw[2], raw[6], raw[7]], // top
    [raw[0], raw[1], raw[5], raw[4]], // bottom
    [raw[1], raw[5], raw[6], raw[2]], // right
    [raw[0], raw[4], raw[7], raw[3]], // left
  ];
}

function makePrismFaces(cx, cy, cz, r, h, sides, isCone, rot) {
  const hy = h / 2;
  const topRing = [], botRing = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const tr = (p) => {
      let q = rotX(p, rot[0]);
      q = rotY(q, rot[1]);
      q = rotZ(q, rot[2]);
      return [q[0] + cx, q[1] + cy, q[2] + cz];
    };
    botRing.push(tr([x, -hy, z]));
    if (!isCone) topRing.push(tr([x, hy, z]));
  }
  const apex = (() => {
    let q = rotX([0, hy, 0], rot[0]);
    q = rotY(q, rot[1]);
    q = rotZ(q, rot[2]);
    return [q[0] + cx, q[1] + cy, q[2] + cz];
  })();
  const faces = [botRing.slice().reverse()];
  if (!isCone) faces.push(topRing);
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    if (isCone) faces.push([botRing[i], botRing[next], apex]);
    else faces.push([botRing[i], botRing[next], topRing[next], topRing[i]]);
  }
  return faces;
}

export function mountScene3D(container, sceneRaw, options = {}) {
  if (!container) return () => {};
  const scene = normalizeScene3D(sceneRaw, options.fallbackTitle);
  const reduced = Boolean(options.reducedMotion);

  container.innerHTML = `
    <div class="v3d-shell">
      <div class="v3d-stage-wrap">
        <canvas class="v3d-canvas" aria-label="${scene.title}，可拖动旋转并点击零件观察的 3D 模型"></canvas>
        <div class="v3d-hud-top">
          <span class="v3d-badge">3D 交互模型 · ${scene.title}</span>
          <span class="v3d-hint" data-v3d-hover>拖动旋转 · 点击零件观察</span>
        </div>
      </div>
      <div class="v3d-pick-card" data-v3d-pick hidden role="status"></div>
      <div class="v3d-controls">
        <div class="v3d-btn-group">
          <button type="button" class="btn quiet" data-v3d="toggle-play">${reduced ? "播放动效" : "暂停旋转"}</button>
          <button type="button" class="btn quiet" data-v3d="view-iso">立体斜看</button>
          <button type="button" class="btn quiet" data-v3d="view-front">正面看</button>
          <button type="button" class="btn quiet" data-v3d="view-top">从上看</button>
          <button type="button" class="btn quiet" data-v3d="toggle-labels">隐藏标注</button>
          <button type="button" class="btn quiet" data-v3d="toggle-wire">透视内部</button>
          <button type="button" class="btn quiet" data-v3d="zoom-in">放大</button>
          <button type="button" class="btn quiet" data-v3d="zoom-out">缩小</button>
        </div>
        <label class="v3d-slider">
          <span>拆开看看</span>
          <input type="range" min="0" max="100" value="0" data-v3d-explode>
          <output data-v3d-explode-val>0%</output>
        </label>
      </div>
      <p class="v3d-caption">${scene.caption}</p>
    </div>
  `;

  const canvas = container.querySelector(".v3d-canvas");
  const hoverEl = container.querySelector("[data-v3d-hover]");
  const pickCardEl = container.querySelector("[data-v3d-pick]");
  const ctx = canvas.getContext("2d");
  const state = {
    yaw: scene.camera.yaw,
    pitch: scene.camera.pitch,
    zoom: scene.camera.zoom,
    playing: !reduced,
    showLabels: true,
    wireframe: false,
    explode: 0,
    time: 0,
    dragging: false,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    hoveredLabel: "",
    selectedLabel: "",
  };
  let hitTargets = [];
  const TYPE_DESC = {
    sphere: "立体球体组件",
    box: "立体方块结构",
    cylinder: "圆柱管道零件",
    cone: "锥形空间部件",
    pyramid: "棱锥立体结构",
    ring: "环形轨道部件",
    plane: "空间参考平面",
    arrow: "方向与作用力矢量",
    line: "辅助几何连线",
    curve: "动态运动轨迹线",
  };
  const ANIM_DESC = {
    spin: "正在自转演进",
    orbit: "沿轨道公转运动",
    bob: "上下轻盈律动",
    pulse: "周期性呼吸缩放",
    wave: "随时间波动传播",
  };

  function updatePickCard() {
    if (!pickCardEl) return;
    if (!state.selectedLabel) {
      pickCardEl.hidden = true;
      pickCardEl.innerHTML = "";
      return;
    }
    const obj = scene.objects.find((o) => o.label === state.selectedLabel);
    if (!obj) {
      pickCardEl.hidden = true;
      return;
    }
    const descParts = [TYPE_DESC[obj.type] || "3D 知识零件"];
    if (obj.anim && ANIM_DESC[obj.anim]) descParts.push(ANIM_DESC[obj.anim]);
    pickCardEl.hidden = false;
    pickCardEl.innerHTML = `<span class="v3d-pick-dot" style="background:${obj.color}"></span><div class="v3d-pick-body"><b>已选中零件：${obj.label}</b><small>${descParts.join(" · ")} — 可拖动视角从不同方向细看，或调节下方「拆开看看」滑块。</small></div><button type="button" class="btn quiet" data-v3d="clear-pick">取消选中</button>`;
  }

  function findHit(cx, cy) {
    for (let i = hitTargets.length - 1; i >= 0; i--) {
      const h = hitTargets[i];
      if (h.bx != null && cx >= h.bx && cx <= h.bx + h.bw && cy >= h.by && cy <= h.by + h.bh) {
        return h;
      }
      if (Math.hypot(cx - h.x, cy - h.y) <= h.r) {
        return h;
      }
    }
    return null;
  }

  let width = 600, height = 340, rafId = 0, disposed = false;

  function resize() {
    if (!canvas.isConnected) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width || 600));
    height = Math.max(240, Math.round(rect.height || 340));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function toCamera(pt) {
    let q = rotY(pt, state.yaw);
    q = rotX(q, state.pitch);
    return q;
  }

  function project(camPt) {
    const fov = 6.6;
    const dist = 6.2;
    const z = dist - camPt[2];
    const scale = (Math.min(width, height) * 0.44 * state.zoom * fov) / Math.max(1.2, z) / 3.8;
    return [width / 2 + camPt[0] * scale, height / 2 - camPt[1] * scale, scale, camPt[2]];
  }

  function explodeOffset(pos) {
    if (state.explode <= 0) return [0, 0, 0];
    const f = state.explode * 0.85;
    const len = Math.hypot(pos[0], pos[1], pos[2]);
    if (len < 0.05) return [0, f * 0.25, 0];
    return [(pos[0] / len) * f, (pos[1] / len) * f, (pos[2] / len) * f];
  }

  function drawFrame() {
    if (disposed || !canvas.isConnected) return;
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#f3f7ef");
    grad.addColorStop(1, "#e3ece4");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle ground reference grid
    ctx.save();
    ctx.strokeStyle = "rgba(84,114,100,0.12)";
    ctx.lineWidth = 1;
    for (let g = -2; g <= 2; g++) {
      const a1 = project(toCamera([g, -1.12, -2])), b1 = project(toCamera([g, -1.12, 2]));
      ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke();
      const a2 = project(toCamera([-2, -1.12, g])), b2 = project(toCamera([2, -1.12, g]));
      ctx.beginPath(); ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.stroke();
    }
    ctx.restore();

    const drawables = [];
    const labels = [];
    const t = state.time;

    for (const obj of scene.objects) {
      if (obj.type === "line" || obj.type === "arrow") {
        const mid = [
          (obj.from[0] + obj.to[0]) / 2,
          (obj.from[1] + obj.to[1]) / 2,
          (obj.from[2] + obj.to[2]) / 2,
        ];
        const off = explodeOffset(mid);
        const p1 = toCamera(add(obj.from, off));
        const p2 = toCamera(add(obj.to, off));
        const s1 = project(p1), s2 = project(p2);
        const depth = (p1[2] + p2[2]) / 2;
        drawables.push({
          depth,
          draw() {
            ctx.save();
            ctx.strokeStyle = obj.color;
            ctx.lineWidth = obj.type === "arrow" ? 3 : 2;
            if (obj.dashed) ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(s1[0], s1[1]);
            ctx.lineTo(s2[0], s2[1]);
            ctx.stroke();
            if (obj.type === "arrow") {
              const ang = Math.atan2(s2[1] - s1[1], s2[0] - s1[0]);
              ctx.setLineDash([]);
              ctx.fillStyle = obj.color;
              ctx.beginPath();
              ctx.moveTo(s2[0], s2[1]);
              ctx.lineTo(s2[0] - 11 * Math.cos(ang - 0.42), s2[1] - 11 * Math.sin(ang - 0.42));
              ctx.lineTo(s2[0] - 11 * Math.cos(ang + 0.42), s2[1] - 11 * Math.sin(ang + 0.42));
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          },
        });
        if (obj.label) {
          const mProj = project(toCamera(add(mid, off)));
          labels.push({ x: mProj[0], y: mProj[1] - 8, z: mProj[3], text: obj.label, color: obj.color });
        }
        continue;
      }

      if (obj.type === "curve") {
        const cPts = obj.points.map((pt) => toCamera(pt));
        const pPts = cPts.map((pt) => project(pt));
        const avgZ = cPts.reduce((acc, q) => acc + q[2], 0) / cPts.length;
        drawables.push({
          depth: avgZ,
          draw() {
            ctx.save();
            ctx.strokeStyle = obj.color;
            ctx.lineWidth = 3.2;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            pPts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.stroke();
            ctx.restore();
          },
        });
        if (obj.label) {
          const midP = pPts[Math.floor(pPts.length / 2)];
          labels.push({ x: midP[0], y: midP[1] - 10, z: midP[3], text: obj.label, color: obj.color });
        }
        continue;
      }

      let pos = [...obj.pos];
      const rot = [...obj.rot];
      let radius = obj.radius;
      if (obj.anim === "bob") pos[1] += Math.sin(t * 2.2 + pos[0]) * 0.12;
      if (obj.anim === "spin") rot[1] += t * 1.1;
      if (obj.anim === "pulse") radius *= 1 + Math.sin(t * 2.8) * 0.08;
      if (obj.anim === "orbit") {
        const r = obj.orbitRadius || Math.hypot(pos[0], pos[2]) || 1.1;
        const a = t * (obj.orbitSpeed || 1.2);
        pos[0] = Math.cos(a) * r;
        pos[2] = Math.sin(a) * r;
      }
      pos = add(pos, explodeOffset(obj.pos));

      if (obj.type === "ring") {
        const segs = 36;
        const pts = [];
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          let q = [Math.cos(a) * radius, 0, Math.sin(a) * radius];
          q = rotX(q, rot[0]);
          q = rotY(q, rot[1]);
          q = rotZ(q, rot[2]);
          pts.push(toCamera(add(q, pos)));
        }
        const pPts = pts.map((q) => project(q));
        const avgZ = pts.reduce((acc, q) => acc + q[2], 0) / pts.length;
        drawables.push({
          depth: avgZ,
          draw() {
            ctx.save();
            ctx.strokeStyle = shadeHex(obj.color, 1, obj.opacity);
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            pPts.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.stroke();
            ctx.restore();
          },
        });
        if (obj.label) {
          const lp = pPts[Math.floor(segs / 4)];
          labels.push({ x: lp[0], y: lp[1] - 8, z: lp[3], text: obj.label, color: obj.color });
        }
        continue;
      }

      if (obj.type === "sphere") {
        const cPt = toCamera(pos);
        const pPt = project(cPt);
        const pr = Math.max(6, radius * pPt[2]);
        drawables.push({
          depth: cPt[2],
          draw() {
            ctx.save();
            if (state.wireframe) {
              ctx.strokeStyle = obj.color;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(pPt[0], pPt[1], pr, 0, Math.PI * 2);
              ctx.stroke();
              ctx.beginPath();
              ctx.ellipse(pPt[0], pPt[1], pr, pr * 0.38, 0, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              const g = ctx.createRadialGradient(
                pPt[0] - pr * 0.32,
                pPt[1] - pr * 0.34,
                pr * 0.1,
                pPt[0],
                pPt[1],
                pr,
              );
              g.addColorStop(0, shadeHex(obj.color, 1.35, obj.opacity));
              g.addColorStop(0.65, shadeHex(obj.color, 0.96, obj.opacity));
              g.addColorStop(1, shadeHex(obj.color, 0.56, obj.opacity));
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(pPt[0], pPt[1], pr, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = shadeHex(obj.color, 0.55, Math.min(1, obj.opacity + 0.15));
              ctx.lineWidth = 1;
              ctx.stroke();
            }
            ctx.restore();
          },
        });
        if (obj.label) {
          labels.push({ x: pPt[0], y: pPt[1] - pr - 8, z: cPt[2], text: obj.label, color: obj.color });
        }
        continue;
      }

      // Polyhedron meshes: box, plane, cylinder, cone, pyramid
      let faces = [];
      if (obj.type === "box" || obj.type === "plane") {
        faces = makeBoxFaces(pos[0], pos[1], pos[2], obj.size, rot);
      } else if (obj.type === "cylinder") {
        faces = makePrismFaces(pos[0], pos[1], pos[2], radius, obj.height, 12, false, rot);
      } else if (obj.type === "cone") {
        faces = makePrismFaces(pos[0], pos[1], pos[2], radius, obj.height, 12, true, rot);
      } else if (obj.type === "pyramid") {
        faces = makePrismFaces(pos[0], pos[1], pos[2], radius, obj.height, 4, true, rot);
      }

      for (const face of faces) {
        const camVerts = face.map((v) => toCamera(v));
        const depth = camVerts.reduce((acc, v) => acc + v[2], 0) / camVerts.length;
        const n = norm(cross(sub(camVerts[1], camVerts[0]), sub(camVerts[2], camVerts[0])));
        const lit = 0.62 + 0.45 * Math.abs(dot(n, LIGHT));
        const pts2d = camVerts.map((v) => project(v));
        drawables.push({
          depth,
          draw() {
            ctx.save();
            ctx.beginPath();
            pts2d.forEach((p, idx) => (idx ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.closePath();
            if (!state.wireframe) {
              ctx.fillStyle = shadeHex(obj.color, lit, obj.opacity);
              ctx.fill();
            }
            ctx.strokeStyle = shadeHex(obj.color, state.wireframe ? 0.9 : 0.62, Math.min(1, obj.opacity + 0.15));
            ctx.lineWidth = state.wireframe ? 1.4 : 0.9;
            ctx.stroke();
            ctx.restore();
          },
        });
      }

      if (obj.label) {
        const lp = project(toCamera([pos[0], pos[1] + (obj.size?.[1] || obj.height || 0.8) / 2 + 0.18, pos[2]]));
        labels.push({ x: lp[0], y: lp[1] - 6, z: lp[3], text: obj.label, color: obj.color });
      }
    }

    drawables.sort((a, b) => a.depth - b.depth);
    for (const item of drawables) item.draw();

    const nextHits = [];
    if (labels.length) {
      labels.sort((a, b) => a.z - b.z);
      ctx.save();
      ctx.font = '600 12px Nunito, "Microsoft YaHei", sans-serif';
      const placedBoxes = [];
      for (const lb of labels) {
        const isSelected = state.selectedLabel === lb.text;
        const isHovered = state.hoveredLabel === lb.text;
        const padX = 8;
        const tw = ctx.measureText(lb.text).width;
        const bw = tw + padX * 2;
        const bh = 22;
        const bx = clamp(lb.x - bw / 2, 8, width - bw - 8);
        let by = clamp(lb.y - 18, 38, height - bh - 8);
        for (let tries = 0; tries < 6; tries++) {
          const hit = placedBoxes.find(
            (b) => bx < b.x + b.w + 4 && bx + bw + 4 > b.x && by < b.y + b.h + 4 && by + bh + 4 > b.y,
          );
          if (!hit) break;
          const nextDown = hit.y + hit.h + 5;
          const nextUp = hit.y - bh - 5;
          by = nextDown + bh <= height - 6 ? nextDown : Math.max(38, nextUp);
        }
        placedBoxes.push({ x: bx, y: by, w: bw, h: bh });
        nextHits.push({
          label: lb.text,
          x: lb.x,
          y: lb.y + 12,
          r: 28,
          bx: state.showLabels ? bx : null,
          by: state.showLabels ? by : null,
          bw,
          bh,
        });

        if (isSelected || isHovered) {
          ctx.save();
          ctx.strokeStyle = isSelected ? "#d85a40" : lb.color;
          ctx.lineWidth = isSelected ? 2.4 : 1.8;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          ctx.arc(lb.x, lb.y + 14, isSelected ? 26 : 22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (state.showLabels) {
          ctx.fillStyle = isSelected ? "#fff0d1" : isHovered ? "#eef8e8" : "rgba(255,253,245,0.94)";
          ctx.strokeStyle = isSelected ? "#c85b3f" : lb.color;
          ctx.lineWidth = isSelected ? 2.1 : 1.4;
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 11);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#29403a";
          ctx.fillText(lb.text, bx + padX, by + 15);
        }
      }
      ctx.restore();
    }
    hitTargets = nextHits;
  }

  let lastTs = performance.now();
  function loop(now) {
    if (disposed || !canvas.isConnected) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (state.playing && !state.dragging) {
      state.time += dt;
      state.yaw += dt * 0.28;
    }
    drawFrame();
    rafId = requestAnimationFrame(loop);
  }

  resize();
  drawFrame();
  rafId = requestAnimationFrame(loop);

  const onResize = () => { resize(); drawFrame(); };
  window.addEventListener("resize", onResize);

  const onDown = (e) => {
    state.dragging = true;
    state.downX = e.clientX;
    state.downY = e.clientY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    if (!state.dragging) {
      const hit = findHit(cx, cy);
      const nextHover = hit?.label || "";
      if (nextHover !== state.hoveredLabel) {
        state.hoveredLabel = nextHover;
        canvas.style.cursor = nextHover ? "pointer" : "grab";
        if (hoverEl) {
          hoverEl.textContent = nextHover ? `点一下：观察「${nextHover}」` : "拖动旋转 · 点击零件观察";
        }
        drawFrame();
      }
      return;
    }
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.yaw += dx * 0.011;
    state.pitch = clamp(state.pitch + dy * 0.011, -1.25, 1.25);
    if (Math.hypot(e.clientX - state.downX, e.clientY - state.downY) > 10) {
      options.onInteract?.("rotate");
    }
    drawFrame();
  };
  const onUp = (e) => {
    if (!state.dragging) return;
    const moved = Math.hypot(e.clientX - state.downX, e.clientY - state.downY);
    state.dragging = false;
    if (moved < 6) {
      const rect = canvas.getBoundingClientRect();
      const hit = findHit(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) {
        state.selectedLabel = state.selectedLabel === hit.label ? "" : hit.label;
        updatePickCard();
        options.onInteract?.(hit.label);
        drawFrame();
      }
    }
  };
  const onWheel = (e) => {
    e.preventDefault();
    state.zoom = clamp(state.zoom + (e.deltaY < 0 ? 0.08 : -0.08), 0.55, 1.85);
    drawFrame();
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  const onControlClick = (e) => {
    const btn = e.target.closest("[data-v3d]");
    if (!btn) return;
    const act = btn.dataset.v3d;
    if (act === "toggle-play") {
      state.playing = !state.playing;
      btn.textContent = state.playing ? "暂停旋转" : "继续旋转";
    } else if (act === "view-iso") {
      state.yaw = scene.camera.yaw; state.pitch = scene.camera.pitch; state.zoom = scene.camera.zoom;
    } else if (act === "view-front") {
      state.yaw = 0; state.pitch = 0.08;
    } else if (act === "view-top") {
      state.yaw = 0; state.pitch = 1.22;
    } else if (act === "toggle-labels") {
      state.showLabels = !state.showLabels;
      btn.textContent = state.showLabels ? "隐藏标注" : "显示标注";
    } else if (act === "toggle-wire") {
      state.wireframe = !state.wireframe;
      btn.textContent = state.wireframe ? "恢复实心" : "透视内部";
    } else if (act === "zoom-in") {
      state.zoom = clamp(state.zoom + 0.15, 0.55, 1.85);
    } else if (act === "zoom-out") {
      state.zoom = clamp(state.zoom - 0.15, 0.55, 1.85);
    } else if (act === "clear-pick") {
      state.selectedLabel = "";
      updatePickCard();
    }
    drawFrame();
  };

  const explodeInput = container.querySelector("[data-v3d-explode]");
  const explodeOut = container.querySelector("[data-v3d-explode-val]");
  const onExplode = () => {
    state.explode = Number(explodeInput.value) / 100;
    if (explodeOut) explodeOut.textContent = `${explodeInput.value}%`;
    options.onInteract?.("explode");
    drawFrame();
  };

  container.addEventListener("click", onControlClick);
  explodeInput?.addEventListener("input", onExplode);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("wheel", onWheel);
    container.removeEventListener("click", onControlClick);
    explodeInput?.removeEventListener("input", onExplode);
  };
}
