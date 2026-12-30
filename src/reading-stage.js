// Interactive English Reading Stage ("英语阅读互动小剧场")
// Inspired by derekfuture/livebook's reading-stage pedagogy, cleanly engineered under MIT
// for Little Discovery Garden (primary / junior / senior + Gemini AI custom passages).
// Isomorphic module: runs natively in Node.js unit tests and binds Lucide icons in browser.

import { esc } from "./model.js";

let rsIconRenderer = (name) =>
  `<span class="ico" data-icon="${esc(name)}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg></span>`;

export function bindReadingIcons(fn) {
  if (typeof fn === "function") rsIconRenderer = fn;
}

const ico = (name) => rsIconRenderer(name);

export const POS_META = {
  "n.": { label: "名词", tone: "noun" },
  "v.": { label: "动词", tone: "verb" },
  "adj.": { label: "形容词", tone: "adj" },
  "adv.": { label: "副词", tone: "adv" },
  "prep.": { label: "介词", tone: "prep" },
  "pron.": { label: "代词", tone: "pron" },
  "conj.": { label: "连词", tone: "conj" },
  "art.": { label: "冠词", tone: "gram" },
  "det.": { label: "限定词", tone: "gram" },
  "aux.": { label: "助动词", tone: "gram" },
};

export const READING_LESSONS = [
  {
    id: "raindrop-journey",
    stage: "primary",
    title: "The Little Raindrop's Journey",
    zhTitle: "小雨滴的旅行",
    topic: "自然与水循环",
    mood: "storybook",
    goal: "掌握一般现在时动作变化与空间介词 above / into / across",
    entities: [
      { id: "sun", name: "太阳", word: "sun", kind: "sun", x: 78, y: 20, scale: 1.05, color: "#f6bd41", motion: "glow" },
      { id: "cloud", name: "白云", word: "cloud", kind: "cloud", x: 46, y: 22, scale: 1.08, color: "#f4f7f9", motion: "float" },
      { id: "raindrop", name: "小雨滴", word: "raindrop", kind: "rain", x: 47, y: 46, scale: 1.0, color: "#5fa8d3", motion: "bob" },
      { id: "river", name: "小河", word: "river", kind: "river", x: 26, y: 76, scale: 1.05, color: "#68b0c9", motion: "flow" },
      { id: "flower", name: "花园小花", word: "flowers", kind: "flower", x: 72, y: 75, scale: 1.0, color: "#e67c6a", motion: "sway" },
    ],
    paragraphs: [
      {
        zh: "清晨，温暖的太阳照耀着安静的小河。一滴小小的雨滴升到天空里，藏进一朵蓬松的白云中。",
        mainIdea: "阳光温暖小河，小雨滴升上天空进入云朵",
        sentences: [
          {
            text: "In the morning, the warm sun shines above the quiet river.",
            zh: "清晨，温暖的太阳照耀在安静的小河上方。",
            focusEntities: ["sun", "river"],
            words: [
              { w: "warm", pos: "adj.", ipa: "/wɔːm/", mean: "温暖的", chunk: "the warm sun（温暖的太阳）", role: "定语", ent: "sun" },
              { w: "sun", pos: "n.", ipa: "/sʌn/", mean: "太阳", chunk: "the warm sun（温暖的太阳）", role: "主语", ent: "sun" },
              { w: "shines", pos: "v.", ipa: "/ʃaɪnz/", mean: "照耀；发光", chunk: "shine above（在……上方照耀）", role: "谓语", ent: "sun", ground: "river", replay: true, replayTip: "金色太阳在空中泛起光芒，把暖意洒向下方的小河" },
              { w: "above", pos: "prep.", ipa: "/əˈbʌv/", mean: "在……正上方（不接触）", chunk: "above the river（在小河上方）", role: "介词", ent: "sun", ground: "river", replay: true, replayTip: "看位置关系：太阳高高在上，小河在下方作为参照" },
              { w: "quiet", pos: "adj.", ipa: "/ˈkwaɪət/", mean: "安静的；平静的", chunk: "the quiet river（安静的小河）", role: "定语", ent: "river" },
              { w: "river", pos: "n.", ipa: "/ˈrɪvə/", mean: "河流；小河", chunk: "the quiet river（安静的小河）", role: "介词宾语", ent: "river" },
            ],
          },
          {
            text: "A tiny raindrop rises into a soft cloud in the sky.",
            zh: "一滴小小的雨滴升进天空里一朵柔软的白云中。",
            focusEntities: ["raindrop", "cloud"],
            words: [
              { w: "tiny", pos: "adj.", ipa: "/ˈtaɪni/", mean: "极小的；小小的", chunk: "a tiny raindrop（一滴小雨滴）", role: "定语", ent: "raindrop" },
              { w: "raindrop", pos: "n.", ipa: "/ˈreɪndrɒp/", mean: "雨滴", chunk: "a tiny raindrop", wb: "rain（雨）+ drop（滴）", role: "主语", ent: "raindrop" },
              { w: "rises", pos: "v.", ipa: "/ˈraɪzɪz/", mean: "上升；升起", chunk: "rise into（升入……之中）", role: "谓语", ent: "raindrop", ground: "cloud", replay: true, replayTip: "小雨滴轻轻向上飘升，飞向高处的云朵" },
              { w: "into", pos: "prep.", ipa: "/ˈɪntuː/", mean: "进入……里面", chunk: "rise into a cloud（升进云朵里）", role: "介词", ent: "raindrop", ground: "cloud", replay: true, replayTip: "由外向内进入：小雨滴钻进白云里" },
              { w: "soft", pos: "adj.", ipa: "/sɒft/", mean: "柔软蓬松的", chunk: "a soft cloud（柔软的云朵）", role: "定语", ent: "cloud" },
              { w: "cloud", pos: "n.", ipa: "/klaʊd/", mean: "云；云朵", chunk: "in the sky（在天空中）", role: "介词宾语", ent: "cloud" },
            ],
          },
        ],
      },
      {
        zh: "很快，云朵变重了，小雨滴飘落下来唤醒花园里的小花。它欢快地穿过草地流回小河，准备开启下一次冒险。",
        mainIdea: "小雨滴落回花园并流回小河，完成自然循环",
        sentences: [
          {
            text: "Soon the cloud grows heavy and the raindrop falls onto the thirsty flowers.",
            zh: "很快云朵变得沉重，小雨滴落在口渴的小花上。",
            focusEntities: ["cloud", "raindrop", "flower"],
            words: [
              { w: "Soon", pos: "adv.", ipa: "/suːn/", mean: "很快；不久", role: "状语", ent: "cloud" },
              { w: "heavy", pos: "adj.", ipa: "/ˈhevi/", mean: "沉重的；厚重的", chunk: "grow heavy（变重）", role: "表语", ent: "cloud" },
              { w: "falls", pos: "v.", ipa: "/fɔːlz/", mean: "落下；降落", chunk: "fall onto（落到……表面上）", role: "谓语", ent: "raindrop", ground: "flower", replay: true, replayTip: "小雨滴从云端落向花园里的红色小花" },
              { w: "onto", pos: "prep.", ipa: "/ˈɒntuː/", mean: "落到……表面上", chunk: "fall onto the flowers", role: "介词", ent: "raindrop", ground: "flower", replay: true, replayTip: "落向目标表面：雨滴落在花瓣上" },
              { w: "thirsty", pos: "adj.", ipa: "/ˈθɜːsti/", mean: "口渴的；缺水的", chunk: "thirsty flowers（口渴的小花）", role: "定语", ent: "flower" },
              { w: "flowers", pos: "n.", ipa: "/ˈflaʊəz/", mean: "花朵（复数）", wb: "flower + -s 复数", role: "介词宾语", ent: "flower" },
            ],
          },
          {
            text: "Then it flows across the garden back to the river.",
            zh: "接着它穿过花园流回到小河里。",
            focusEntities: ["raindrop", "flower", "river"],
            words: [
              { w: "Then", pos: "adv.", ipa: "/ðen/", mean: "然后；接着", role: "状语", ent: "raindrop" },
              { w: "it", pos: "pron.", ipa: "/ɪt/", mean: "它（指代小雨滴）", role: "主语", ent: "raindrop" },
              { w: "flows", pos: "v.", ipa: "/fləʊz/", mean: "流动；流淌", chunk: "flow back to（流回到）", role: "谓语", ent: "river", ground: "flower", replay: true, replayTip: "水流沿着花园地面潺潺汇回小河" },
              { w: "across", pos: "prep.", ipa: "/əˈkrɒs/", mean: "横穿；穿过（表面）", chunk: "across the garden（穿过花园）", role: "介词", ent: "raindrop", ground: "flower", replay: true, replayTip: "从花园表面一头横穿向另一头的小河" },
              { w: "back", pos: "adv.", ipa: "/bæk/", mean: "回到原处", chunk: "back to the river（回到小河）", role: "状语", ent: "river" },
            ],
          },
        ],
      },
    ],
    anatomy: [
      {
        sentence: "In the morning, the warm sun shines above the quiet river.",
        zh: "清晨，温暖的太阳照耀在安静的小河上方。",
        grammar: "时间状语前置 + 方位介词短语作地点状语",
        parts: [
          { kind: "mod", text: "In the morning,", role: "时间状语", question: "什么时候发生？", zh: "在清晨", ent: "sun" },
          { kind: "trunk", text: "the warm sun shines", role: "句子主干", question: "谁在做什么？", zh: "温暖的太阳照耀着", ent: "sun" },
          { kind: "mod", text: "above the quiet river.", role: "地点状语", question: "照耀在哪里？", zh: "在安静的小河上方", ent: "river" },
        ],
      },
      {
        sentence: "Soon the cloud grows heavy and the raindrop falls onto the thirsty flowers.",
        zh: "很快云朵变得沉重，小雨滴落在口渴的小花上。",
        grammar: "and 连接的两个并列因果分句",
        parts: [
          { kind: "trunk", text: "Soon the cloud grows heavy", role: "前因分句", question: "先发生了什么变化？", zh: "很快云朵变得沉重", ent: "cloud" },
          { kind: "next", text: "and the raindrop falls", role: "结果主干", question: "紧接着引发了什么？", zh: "于是小雨滴落了下来", ent: "raindrop" },
          { kind: "mod", text: "onto the thirsty flowers.", role: "方向状语", question: "落到哪里去了？", zh: "落到口渴的小花上", ent: "flower" },
        ],
      },
    ],
    exercises: [
      {
        type: "tf",
        statement: "The tiny raindrop rises from the flowers directly into the sun.",
        answer: false,
        correction: "The tiny raindrop rises from the river into a soft cloud in the sky.",
      },
      {
        type: "tf",
        statement: "After watering the flowers, the water flows back to the river.",
        answer: true,
        correction: "",
      },
      {
        type: "cloze",
        prompt: "The warm sun shines ___ the quiet river.",
        answer: "above",
        options: ["above", "under", "inside"],
        explain: "太阳高悬在小河正上方且不接触水面，因此用空间介词 above。",
      },
    ],
  },
  {
    id: "old-stone-bridge",
    stage: "junior",
    title: "Lanterns by the Old Stone Bridge",
    zhTitle: "古石桥畔的灯火",
    topic: "故事与定语从句",
    mood: "mist",
    goal: "理解 who 引导的定语从句、一般过去时叙事与因果推动",
    entities: [
      { id: "moon", name: "明月", word: "moon", kind: "star", x: 80, y: 18, scale: 1.0, color: "#f6d97a", motion: "glow" },
      { id: "bridge", name: "古石桥", word: "bridge", kind: "bridge", x: 48, y: 66, scale: 1.15, color: "#8c9a9e", motion: "none" },
      { id: "lantern", name: "红灯笼", word: "lanterns", kind: "lantern", x: 35, y: 42, scale: 1.05, color: "#df5f4b", motion: "sway" },
      { id: "musician", name: "吹笛乐手", word: "musician", kind: "person", x: 52, y: 47, scale: 1.05, color: "#334d5c", motion: "bob" },
      { id: "boat", name: "乌篷小船", word: "boat", kind: "boat", x: 75, y: 78, scale: 1.0, color: "#5e7d8b", motion: "flow" },
    ],
    paragraphs: [
      {
        zh: "夜幕降临，红灯笼沿着古石桥一盏盏亮起。一位吹着木笛的年轻乐手站在桥中央。",
        mainIdea: "石桥点亮灯笼，吹笛乐手登场",
        sentences: [
          {
            text: "At dusk, warm red lanterns glowed along the old stone bridge.",
            zh: "黄昏时分，温暖的红灯笼沿着古石桥亮了起来。",
            focusEntities: ["lantern", "bridge"],
            words: [
              { w: "dusk", pos: "n.", ipa: "/dʌsk/", mean: "黄昏；薄暮", chunk: "at dusk（在黄昏时分）", role: "介词宾语", ent: "moon" },
              { w: "lanterns", pos: "n.", ipa: "/ˈlæntənz/", mean: "灯笼", chunk: "warm red lanterns", role: "主语", ent: "lantern" },
              { w: "glowed", pos: "v.", ipa: "/ɡləʊd/", mean: "发出柔和的光", chunk: "glow along（沿……发光）", wb: "glow + -ed 过去式", role: "谓语", ent: "lantern", ground: "bridge", replay: true, replayTip: "古桥上的红灯笼一盏盏亮起暖色光圈" },
              { w: "along", pos: "prep.", ipa: "/əˈlɒŋ/", mean: "沿着；顺着", chunk: "along the bridge（沿着桥身）", role: "介词", ent: "lantern", ground: "bridge", replay: true, replayTip: "灯笼顺着石桥弧线排开" },
              { w: "bridge", pos: "n.", ipa: "/brɪdʒ/", mean: "桥；石桥", chunk: "the old stone bridge", role: "介词宾语", ent: "bridge" },
            ],
          },
          {
            text: "A young musician who played a wooden flute stood in the middle of the bridge.",
            zh: "一位吹着木笛的年轻乐手站在石桥正中央。",
            focusEntities: ["musician", "bridge"],
            words: [
              { w: "musician", pos: "n.", ipa: "/mjuˈzɪʃn/", mean: "音乐家；乐手", wb: "music + -ian（从事……的人）", role: "主语", ent: "musician" },
              { w: "who", pos: "pron.", ipa: "/huː/", mean: "（定语从句关系代词，指代那位乐手）", chunk: "musician who played...", role: "定语从句主语", ent: "musician" },
              { w: "played", pos: "v.", ipa: "/pleɪd/", mean: "演奏；吹奏", chunk: "play a wooden flute（吹木笛）", role: "从句谓语", ent: "musician", replay: true, replayTip: "桥上的年轻乐手轻轻扬手吹响木笛" },
              { w: "stood", pos: "v.", ipa: "/stʊd/", mean: "站立（stand 的过去式）", chunk: "stand in the middle of（站在……中央）", role: "主句谓语", ent: "musician", ground: "bridge" },
              { w: "middle", pos: "n.", ipa: "/ˈmɪdl/", mean: "中间；中央", chunk: "in the middle of the bridge", role: "介词宾语", ent: "bridge", ground: "musician" },
            ],
          },
        ],
      },
      {
        zh: "他的笛声引得一艘安静的小船在月下停了下来。尽管晚风微凉，灯光与乐声却让整个河岸温暖起来。",
        mainIdea: "笛声吸引小船停驻，灯光乐声带来温暖",
        sentences: [
          {
            text: "His clear melody made a quiet boat stop under the bright moon.",
            zh: "他清澈的笛声让一艘安静的小船停在了明月之下。",
            focusEntities: ["musician", "boat", "moon"],
            words: [
              { w: "melody", pos: "n.", ipa: "/ˈmelədi/", mean: "旋律；乐曲", chunk: "clear melody（清澈的旋律）", role: "主语", ent: "musician" },
              { w: "made", pos: "v.", ipa: "/meɪd/", mean: "使；促使（make 的过去式）", chunk: "make sb./sth. do（使……做某事）", role: "谓语", ent: "musician", ground: "boat", replay: true, replayTip: "乐声像一股温柔的力量传向水面，让小船停下来倾听" },
              { w: "boat", pos: "n.", ipa: "/bəʊt/", mean: "小船", chunk: "a quiet boat", role: "宾语", ent: "boat" },
              { w: "stop", pos: "v.", ipa: "/stɒp/", mean: "停下（作宾语补足语）", chunk: "make a boat stop", role: "宾语补足语", ent: "boat", replay: true, replayTip: "乌篷小船缓缓减速，静静停在石桥旁" },
              { w: "under", pos: "prep.", ipa: "/ˈʌndə/", mean: "在……下方", chunk: "under the bright moon（在明月下）", role: "介词", ent: "boat", ground: "moon", replay: true, replayTip: "小船停在水面，高悬的明月在上方照亮河面" },
              { w: "moon", pos: "n.", ipa: "/muːn/", mean: "月亮", chunk: "the bright moon", role: "介词宾语", ent: "moon" },
            ],
          },
          {
            text: "Although the night wind felt cool, the lanterns brought warmth to the whole river.",
            zh: "虽然夜风微凉，但红灯笼给整条河带来了温暖。",
            focusEntities: ["lantern", "bridge", "boat"],
            words: [
              { w: "Although", pos: "conj.", ipa: "/ɔːlˈðəʊ/", mean: "虽然；尽管（引导让步状语从句）", chunk: "Although..., ...（注意不与 but 连用）", role: "连词", ent: "lantern" },
              { w: "cool", pos: "adj.", ipa: "/kuːl/", mean: "凉爽的；微凉的", chunk: "feel cool（感觉微凉）", role: "表语", ent: "moon" },
              { w: "brought", pos: "v.", ipa: "/brɔːt/", mean: "带来（bring 的过去式）", chunk: "bring warmth to（给……带来温暖）", role: "主句谓语", ent: "lantern", ground: "boat", replay: true, replayTip: "红灯笼的暖光倒映在河面上，照亮了石桥和小船" },
              { w: "warmth", pos: "n.", ipa: "/wɔːmθ/", mean: "温暖；暖意", wb: "warm（暖）+ -th 名词后缀", role: "宾语", ent: "lantern" },
            ],
          },
        ],
      },
    ],
    anatomy: [
      {
        sentence: "A young musician who played a wooden flute stood in the middle of the bridge.",
        zh: "一位吹着木笛的年轻乐手站在石桥正中央。",
        grammar: "who 引导的限制性定语从句（修饰主语 musician）",
        parts: [
          { kind: "trunk", text: "A young musician", role: "主语", question: "主角是谁？", zh: "一位年轻乐手", ent: "musician" },
          { kind: "mod", text: "who played a wooden flute", role: "定语从句", question: "是哪一位乐手？", zh: "吹着木笛的那一位", ent: "musician" },
          { kind: "trunk", text: "stood", role: "主句谓语", question: "他做了什么动作？", zh: "站在", ent: "musician" },
          { kind: "mod", text: "in the middle of the bridge.", role: "地点状语", question: "站在哪里？", zh: "石桥的正中央", ent: "bridge" },
        ],
      },
      {
        sentence: "Although the night wind felt cool, the lanterns brought warmth to the whole river.",
        zh: "虽然夜风微凉，但红灯笼给整条河带来了温暖。",
        grammar: "Although 引导的让步状语从句（英文不与 but 同时出现）",
        parts: [
          { kind: "mod", text: "Although the night wind felt cool,", role: "让步状语从句", question: "面临什么相反条件？", zh: "尽管夜风有些微凉", ent: "moon" },
          { kind: "trunk", text: "the lanterns brought warmth", role: "主句主干", question: "真正的结果是什么？", zh: "红灯笼带来了温暖", ent: "lantern" },
          { kind: "next", text: "to the whole river.", role: "对象状语", question: "把温暖带给了谁？", zh: "带给了整条河岸", ent: "boat" },
        ],
      },
    ],
    exercises: [
      {
        type: "tf",
        statement: "The musician stood on the boat while playing a wooden flute.",
        answer: false,
        correction: "The musician stood in the middle of the old stone bridge.",
      },
      {
        type: "tf",
        statement: "The clear melody caused a quiet boat to stop under the moon.",
        answer: true,
        correction: "",
      },
      {
        type: "cloze",
        prompt: "A young musician ___ played a wooden flute stood on the bridge.",
        answer: "who",
        options: ["who", "which", "where"],
        explain: "先行词 musician 指人，且关系词在定语从句中作主语，用 who。",
      },
    ],
  },
  {
    id: "quiet-ridge",
    stage: "senior",
    title: "Across the Quiet Ridge",
    zhTitle: "黎明前的山脊",
    topic: "自然探索与复杂句式",
    mood: "night",
    goal: "掌握非谓语分词伴随、比较结构与空间时间递进表达",
    entities: [
      { id: "stars", name: "星辰", word: "stars", kind: "star", x: 76, y: 17, scale: 1.05, color: "#f6dc84", motion: "glow" },
      { id: "ridge", name: "高峻山脊", word: "ridge", kind: "mountain", x: 52, y: 62, scale: 1.2, color: "#546b7d", motion: "none" },
      { id: "camp", name: "山谷营地", word: "camp", kind: "camp", x: 22, y: 78, scale: 1.0, color: "#df9152", motion: "glow" },
      { id: "guide", name: "领队向导", word: "guide", kind: "person", x: 48, y: 42, scale: 1.0, color: "#e06d53", motion: "climb" },
      { id: "beacon", name: "山顶信标灯", word: "beacon", kind: "lantern", x: 66, y: 31, scale: 1.0, color: "#ffcf5c", motion: "glow" },
    ],
    paragraphs: [
      {
        zh: "黎明前，领队带着一盏小灯离开营地，沿着静谧的山脊向上攀登。山顶的信标灯比山谷营地高出许多，在星群之下静静闪烁。",
        mainIdea: "黎明前离开营地向高处信标灯攀登",
        sentences: [
          {
            text: "Before dawn, the guide left the valley camp, carrying a steady light along the ridge.",
            zh: "黎明前，向导提着一盏稳定的灯离开山谷营地，沿着山脊前行。",
            focusEntities: ["guide", "camp", "ridge"],
            words: [
              { w: "Before", pos: "prep.", ipa: "/bɪˈfɔː/", mean: "在……之前（时间先后）", chunk: "before dawn（在黎明之前）", role: "介词", ent: "stars", ground: "camp" },
              { w: "guide", pos: "n.", ipa: "/ɡaɪd/", mean: "向导；领队", chunk: "the guide", role: "主语", ent: "guide" },
              { w: "left", pos: "v.", ipa: "/left/", mean: "离开（leave 的过去式）", chunk: "leave the valley camp", role: "谓语", ent: "guide", ground: "camp", replay: true, replayTip: "向导从温暖的山谷营地出发，向更高的山脊迈步" },
              { w: "carrying", pos: "v.", ipa: "/ˈkæriɪŋ/", mean: "提着；携带着（现在分词作伴随状语）", chunk: "carrying a steady light", role: "伴随状语", ent: "guide", ground: "beacon", replay: true, replayTip: "动作伴随发生：一边沿山脊攀登，一边稳稳提灯" },
              { w: "ridge", pos: "n.", ipa: "/rɪdʒ/", mean: "山脊；山梁", chunk: "along the ridge（沿着山脊）", role: "介词宾语", ent: "ridge" },
            ],
          },
          {
            text: "Higher than the camp below, a golden beacon flickered beneath the pale stars.",
            zh: "比下方营地高得多，一盏金色信标灯在淡色星辰下微微闪烁。",
            focusEntities: ["beacon", "camp", "stars"],
            words: [
              { w: "Higher", pos: "adj.", ipa: "/ˈhaɪə/", mean: "更高的（比较级）", chunk: "higher than the camp（比营地更高）", role: "状语", ent: "beacon", ground: "camp", replay: true, replayTip: "视线对比高度：山顶信标灯高居山脊之上，营地在山脚下方" },
              { w: "camp", pos: "n.", ipa: "/kæmp/", mean: "营地", chunk: "the camp below（下方的营地）", role: "比较对象", ent: "camp" },
              { w: "beacon", pos: "n.", ipa: "/ˈbiːkən/", mean: "信标灯；指路灯塔", chunk: "a golden beacon", role: "主语", ent: "beacon" },
              { w: "flickered", pos: "v.", ipa: "/ˈflɪkəd/", mean: "闪烁；摇曳发光", role: "谓语", ent: "beacon", replay: true, replayTip: "山顶的金色信标在夜色山风中一明一暗地闪烁" },
              { w: "beneath", pos: "prep.", ipa: "/bɪˈniːθ/", mean: "在……正下方（文学用词）", chunk: "beneath the pale stars", role: "介词", ent: "beacon", ground: "stars" },
              { w: "stars", pos: "n.", ipa: "/stɑːz/", mean: "星星；星辰", chunk: "the pale stars（微白的星辰）", role: "介词宾语", ent: "stars" },
            ],
          },
        ],
      },
    ],
    anatomy: [
      {
        sentence: "Before dawn, the guide left the valley camp, carrying a steady light along the ridge.",
        zh: "黎明前，向导提着一盏稳定的灯离开山谷营地，沿着山脊前行。",
        grammar: "现在分词短语 carrying... 作伴随状语（与主语 guide 构成主动关系）",
        parts: [
          { kind: "mod", text: "Before dawn,", role: "时间状语", question: "在什么时间点之前？", zh: "在黎明之前", ent: "stars" },
          { kind: "trunk", text: "the guide left the valley camp,", role: "主句主干", question: "谁完成了什么主动作？", zh: "向导离开了山谷营地", ent: "guide" },
          { kind: "next", text: "carrying a steady light along the ridge.", role: "分词伴随状语", question: "离开的同时还伴随着什么动作？", zh: "沿着山脊稳稳提着一盏灯", ent: "ridge" },
        ],
      },
      {
        sentence: "Higher than the camp below, a golden beacon flickered beneath the pale stars.",
        zh: "比下方营地高得多，一盏金色信标灯在淡色星辰下微微闪烁。",
        grammar: "形容词比较级短语前置作状语 + 空间层次对比",
        parts: [
          { kind: "mod", text: "Higher than the camp below,", role: "比较状语", question: "它和营地的高度关系如何？", zh: "比下方的营地更高", ent: "camp" },
          { kind: "trunk", text: "a golden beacon flickered", role: "主句主干", question: "是什么在发光？", zh: "一盏金色信标灯在闪烁", ent: "beacon" },
          { kind: "mod", text: "beneath the pale stars.", role: "地点状语", question: "在什么背景之下？", zh: "在淡色星辰之下", ent: "stars" },
        ],
      },
    ],
    exercises: [
      {
        type: "tf",
        statement: "The golden beacon was placed lower than the valley camp.",
        answer: false,
        correction: "The golden beacon stood higher than the valley camp, on the ridge.",
      },
      {
        type: "cloze",
        prompt: "The guide left the valley camp, ___ a steady light along the ridge.",
        answer: "carrying",
        options: ["carrying", "carried", "carries"],
        explain: "主语 the guide 与 carry 为主动伴随关系，故用现在分词 carrying 作伴随状语。",
      },
    ],
  },
];

