// Livebook-inspired 3-step Inquiry Panel Engine (MIT original implementation):
// Step 1: Think & Predict (expose intuition, non-judgmental, skippable)
// Step 2: Hands-on Explore (observe real-time consequences, direct interaction)
// Step 3: Flip Paper Flap & Stamp (reveal textbook conclusion, compare intuition vs reality, stamp!)
// Isomorphic module: runs natively in Node.js unit tests and binds Lucide icons in browser.

import { esc, dateKey } from "./model.js";

let panelIconRenderer = (name) =>
  `<span class="ico" data-icon="${esc(name)}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg></span>`;

export function bindLivePanelIcons(fn) {
  if (typeof fn === "function") panelIconRenderer = fn;
}

const ico = (name) => panelIconRenderer(name);

// Hand-crafted intuition-exposing inquiry specs for all 18 built-in lessons
export const LESSON_INQUIRY_SPECS = {
  fraction: {
    question: "同一条面包平均切成 4 份，拿走 3 份，写成分数时「4」应该写在上面还是下面？",
    options: ["写在下面当分母（表示一共分了 4 份）", "写在上面当分子", "上下写哪里都一样"],
    correctPredict: 0,
    exploreGoal: "拖动滑块改变拿走的份数，观察分子和分母谁在变、谁始终不变。",
    quote: "把一个整体平均分成若干份，表示其中一份或几份的数叫分数。分母表示平均分成的总份数，分子表示取走的份数。",
    formula: "分数 = 取走的份数 / 平均分成的总份数",
    why: "总份数决定了每一份有多大，所以不管拿走几份，只要切法没变，分母就稳稳守在下面。",
    stamp: "亲手分清",
  },
  area: {
    question: "花圃有 2 行，如果每行多铺 1 块 1 平方米的方砖，总面积会增加几平方米？",
    options: ["只增加 1 平方米", "增加 2 平方米（因为有 2 行）", "增加 4 平方米"],
    correctPredict: 1,
    exploreGoal: "拖动「每行的块数」，数一数方格总数怎么随每行块数一起跳动。",
    quote: "长方形所含面积单位的个数，等于每行摆的个数乘以摆的行数。",
    formula: "长方形面积 = 长 × 宽（单位：平方米）",
    why: "每行多 1 块，上下两行各多 1 块，所以面积成倍增长，注意单位是面积单位「平方米」。",
    stamp: "方格实测",
  },
  perimeter: {
    question: "花圃宽不变（2 米），把长增加 1 米，绕花圃走一圈的周长会增加多少米？",
    options: ["增加 1 米", "增加 2 米（上下两条长边各多 1 米）", "增加 4 米"],
    correctPredict: 1,
    exploreGoal: "拖动花圃的长度，紧盯红色围栏外框，看周长数值怎么增长。",
    quote: "封闭图形一周的长度叫作周长。长方形有两条相等的长和两条相等的宽。",
    formula: "长方形周长 = (长 + 宽) × 2",
    why: "很多人容易只算一条长边！围栏要围满四条边，长增加 1 米，上下两条边各增加 1 米，所以周长多 2 米。",
    stamp: "绕圈验证",
  },
  multiply: {
    question: "每行种 4 棵树，种 3 行，和「3 + 4」算出来的棵数一样吗？",
    options: ["一样，都是把 3 和 4 合起来", "不一样，3 行是 3 个 4 相加，比 3 + 4 多得多"],
    correctPredict: 1,
    exploreGoal: "增减果树的行数，观察每加 1 行画面里多出几棵树。",
    quote: "求几个相同加数的和的简便运算，叫作乘法。",
    formula: "每行棵数 × 行数 = 总棵数（n 个 4 = n × 4）",
    why: "加法 3 + 4 只把两堆合起来；乘法 3 × 4 表示 3 份同样多的 4，每增加一行就整整多 4 棵。",
    stamp: "乘法发现",
  },
  radical: {
    question: "「清、晴、睛、请」都藏着一个「青」字，改变左边的偏旁后，最明显改变的是什么？",
    options: ["读音完全变了", "字的意思跟着偏旁变了，读音还像「青」", "意思不变"],
    correctPredict: 1,
    exploreGoal: "滑动切换 4 个偏旁（氵、日、目、讠），观察新字和生活事物的对应关系。",
    quote: "形声字由表示意义的「形旁」和提示读音的「声旁」组成。",
    formula: "形旁（表义）+ 声旁（表音）= 形声字",
    why: "三点水和水有关、日字旁和太阳有关、目字旁和眼睛有关、言字旁和说话有关，记住形旁就能猜字义！",
    stamp: "识字破译",
  },
  plural: {
    question: "当篮子里的苹果从 1 个变成 2 个或更多时，英语单词 apple 要做什么变化？",
    options: ["保持 apple 不变", "在词尾加上 -s 变成 apples", "前面加上 an"],
    correctPredict: 1,
    exploreGoal: "拖动苹果数量滑块从 1 到 5，观察画面里的红色字母变化。",
    quote: "英语中表示两个及以上的可数名词，通常在词尾加 -s 构成复数形式。",
    formula: "1 个：one apple ｜ 2 个及以上：two / three / four apples",
    why: "中文靠量词表示多少，英语除了数词，还要在可数名词尾巴上贴一个 -s 标记复数。",
    stamp: "语法点亮",
  },
  shadow: {
    question: "太阳越爬越高（比如从早晨到正午），操场上木杆的影子会变长还是变短？",
    options: ["太阳越高，影子越长", "太阳越高，影子越短", "影子长度一直不变"],
    correctPredict: 1,
    exploreGoal: "拖动太阳高度角从 20° 到 70°，观察阳光射线和地面影子的伸缩变化。",
    quote: "光沿直线传播，太阳高度角越大，物体在地面投下的影子越短，且影子始终落在背对太阳的一侧。",
    formula: "影长 = 杆高 ÷ tan(太阳高度角)",
    why: "早晨和傍晚阳光斜着照，木杆挡住一大片地面；正午阳光接近垂直往下照，影子就被压得最短。",
    stamp: "追光实测",
  },
  equation: {
    question: "天平左边是 x + 3、右边是 8，如果只在左边拿走 3 个砝码，天平会怎样？",
    options: ["依然保持平衡", "左边变轻翘起来，等式不再成立", "两边同时变轻"],
    correctPredict: 1,
    exploreGoal: "拖动滑块同时从两边移走砝码，观察什么时候左边只剩下单独的 x。",
    quote: "等式的性质 1：等式两边加（或减）同一个数（或式子），结果仍相等。",
    formula: "若 a = b，则 a − c = b − c",
    why: "解方程的核心就像守住天平平衡：左边减几，右边必须同步减几，才能把未知数 x 单独留下来。",
    stamp: "天平验证",
  },
  linear: {
    question: "在直线 y = 2x + 1 上，每当 x 往右多走 1 格，y 会往上跳几格？",
    options: ["跳 1 格", "跳 2 格（和斜率 2 一致）", "跳 3 格（因为还要加 1）"],
    correctPredict: 1,
    exploreGoal: "沿横轴拖动 x，记录每走 1 步纵坐标 y 的变化差值。",
    quote: "一次函数 y = kx + b 中，比例系数 k 决定自变量每增加 1 时函数值的变化量，常数 b 只决定起点高度。",
    formula: "Δy = k · Δx（此处 k = 2）",
    why: "常数 +1 把整条直线整体抬高了 1 格，但「每一步爬多高」只由系数 2 决定。",
    stamp: "坐标追踪",
  },
  triangle: {
    question: "直角三角形里，把左下角的锐角拉大 10°，右上角的另一个锐角会怎样变？",
    options: ["也跟着变大 10°", "刚好变小 10°（两者之和永远是 90°）", "保持不变"],
    correctPredict: 1,
    exploreGoal: "拖动左下角角度，观察两只锐角像跷跷板一样此消彼长的关系。",
    quote: "三角形内角和为 180°，因此直角三角形的两个锐角互余（和恒为 90°）。",
    formula: "∠A + ∠B = 180° − 90° = 90°",
    why: "直角已经固定占走了 90°，剩下的 90° 由两个锐角分摊，一个多拿 10°，另一个必然少 10°。",
    stamp: "几何实证",
  },
  pythagoras: {
    question: "两条直角边分别是 3 和 4 时，斜边长度是 3 + 4 = 7 还是 5？",
    options: ["3 + 4 = 7", "5（因为 3² + 4² = 5²）", "6"],
    correctPredict: 1,
    exploreGoal: "拉长直角边 a，观察右上角平方和等式与斜边长度 c 的变化。",
    quote: "勾股定理：直角三角形两条直角边的平方和等于斜边的平方。",
    formula: "a² + b² = c²",
    why: "两点之间线段最短，斜边一定小于两直角边之和；真正相加相等的是以三边为边长的「正方形面积」！",
    stamp: "勾股验证",
  },
  lever: {
    question: "左边挂 3 N（离支点 2 格），右边只挂 2 N，右边要挂在几格处才能撬平？",
    options: ["也挂在 2 格处", "挂得更远：3 格处（力小臂要长）", "挂得更近：1 格处"],
    correctPredict: 1,
    exploreGoal: "把右侧 2 N 钩码从 1 格拖到 5 格，亲眼看看杠杆何时左沉、平衡、右沉。",
    quote: "杠杆的平衡条件：动力 × 动力臂 = 阻力 × 阻力臂。",
    formula: "F₁L₁ = F₂L₂",
    why: "力越小，就必须把力臂拉得越长来弥补，这就是撬棍「越长越省力」背后的秘密。",
    stamp: "平衡实测",
  },
  speed: {
    question: "小车以 2 m/s 匀速行驶，时间变成原来的 3 倍，它走过的路程会变成原来的几倍？",
    options: ["不变", "也是原来的 3 倍", "变成原来的 9 倍"],
    correctPredict: 1,
    exploreGoal: "拖动时间滑块，观察小车在标尺上的落点与时间之间的均匀步长。",
    quote: "匀速直线运动中，路程与时间成正比，比值等于恒定的速度 v。",
    formula: "s = v · t，v = s ÷ t",
    why: "每一秒都稳稳前进 2 米，时间拉长 3 倍，走过的总路程自然同步拉长 3 倍。",
    stamp: "速度实测",
  },
  tense: {
    question: "同样是「踢足球（play football）」，当时间从今天变成昨天或明天，英语要怎么体现时间变了？",
    options: ["只加时间词，动词 play 不用变", "动词本身会变形或加上助动词（played / will play）"],
    correctPredict: 1,
    exploreGoal: "沿时间轴拖动圆点，对比 yesterday / every day / tomorrow 对应的红色动词形态。",
    quote: "英语通过动词的时态变化来标明动作发生的时间：过去用 -ed，现在用原形/三单，将来常用 will + 原形。",
    formula: "过去：played ｜ 现在：play ｜ 将来：will play",
    why: "英语的动词自带「时间坐标」，看到 played 或 will play，即便不看时间词也能知道发生在何时。",
    stamp: "时态破译",
  },
  "sine-wave": {
    question: "把 y = sin(x) 改成 y = sin(2x)，波形在横轴上会变宽还是变密？",
    options: ["变宽（周期变长 2 倍）", "变密（周期缩短为原来的一半）", "振幅变高 2 倍"],
    correctPredict: 1,
    exploreGoal: "调节角频率 ω 从 1 到 4，观察阴影区域内单个周期宽度的收缩。",
    quote: "函数 y = sin(ωx)（ω > 0）的最小正周期为 T = 2π / ω，ω 越大图像横向越紧凑。",
    formula: "T = 2π / ω",
    why: "x 只需要走原来一半的路程，ωx 就已经转完一整圈 2π，所以周期反而缩小为 1/ω！",
    stamp: "周期实证",
  },
  projectile: {
    question: "从同一高度水平抛出两颗小球，一颗抛得很快、一颗抛得很慢，谁先落地？",
    options: ["抛得快的小球飞得久，后落地", "两颗小球同时落地", "抛得快的小球先落地"],
    correctPredict: 1,
    exploreGoal: "拖动时间 t，分别盯住绿色水平位移 x 与红色竖直下落高度 y 的演化规律。",
    quote: "平抛运动可分解为水平方向的匀速直线运动与竖直方向的自由落体运动，两方向相互独立。",
    formula: "x = v₀t，y = ½gt²，落地时间 t = √(2h/g)",
    why: "落地时间完全由竖直高度 h 决定，水平速度只决定落得有多远，不影响下落快慢。",
    stamp: "轨迹验证",
  },
  "ph-scale": {
    question: "把强酸溶液的 pH 从 2 稀释到 4，溶液里的氢离子浓度 c(H⁺) 降为原来的多少？",
    options: ["降为原来的 1/2", "降为原来的 1/20", "降为原来的 1/100"],
    correctPredict: 2,
    exploreGoal: "拖动 pH 滑块跨过中性点 7，观察 10⁻ᵖᴴ 指数级的剧烈变化与酸碱色带。",
    quote: "pH 是氢离子浓度的负常用对数，常温下 pH 每增大 1，c(H⁺) 减小为原来的 1/10。",
    formula: "pH = -lg c(H⁺)，ΔpH = 2 ⇒ c(H⁺) 变化 100 倍",
    why: "pH 标尺是对数刻度而非线性刻度，数字只差 2，真实浓度已经相差整整 10² = 100 倍！",
    stamp: "酸碱实测",
  },
  mitosis: {
    question: "有丝分裂中，细胞内「染色体数目突然加倍」发生在哪个时期？",
    options: ["前期", "中期", "后期（着丝粒分裂，姐妹染色单体分开）"],
    correctPredict: 2,
    exploreGoal: "依次拖动分裂阶段从前期到末期，观察染色体的排列与着丝粒一分为二的瞬间。",
    quote: "中期染色体整齐排列于赤道板最易观察；后期着丝粒分裂，姐妹染色单体分离成为独立染色体，染色体数瞬间加倍。",
    formula: "前期(凝缩) → 中期(赤道板) → 后期(着丝粒分裂加倍) → 末期(一分为二)",
    why: "DNA 复制在间期已完成，但着丝粒还没断开，所以染色体条数不变；直到后期着丝粒断开才真正加倍。",
    stamp: "细胞观察",
  },
};