export const DEMO_ENGLISH_PASSAGES = {
  primary: "In the morning, a small bird sings on the green tree. Then it flies across the sunny garden to find sweet apples.",
  junior: "Yesterday evening, a clever cat that wore a red bell waited beside the warm window while soft rain fell on the street.",
  senior: "Standing on the quiet cliff at dawn, the young explorer watched golden light spread across the misty sea.",
};

export function allReadingLessons(p) {
  const custom = Array.isArray(p?.readingLessons) ? p.readingLessons : [];
  return [...custom, ...READING_LESSONS];
}

export function getReadingLesson(p, id) {
  const list = allReadingLessons(p);
  if (id) {
    const found = list.find((l) => l.id === id);
    if (found) return found;
  }
  const stage = p?.stage === "garden" ? "primary" : p?.stage || "primary";
  return list.find((l) => l.stage === stage) || list[0];
}

export function flattenSentences(lesson) {
  const out = [];
  (lesson?.paragraphs || []).forEach((para, pIdx) => {
    (para.sentences || []).forEach((s, sIdx) => {
      out.push({ ...s, pIdx, sIdx, flatIdx: out.length });
    });
  });
  return out;
}

function cleanToken(raw) {
  return String(raw || "").replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "");
}

export function findWordCard(lesson, sentenceFlatIdx, tokenText) {
  const sentences = flattenSentences(lesson);
  const s = sentences[sentenceFlatIdx] || sentences[0];
  if (!s) return null;
  const target = cleanToken(tokenText).toLowerCase();
  if (!target) return null;
  const exact = (s.words || []).find((w) => cleanToken(w.w).toLowerCase() === target);
  if (exact) return { word: exact, sentence: s, flatIdx: s.flatIdx };
  // Search across whole lesson if not annotated in current sentence
  for (const item of sentences) {
    const m = (item.words || []).find((w) => cleanToken(w.w).toLowerCase() === target);
    if (m) return { word: m, sentence: item, flatIdx: item.flatIdx };
  }
  return null;
}