export function getInquirySpec(target) {
  if (!target) return null;
  if (target.id && LESSON_INQUIRY_SPECS[target.id]) {
    return LESSON_INQUIRY_SPECS[target.id];
  }
  // Dynamic AI KnowledgePoint or custom AI lesson fallback
  const title = target.title || "当前知识点";
  const pitfall = target.pitfalls?.[0] || "容易凭直觉把条件和结论搞反";
  const summary = target.summary || target.intro || "通过动手操作和观察，找出规律背后的因果联系。";
  return {
    question: `在动手玩「${title}」前先猜一猜：下面哪种说法最接近真实规律？`,
    options: [
      "条件变化会按固定规律影响结果，我想动手验证看看",
      `凭直觉觉得「${pitfall.slice(0, 26)}」可能没影响`,
      "先不猜，我想直接看动画和 3D 模型！",
    ],
    correctPredict: 0,
    exploreGoal: "拖动 3D 模型或点击其中的零件、播放动态动画，找出规律是怎么发生的。",
    quote: summary,
    formula: target.keyFormula || "",
    why: target.analogy ? `生活类比：${target.analogy}` : "亲手验证过的规律，比死记硬背更不容易忘！",
    stamp: "亲手验证",
  };
}

export function ensureLiveStamps(p) {
  if (!p) return {};
  if (!p.liveStamps || typeof p.liveStamps !== "object") p.liveStamps = {};
  return p.liveStamps;
}