// Bidirectional lookup: clicking a stage entity finds the word in the text that names it!
export function findWordForEntity(lesson, entityId, preferredFlatIdx = -1) {
  const ent = (lesson?.entities || []).find((e) => e.id === entityId);
  if (!ent) return null;
  const sentences = flattenSentences(lesson);
  const order =
    preferredFlatIdx >= 0 && sentences[preferredFlatIdx]
      ? [sentences[preferredFlatIdx], ...sentences.filter((_, i) => i !== preferredFlatIdx)]
      : sentences;
  const entWord = cleanToken(ent.word).toLowerCase();
  for (const s of order) {
    const byName = (s.words || []).find((w) => cleanToken(w.w).toLowerCase() === entWord);
    if (byName) return { word: byName, sentence: s, flatIdx: s.flatIdx, entity: ent };
  }
  for (const s of order) {
    const byEnt = (s.words || []).find((w) => w.ent === entityId);
    if (byEnt) return { word: byEnt, sentence: s, flatIdx: s.flatIdx, entity: ent };
  }
  return null;
}

function drawEntityArt(ent, styleMood) {
  const c = ent.color || "#6ea8c8";
  const stroke = styleMood === "night" ? "#d5e4f0" : "#274139";
  switch (ent.kind) {
    case "sun":
      return `
        <circle cx="0" cy="0" r="19" fill="${c}" opacity="0.22" class="rs-halo"/>
        <circle cx="0" cy="0" r="12" fill="${c}" stroke="${stroke}" stroke-width="1.6"/>
        <g stroke="${c}" stroke-width="1.8" stroke-linecap="round">
          <line x1="0" y1="-17" x2="0" y2="-21"/><line x1="0" y1="17" x2="0" y2="21"/>
          <line x1="-17" y1="0" x2="-21" y2="0"/><line x1="17" y1="0" x2="21" y2="0"/>
          <line x1="-12" y1="-12" x2="-15" y2="-15"/><line x1="12" y1="-12" x2="15" y2="-15"/>
          <line x1="-12" y1="12" x2="-15" y2="15"/><line x1="12" y1="12" x2="15" y2="15"/>
        </g>`;
    case "cloud":
      return `
        <path d="M-22 6 Q-26 -6 -14 -7 Q-10 -18 4 -15 Q16 -16 19 -5 Q28 -3 25 7 Z" fill="${c}" stroke="${stroke}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "rain":
      return `
        <path d="M0 -13 C7 -4 10 3 10 8 A10 10 0 1 1 -10 8 C-10 3 -7 -4 0 -13 Z" fill="${c}" stroke="${stroke}" stroke-width="1.6"/>
        <ellipse cx="-3" cy="6" rx="2.2" ry="3.5" fill="#ffffff" opacity="0.65"/>`;
    case "river":
      return `
        <path d="M-46 -6 Q-20 -13 4 -4 Q26 4 46 -5 L46 10 Q24 18 0 10 Q-24 2 -46 10 Z" fill="${c}" stroke="${stroke}" stroke-width="1.5"/>
        <path d="M-30 1 Q-12 -3 6 2 M14 4 Q28 8 38 3" fill="none" stroke="#eef9ff" stroke-width="1.6" stroke-linecap="round"/>`;
    case "flower":
      return `
        <line x1="0" y1="18" x2="0" y2="-2" stroke="#487c52" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M0 10 Q-11 6 -12 0 Q-4 1 0 7" fill="#77b06f" stroke="${stroke}" stroke-width="1.1"/>
        <path d="M0 8 Q11 4 12 -2 Q4 -1 0 5" fill="#77b06f" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="-6" cy="-7" r="5" fill="${c}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="6" cy="-7" r="5" fill="${c}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="0" cy="-12" r="5" fill="${c}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="0" cy="-3" r="5" fill="${c}" stroke="${stroke}" stroke-width="1.1"/>
        <circle cx="0" cy="-7" r="3.6" fill="#ffd86b"/>`;
    case "bridge":
      return `
        <path d="M-58 10 Q0 -26 58 10 L58 20 L36 20 Q0 -6 -36 20 L-58 20 Z" fill="${c}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-52 5 Q0 -28 52 5" fill="none" stroke="${stroke}" stroke-width="2"/>`;
    case "lantern":
      return `
        <circle cx="0" cy="0" r="18" fill="${c}" opacity="0.24" class="rs-halo"/>
        <line x1="0" y1="-16" x2="0" y2="-10" stroke="${stroke}" stroke-width="1.8"/>
        <rect x="-8" y="-10" width="16" height="19" rx="7" fill="${c}" stroke="${stroke}" stroke-width="1.5"/>
        <rect x="-5" y="-11" width="10" height="3" rx="1" fill="#3a332a"/>
        <rect x="-5" y="8" width="10" height="3" rx="1" fill="#3a332a"/>
        <line x1="0" y1="11" x2="0" y2="18" stroke="#e5b34b" stroke-width="1.8"/>`;
    case "boat":
      return `
        <path d="M-26 2 L26 2 L18 12 L-18 12 Z" fill="${c}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-12 2 Q0 -12 12 2 Z" fill="#dcd4be" stroke="${stroke}" stroke-width="1.4"/>
        <path d="M-32 15 Q0 19 32 15" fill="none" stroke="#9ac2d1" stroke-width="1.8" stroke-linecap="round"/>`;
    case "person":
      return `
        <circle cx="0" cy="-14" r="6.5" fill="#fff4dc" stroke="${stroke}" stroke-width="1.6"/>
        <path d="M-9 12 L-6 -5 Q0 -8 6 -5 L9 12 Z" fill="${c}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <line x1="5" y1="-1" x2="15" y2="-7" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>
        <line x1="-4" y1="12" x2="-5" y2="20" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="4" y1="12" x2="5" y2="20" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>`;
    case "mountain":
      return `
        <path d="M-66 26 L-18 -26 L16 6 L40 -14 L72 26 Z" fill="${c}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-18 -26 L-8 -10 L-26 -10 Z" fill="#eef4f7" opacity="0.8"/>`;
    case "camp":
      return `
        <circle cx="0" cy="4" r="18" fill="#ffb84d" opacity="0.22" class="rs-halo"/>
        <path d="M-18 12 L0 -12 L18 12 Z" fill="${c}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-5 12 L0 0 L5 12 Z" fill="#ffe9a6"/>`;
    case "star":
      return `
        <circle cx="0" cy="0" r="16" fill="${c}" opacity="0.2" class="rs-halo"/>
        <path d="M0 -13 L3.5 -3.5 L13 0 L3.5 3.5 L0 13 L-3.5 3.5 L-13 0 L-3.5 -3.5 Z" fill="${c}" stroke="${stroke}" stroke-width="1.3"/>`;
    default:
      return `<circle cx="0" cy="0" r="12" fill="${c}" stroke="${stroke}" stroke-width="1.6"/>`;
  }
}

export function renderReadingSvgStage(lesson, state = {}) {
  const styleMood = state.mood || lesson.mood || "storybook";
  const selected = state.selectedWord || null; // { word, flatIdx }
  const activeEnt = selected?.word?.ent || state.activeEntity || "";
  const groundEnt = selected?.word?.ground || "";
  const sentences = flattenSentences(lesson);
  const curSentence = sentences[state.sentenceIdx ?? 0] || sentences[0];
  const focusList = activeEnt ? [activeEnt, ...(groundEnt ? [groundEnt] : [])] : curSentence?.focusEntities || [];
  const showPins = !selected && !state.playing;
  const replaying = Boolean(state.replaying);

  const bgPalette =
    styleMood === "night"
      ? { skyTop: "#1a2942", skyBot: "#2c4160", hill: "#25394f", ground: "#1f3042" }
      : styleMood === "mist"
        ? { skyTop: "#e6ecf0", skyBot: "#d5dfe4", hill: "#c2cfd4", ground: "#b2c1c7" }
        : { skyTop: "#e7f3eb", skyBot: "#fdf8e6", hill: "#c9e0bc", ground: "#b3d2a7" };

  const entities = lesson.entities || [];
  const entSvg = entities
    .map((ent, idx) => {
      const px = Math.round(((Number(ent.x) || 50) / 100) * 520);
      const py = Math.round(((Number(ent.y) || 50) / 100) * 290);
      const isPrimary = activeEnt === ent.id;
      const isGround = groundEnt === ent.id && !isPrimary;
      const isSentenceFocus = !activeEnt && focusList.includes(ent.id);
      const isDim = Boolean(activeEnt && !isPrimary && !isGround);
      const cls = [
        "rs-entity",
        ent.motion && ent.motion !== "none" ? `motion-${ent.motion}` : "",
        isPrimary ? "is-primary" : "",
        isGround ? "is-ground" : "",
        isSentenceFocus ? "is-focus" : "",
        isDim ? "is-dim" : "",
        isPrimary && replaying ? "is-replaying" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const pin =
        showPins && idx < 4
          ? `<g class="rs-pin" transform="translate(0, -28)">
              <rect x="-28" y="-12" width="56" height="19" rx="9.5" fill="rgba(255,253,245,0.92)" stroke="#89a392" stroke-width="1"/>
              <text x="0" y="1" text-anchor="middle" font-size="10.5" font-weight="700" fill="#234237">${esc(ent.word)}</text>
            </g>`
          : "";

      const highlightRing = isPrimary
        ? `<circle cx="0" cy="0" r="28" fill="none" stroke="#e45c44" stroke-width="2.4" stroke-dasharray="5 3" class="rs-focus-ring"/>`
        : isGround
          ? `<circle cx="0" cy="0" r="26" fill="none" stroke="#5b97b0" stroke-width="1.8" stroke-dasharray="3 4" opacity="0.8"/>`
          : "";

      return `<g class="${cls}" data-act="rsent:${esc(ent.id)}" transform="translate(${px}, ${py}) scale(${ent.scale || 1})" role="button" tabindex="0" aria-label="点击查看对应单词：${esc(ent.word)}（${esc(ent.name)}）">
        <title>点一下：找回文章里的「${esc(ent.word)}」</title>
        <circle cx="0" cy="0" r="28" fill="transparent"/>
        ${highlightRing}
        ${drawEntityArt(ent, styleMood)}
        ${pin}
      </g>`;
    })
    .join("");

  return `
    <div class="rs-stage-wrap mood-${esc(styleMood)}">
      <svg class="rs-stage-svg" viewBox="0 0 520 290" role="img" aria-label="英语阅读互动小剧场舞台：${esc(lesson.title)}">
        <defs>
          <linearGradient id="rsSky-${esc(lesson.id)}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${bgPalette.skyTop}"/>
            <stop offset="100%" stop-color="${bgPalette.skyBot}"/>
          </linearGradient>
        </defs>
        <rect width="520" height="290" rx="18" fill="url(#rsSky-${esc(lesson.id)})"/>
        <path d="M0 218 Q130 185 265 212 T520 202 L520 290 L0 290 Z" fill="${bgPalette.hill}"/>
        <path d="M0 238 Q160 222 330 242 T520 232 L520 290 L0 290 Z" fill="${bgPalette.ground}"/>
        ${entSvg}
      </svg>
      <div class="rs-stage-hud">
        <span class="rs-stage-pill">${ico("sparkles")} 点舞台物体反查单词 · 点课文单词点亮舞台</span>
        ${
          replaying && selected?.word?.replayTip
            ? `<span class="rs-replay-banner" role="status">${ico("play")} ${esc(selected.word.replayTip)}</span>`
            : ""
        }
      </div>
    </div>
  `;
}

export function renderFiveLineWordCard(lesson, selected) {
  if (!selected?.word) {
    return `<div class="rs-word-empty">${ico("hand")} <div><b>点文章里带下划线的词，或直接点舞台上的物体</b><small>马上弹出 5 行极简词卡：发音、音标、本句意思、词块与句子成分，还能「再演一遍」动作！</small></div></div>`;
  }
  const { word, sentence, flatIdx } = selected;
  const meta = POS_META[word.pos] || { label: word.pos || "词", tone: "noun" };
  const tokens = String(sentence?.text || "").split(/\s+/).filter(Boolean);
  const annotatedMap = new Map(
    (sentence?.words || []).map((w) => [cleanToken(w.w).toLowerCase(), w]),
  );

  return `
    <article class="rs-word-card tone-${meta.tone}" aria-label="五行极简词卡">
      <!-- 1. 词 + 读音 -->
      <div class="rs-wc-row1">
        <strong class="rs-wc-word">${esc(word.w)}</strong>
        <div class="actions">
          <button type="button" class="btn quiet rs-mini-btn" data-act="rsspeakword:${esc(word.w)}">${ico("volume-2")}读这个词</button>
          ${word.replay ? `<button type="button" class="btn primary rs-mini-btn" data-act="rsreplay">${ico("play")}再演一遍</button>` : ""}
          <button type="button" class="btn quiet rs-mini-btn" data-act="rsclearword" aria-label="关闭词卡">收起</button>
        </div>
      </div>
      <!-- 2. 音标 + 词性 -->
      <div class="rs-wc-row2">
        <span class="rs-wc-ipa">${esc(word.ipa || "")}</span>
        <span class="rs-pos-chip tone-${meta.tone}">${esc(word.pos)} ${esc(meta.label)}</span>
        ${word.ground ? `<span class="rs-rel-chip">参照关系联动</span>` : ""}
      </div>
      <!-- 3. 这句里的意思（母语大字） -->
      <div class="rs-wc-row3">${esc(word.mean)}</div>
      <!-- 4. 词块 / 构词（有才出现） -->
      ${
        word.chunk || word.wb
          ? `<div class="rs-wc-row4">
              ${word.chunk ? `<span><b>词块：</b>${esc(word.chunk)}</span>` : ""}
              ${word.wb ? `<span><b>构词：</b>${esc(word.wb)}</span>` : ""}
            </div>`
          : ""
      }
      <!-- 5. 在句子里的成分标色条（点击任意词跳转） -->
      <div class="rs-wc-row5">
        <small>在句子里的成分（点其他词可联动跳转）：</small>
        <div class="rs-se-strip">
          ${tokens
            .map((tok) => {
              const key = cleanToken(tok).toLowerCase();
              const info = annotatedMap.get(key);
              const isSelf = key === cleanToken(word.w).toLowerCase();
              const role = info?.role || (["the", "a", "an", "his", "her", "my"].includes(key) ? "限定词" : ["in", "on", "at", "of", "to", "from"].includes(key) ? "介词" : ["and", "but", "or"].includes(key) ? "连词" : "词");
              if (info) {
                return `<button type="button" class="rs-se-tok ${isSelf ? "is-self" : ""}" data-act="rsword:${flatIdx}:${esc(info.w)}"><b>${esc(tok)}</b><em>${esc(role)}</em></button>`;
              }
              return `<span class="rs-se-tok is-plain"><b>${esc(tok)}</b><em>${esc(role)}</em></span>`;
            })
            .join("")}
        </div>
      </div>
    </article>
  `;
}

export function renderReadingStagePage(p, state = {}) {
  const lessons = allReadingLessons(p);
  const lesson = getReadingLesson(p, state.lessonId);
  const sentences = flattenSentences(lesson);
  const sentenceIdx = Math.max(0, Math.min(sentences.length - 1, Number(state.sentenceIdx) || 0));
  const styleMood = state.mood || lesson.mood || "storybook";
  const showZh = Boolean(state.showZh);
  const playMode = state.playMode || "sentence"; // continuous | sentence | paragraph
  const speed = state.speed || "normal"; // slow | normal
  const anatomyIdx = Math.max(0, Math.min((lesson.anatomy?.length || 1) - 1, Number(state.anatomyIdx) || 0));
  const anatomySplit = Math.max(0, Math.min(100, Number(state.anatomySplit ?? 0)));
  const anatomyItem = lesson.anatomy?.[anatomyIdx] || null;
  const exAnswers = state.exAnswers || {};
  const backAct = p?.stage === "garden" ? "home" : "schooltab:lessons";

  return `
    <div class="rs-page">
      <div class="actions kp-top-nav">
        <button type="button" class="btn link" data-act="${esc(backAct)}">${ico("arrow-left")}返回首页</button>
        <button type="button" class="btn link" data-act="${p?.stage === "garden" ? "studio" : "schooltab:studio"}">${ico("camera")}去拍课本问小芽</button>
      </div>

      <div class="sectionhead">
        <h1>${esc(lesson.title)}</h1>
        <p>${esc(lesson.zhTitle)} · ${esc(lesson.topic)} · ${esc(lesson.goal)}</p>
      </div>

      <!-- 选课切换栏 -->
      <div class="rs-lesson-bar" role="group" aria-label="切换阅读小剧场课文">
        ${lessons
          .map(
            (l) =>
              `<button type="button" class="btn quiet-pill ${l.id === lesson.id ? "chosen" : ""}" data-act="rsselect:${esc(l.id)}" aria-pressed="${l.id === lesson.id}">${ico("book-open")}${esc(l.zhTitle)}${l.ai ? " · AI" : ""}</button>`,
          )
          .join("")}
      </div>

      <!-- 控制栏：朗读、读法、语速、画风、译文 -->
      <section class="sheet rs-toolbar" aria-label="朗读与舞台控制">
        <div class="rs-tool-group">
          <button type="button" class="btn primary" data-act="${state.playing ? "rspause" : "rsplay"}">${ico(state.playing ? "pause" : "play")}${state.playing ? "暂停朗读" : "开始朗读"}</button>
          <button type="button" class="btn" data-act="rssent:${Math.max(0, sentenceIdx - 1)}" ${sentenceIdx <= 0 ? "disabled" : ""}>上一句</button>
          <button type="button" class="btn" data-act="rssent:${Math.min(sentences.length - 1, sentenceIdx + 1)}" ${sentenceIdx >= sentences.length - 1 ? "disabled" : ""}>下一句</button>
        </div>
        <div class="rs-tool-group">
          ${[
            ["sentence", "逐句停"],
            ["paragraph", "逐段停"],
            ["continuous", "连续读"],
          ]
            .map(
              ([m, label]) =>
                `<button type="button" class="btn quiet-pill ${playMode === m ? "chosen" : ""}" data-act="rsmode:${m}">${label}</button>`,
            )
            .join("")}
          <button type="button" class="btn quiet-pill" data-act="rsspeed">${speed === "slow" ? "慢速 0.75x" : "正常语速"}</button>
          <button type="button" class="btn quiet-pill ${showZh ? "chosen" : ""}" data-act="rstogglezh">${showZh ? "隐藏译文" : "对照译文"}</button>
        </div>
        <div class="rs-tool-group">
          ${[
            ["storybook", "绘本纸雕"],
            ["mist", "雾灰剧场"],
            ["night", "星夜灯火"],
          ]
            .map(
              ([m, label]) =>
                `<button type="button" class="btn quiet-pill ${styleMood === m ? "chosen" : ""}" data-act="rsmood:${m}">${label}</button>`,
            )
            .join("")}
        </div>
      </section>

      <!-- 核心双栏：舞台 + 原文（文字一直在场） -->
      <div class="rs-workspace">
        <section class="rs-stage-col">
          ${renderReadingSvgStage(lesson, { ...state, mood: styleMood, sentenceIdx })}
          <div class="sheet rs-card-slot">
            ${renderFiveLineWordCard(lesson, state.selectedWord)}
          </div>
        </section>

        <section class="sheet rs-text-col" aria-label="英语原文">
          <div class="an-sec-head">
            <h2>${ico("book-open")} 原文书页（点词看词卡与画面联动）</h2>
            <small>第 ${sentenceIdx + 1} / ${sentences.length} 句</small>
          </div>
          ${(lesson.paragraphs || [])
            .map((para, pIdx) => {
              let offset = 0;
              for (let i = 0; i < pIdx; i++) offset += (lesson.paragraphs[i].sentences || []).length;
              return `<div class="rs-para">
                <div class="rs-para-head"><span class="subject-tag">第 ${pIdx + 1} 段</span><small>${esc(para.mainIdea || "")}</small></div>
                <p class="rs-para-en">
                  ${(para.sentences || [])
                    .map((s, sIdx) => {
                      const fIdx = offset + sIdx;
                      const isCur = fIdx === sentenceIdx;
                      const wordSet = new Map(
                        (s.words || []).map((w) => [cleanToken(w.w).toLowerCase(), w]),
                      );
                      const htmlTokens = String(s.text || "")
                        .split(/\s+/)
                        .map((tok) => {
                          const key = cleanToken(tok).toLowerCase();
                          const info = wordSet.get(key);
                          if (!info) return `<span class="rs-plain-word">${esc(tok)}</span>`;
                          const isSelected =
                            state.selectedWord?.flatIdx === fIdx &&
                            cleanToken(state.selectedWord.word?.w).toLowerCase() === key;
                          const posTone = (POS_META[info.pos] || { tone: "noun" }).tone;
                          return `<button type="button" class="rs-word-btn tone-${posTone} ${isSelected ? "is-selected" : ""}" data-act="rsword:${fIdx}:${esc(info.w)}">${esc(tok)}</button>`;
                        })
                        .join(" ");
                      return `<span class="rs-sentence ${isCur ? "is-current" : ""}" data-sent="${fIdx}">${htmlTokens} <button type="button" class="rs-sent-play" data-act="rssentplay:${fIdx}" title="朗读本句" aria-label="朗读第 ${fIdx + 1} 句">${ico("volume-2")}</button></span>`;
                    })
                    .join(" ")}
                </p>
                ${showZh && para.zh ? `<p class="rs-para-zh">${esc(para.zh)}</p>` : ""}
              </div>`;
            })
            .join("")}
        </section>
      </div>

      <!-- 长难句拆开：原句 ↔ 拆开 滑块 -->
      ${
        anatomyItem
          ? `<section class="sheet rs-anatomy" aria-label="长难句拆开">
              <div class="an-sec-head">
                <h2>${ico("sparkles")} 长难句拆开（原句 ↔ 结构分层）</h2>
                <div class="actions">
                  ${(lesson.anatomy || [])
                    .map(
                      (_, idx) =>
                        `<button type="button" class="btn quiet-pill ${idx === anatomyIdx ? "chosen" : ""}" data-act="rsanatidx:${idx}">重点句 ${idx + 1}</button>`,
                    )
                    .join("")}
                </div>
              </div>
              <small class="rs-anat-grammar">语法重点：<b>${esc(anatomyItem.grammar)}</b></small>
              <label class="rs-anat-slider-row">
                <span>原句合并</span>
                <input type="range" id="rsAnatomySlider" min="0" max="100" value="${anatomySplit}">
                <span>完全拆开（${anatomySplit}%）</span>
              </label>
              <div class="rs-anat-stage ${anatomySplit >= 35 ? "is-split" : ""}" style="--split:${(anatomySplit / 100).toFixed(2)}">
                ${(anatomyItem.parts || [])
                  .map(
                    (part, pIdx) =>
                      `<button type="button" class="rs-anat-chunk kind-${esc(part.kind)}" data-act="rsanatchunk:${anatomyIdx}:${pIdx}">
                        <span class="rs-anat-en">${esc(part.text)}</span>
                        <span class="rs-anat-meta">
                          <span class="rs-anat-role">${esc(part.role)}</span>
                          ${part.question ? `<span class="rs-anat-q">回答：${esc(part.question)}</span>` : ""}
                          <span class="rs-anat-zh">${esc(part.zh)}</span>
                        </span>
                      </button>`,
                  )
                  .join("")}
              </div>
              <p class="rs-anat-fullzh">参考译文：${esc(anatomyItem.zh)}</p>
            </section>`
          : ""
      }

      <!-- 读后练习抽屉（不挡主流程） -->
      ${
        lesson.exercises?.length
          ? `<details class="sheet rs-exercises" ${Object.keys(exAnswers).length ? "open" : ""}>
              <summary>${ico("gamepad-2")} 读后小练习（判断正误与选词填空 · 共 ${lesson.exercises.length} 题，读完再打开）</summary>
              <div class="rs-ex-list">
                ${lesson.exercises
                  .map((ex, idx) => {
                    const ans = exAnswers[idx];
                    if (ex.type === "tf") {
                      const right = ans != null && String(ans) === String(ex.answer);
                      return `<article class="rs-ex-item">
                        <p><b>${idx + 1}. 判断对错：</b>${esc(ex.statement)}</p>
                        <div class="actions">
                          <button type="button" class="btn quiet-pill ${ans === "true" ? "chosen" : ""}" data-act="rsex:${idx}:true">True（对）</button>
                          <button type="button" class="btn quiet-pill ${ans === "false" ? "chosen" : ""}" data-act="rsex:${idx}:false">False（错）</button>
                        </div>
                        ${
                          ans != null
                            ? `<p class="rs-ex-fb ${right ? "ok" : "miss"}">${right ? "判断正确！" : "再回看一眼原文哦。"} ${!ex.answer && ex.correction ? `正确说法：${esc(ex.correction)}` : ""}</p>`
                            : ""
                        }
                      </article>`;
                    }
                    const right = ans != null && ans === ex.answer;
                    return `<article class="rs-ex-item">
                      <p><b>${idx + 1}. 选词填空：</b>${esc(ex.prompt)}</p>
                      <div class="actions">
                        ${(ex.options || [])
                          .map(
                            (opt) =>
                              `<button type="button" class="btn quiet-pill ${ans === opt ? "chosen" : ""}" data-act="rsex:${idx}:${esc(opt)}">${esc(opt)}</button>`,
                          )
                          .join("")}
                      </div>
                      ${
                        ans != null
                          ? `<p class="rs-ex-fb ${right ? "ok" : "miss"}">${right ? "选对啦！" : `正确答案是 ${esc(ex.answer)}。`}${esc(ex.explain || "")}</p>`
                          : ""
                      }
                    </article>`;
                  })
                  .join("")}
              </div>
            </details>`
          : ""
      }

      <!-- AI 一键生成自己的英语阅读小剧场 -->
      <details class="sheet rs-ai-create" ${state.aiBusy ? "open" : ""}>
        <summary>${ico("wand-sparkles")} 用 Gemini AI 把任意英语课文变成互动小剧场</summary>
        <form id="rsAiForm" class="studio-form">
          <label>粘贴一段英文课文或儿童英语故事（2~6 句效果最佳）
            <textarea name="passage" id="rsAiPassage" rows="3" maxlength="1400" required placeholder="例如：In the morning, a small bird sings on the green tree...">${esc(state.aiDraft || "")}</textarea>
          </label>
          <div class="actions">
            <button type="button" class="btn" data-act="rsaidemo">${ico("lightbulb")}填入示例英语短文</button>
            <button class="btn primary" ${state.aiBusy ? "disabled" : ""}>${ico("sparkles")}${state.aiBusy ? "小芽正在搭 3D 舞台与词卡…" : "生成互动阅读小剧场"}</button>
          </div>
        </form>
      </details>
    </div>
  `;
}