export function getInquiryState(p, id) {
  if (!p) return { step: 0, predict: null, explored: false, flipped: false };
  if (!p._inquiry || typeof p._inquiry !== "object") p._inquiry = {};
  if (!p._inquiry[id]) {
    const stamped = Boolean(p.liveStamps?.[id]);
    p._inquiry[id] = {
      step: stamped ? 2 : 0,
      predict: null,
      explored: stamped,
      flipped: stamped,
    };
  }
  return p._inquiry[id];
}

export function pickInquiryPredict(p, id, idx) {
  const st = getInquiryState(p, id);
  st.predict = Number(idx);
  return st;
}

export function markInquiryExplored(p, id) {
  const st = getInquiryState(p, id);
  st.explored = true;
  if (st.step === 0) st.step = 1;
  return st;
}

export function setInquiryStep(p, id, step) {
  const st = getInquiryState(p, id);
  st.step = Math.max(0, Math.min(2, Number(step) || 0));
  return st;
}

export function flipInquiryConclusion(p, id, title = "") {
  const st = getInquiryState(p, id);
  if (!st.explored) return { flipped: false, newlyStamped: false };
  st.flipped = true;
  st.step = 2;
  const stamps = ensureLiveStamps(p);
  const newlyStamped = !stamps[id];
  if (newlyStamped) {
    stamps[id] = { day: dateKey(Date.now(), p.zone), title: title || id };
  }
  return { flipped: true, newlyStamped };
}

export function resetInquiry(p, id) {
  if (!p) return;
  if (!p._inquiry) p._inquiry = {};
  p._inquiry[id] = { step: 0, predict: null, explored: false, flipped: false };
}

export function renderInquiryPanel(p, target, { compact = false } = {}) {
  const spec = getInquirySpec(target);
  if (!spec) return "";
  const id = String(target.id || "item");
  const st = getInquiryState(p, id);
  const stamped = Boolean(p?.liveStamps?.[id]);
  const tabs = [
    [0, "1", "先猜一猜"],
    [1, "2", "动手观察"],
    [2, "3", "掀开结论"],
  ];

  const verdictLine =
    st.predict == null
      ? "你跳过了预测直接亲手实验——靠自己的眼睛发现规律一样很棒！"
      : st.predict === spec.correctPredict
        ? "你的直觉猜中啦！刚才亲手实验的现象正好验证了你的想法。"
        : "太有价值的发现了！你的第一直觉和真实现象不一样——正是这种反差，让你永远记住这个真正的规律！";

  let bodyHtml = "";
  if (st.step === 0) {
    bodyHtml = `
      <div class="lp-step-body">
        <p class="lp-question">${esc(spec.question)}</p>
        <div class="lp-predict-opts">
          ${spec.options
            .map(
              (opt, idx) =>
                `<button type="button" class="btn lp-opt ${st.predict === idx ? "chosen" : ""}" data-act="lppredict:${esc(id)}:${idx}" aria-pressed="${st.predict === idx}">
                  ${ico(st.predict === idx ? "circle-dot" : "circle")}<span>${esc(opt)}</span>
                </button>`,
            )
            .join("")}
        </div>
        <div class="lp-step-foot">
          <small class="lp-note">${st.predict != null ? "已记下你的直觉（不判对错）！现在去动手验证吧。" : "先暴露直觉印象更深；不想猜也可以直接动手。"}</small>
          <div class="actions">
            <button type="button" class="btn primary" data-act="lpstep:${esc(id)}:1">${ico("hand")}${st.predict != null ? "去动手验证" : "不猜了，直接动手"}</button>
          </div>
        </div>
      </div>`;
  } else if (st.step === 1) {
    bodyHtml = `
      <div class="lp-step-body">
        <p class="lp-explore-goal">${ico("compass")} <span>${esc(spec.exploreGoal)}</span></p>
        ${
          st.predict != null
            ? `<div class="lp-guess-tag">${ico("lightbulb")} 你刚才的直觉：<b>${esc(spec.options[st.predict])}</b></div>`
            : ""
        }
        <div class="lp-explore-status ${st.explored ? "is-ready" : ""}">
          ${
            st.explored
              ? `${ico("check")} <span>太棒了，你已经亲手操作观察到了现象！现在可以去掀开课本结论对照啦。</span>`
              : `${ico("sparkles")} <span>试着拖动上方的实验滑块、点击 3D 模型零件，或者点下方按钮标记「我已观察清楚」。</span>`
          }
        </div>
        <div class="actions">
          ${
            st.explored
              ? `<button type="button" class="btn primary" data-act="lpstep:${esc(id)}:2">${ico("book-open")}去掀开课本结论</button>`
              : `<button type="button" class="btn primary" data-act="lpexplore:${esc(id)}">${ico("check")}我已动手观察清楚</button>`
          }
          <button type="button" class="btn quiet" data-act="lpreset:${esc(id)}">${ico("rotate-ccw")}全部重来</button>
        </div>
      </div>`;
  } else {
    bodyHtml = `
      <div class="lp-step-body">
        ${
          !st.flipped
            ? `<div class="lp-flap-locked ${st.explored ? "is-unlockable" : ""}">
                <div class="lp-flap-paper">
                  <span class="lp-flap-icon">${ico(st.explored ? "sparkles" : "lock-keyhole")}</span>
                  <b>${st.explored ? "折页已解锁 · 点这里掀开对照课本结论" : "先在第 2 步动手观察，再掀开对照课本"}</b>
                  <small>${st.explored ? "掀开后可以看到你的直觉与真实规律的对比，并盖下一枚验证印章！" : "去实验台动一动滑块或点一点 3D 模型零件，折页就会自动解锁。"}</small>
                  ${
                    st.explored
                      ? `<button type="button" class="btn primary" data-act="lpflip:${esc(id)}">${ico("book-open")}掀开纸片看结论</button>`
                      : `<button type="button" class="btn" data-act="lpstep:${esc(id)}:1">${ico("hand")}回到第 2 步动手试</button>`
                  }
                </div>
              </div>`
            : `<div class="lp-flap-open">
                <div class="lp-verdict">${ico("sparkles")} <span>${esc(verdictLine)}</span></div>
                <blockquote class="lp-quote">${esc(spec.quote)}</blockquote>
                ${spec.formula ? `<div class="lp-formula">${esc(spec.formula)}</div>` : ""}
                ${spec.why ? `<p class="lp-why"><b>为什么会这样：</b>${esc(spec.why)}</p>` : ""}
                <div class="lp-seal-row">
                  <span class="lp-seal" aria-label="活页印章：${esc(spec.stamp)}">${esc(spec.stamp)}</span>
                  <small>${stamped ? "已收入你的活页印章册 · 可随时重来再试" : "亲手验证完成"}</small>
                  <button type="button" class="btn quiet" data-act="lpreset:${esc(id)}">${ico("rotate-ccw")}全部重来</button>
                </div>
              </div>`
        }
      </div>`;
  }

  return `
    <section class="sheet live-panel ${compact ? "is-compact" : ""}" aria-label="活页探究三步法">
      <div class="lp-head">
        <div>
          <span class="cap">${ico("book-open")} 活页探究三步法</span>
          ${stamped ? `<span class="lp-head-stamp">${ico("check")} 已盖章：${esc(spec.stamp)}</span>` : ""}
        </div>
        <div class="lp-tabs" role="tablist" aria-label="探究步骤">
          ${tabs
            .map(
              ([idx, num, label]) =>
                `<button type="button" class="lp-tab ${st.step === idx ? "is-active" : ""}" role="tab" aria-selected="${st.step === idx}" data-act="lpstep:${esc(id)}:${idx}"><b>${num}</b><span>${label}</span></button>`,
            )
            .join("")}
        </div>
      </div>
      ${bodyHtml}
    </section>
  `;
}
