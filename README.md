# 小小发现园（Little Discovery Garden）

> 专为 **3–12 岁儿童（幼儿园 · 小学）** 打造的好用易上手 AI 学习辅助平台，同时提供 **初中 · 高中** 大孩子进阶空间——支持**5 秒一键免建档体验**、**拍课本/传作业图识图讲题（Gemini Vision）**、**中文语音开口问**与拟人化 AI 学伴 **「小芽」启发式引导**；AI 自动拆解知识点并以**动态动画、交互概念图解（支持 PNG 导出）、儿童化 3D 交互模型与语音精讲**直观呈现；儿童端以温暖童趣的「今日冒险 / 拍课本问小芽 / 趣味闯关 / 勋章花园」驱动自学，家长空间独立承载 **五维掌握雷达、伪掌握防伪预警与详细学情驾驶舱**。

---

## 核心特性

### 1. 幼儿园到高中全学段学习空间与多孩档案
- **幼儿园 · 启蒙花园**：纸雕绘本风地图首页，提供「AI 发现工坊」「故事屋」「游戏屋」「儿歌律动」「试一试」「再玩一回」「学习分析」「贴纸花园」完整闭环，支持小班 / 中班 / 大班操作难度分层。
- **小学 · 探索手册**：覆盖数学、语文、英语、科学 4 学科，包含交互式 SVG 微课、AI 教材工坊、章节闯关、错题回顾、学情分析与复习日历。
- **初中 · 学习工作台**：覆盖数学、物理、英语 3 学科，提供代数天平、函数坐标、勾股定理、杠杆平衡、时态时间轴等互动微课与 5 类错因归因。
- **高中 · 深度研习台**：覆盖数学、物理、化学、生物 4 学科，内置正弦波周期变换、平抛运动轨迹分解、pH 标尺、有丝分裂等动态模型，以及 AI 教材拆解工坊与详细学情驾驶舱。
- **家庭边界与隐私优先**：默认本地存储（`localStorage` + `IndexedDB`），家长空间经成人 PIN 门禁保护；无广告、无公开排行榜、不强制实名。

### 2. 拍课本问小芽（Gemini Vision 识图 + 语音对话 + 四模态直观化）
- **儿童零门槛三入口**：
  - **拍课本 / 传作业图**：调用 Gemini Vision 多模态识图，先给温柔线索与启发追问（不直接代抄答案），并一键把书页变成动画、图解、3D 模型与闯关题；
  - **试试看图讲题示例**：内置《雨后彩虹的秘密》彩绘课本插图示例，离线无密钥亦可 100% 体验看图讲题全链路；
  - **打开示范宝盒 & 家长进阶导入**：保留四学段多模态示范包，并将长文本粘贴与整本 PDF 导入收纳进家长进阶面板。
- **中文麦克风语音开口问**：在拍课本提问、追问小芽与「我来当小老师 · 讲给小芽听」全链路支持浏览器中文语音听写输入与小芽朗读播报。
- **四模态自由切换**：
  - **动态演示动画**：按 `cycle / flow / compare / motion / balance / geometry` 原型呈现分步过程动画，支持自动播放、步进与同步语音讲解；
  - **交互概念图解**：自动生成中心辐射式知识图解，点击节点查看原理/条件/案例/易错详情，支持**一键导出高清 PNG 图片**；
  - **3D 交互模型**：零依赖自研 Canvas 3D 渲染引擎，支持 360° 拖动旋转、滚轮缩放、儿童友好视角切换（立体斜看/正面看/从上看/透视内部）与**拆开看看滑块**；
  - **语音精讲与小芽追问**：总结一句话本质、生活类比、核心规律与避坑锦囊，并支持小芽启发式语音/文字追问。

### 3. 儿童童趣激励闭环 vs 家长「真实掌握」学情驾驶舱分层
- **5 秒免填表开玩 & 延迟家长 PIN**：首页点击「幼儿园 / 小学 → 马上开始体验」无需先填昵称与 PIN 即可直接进入今日 3 步小冒险；首次进入「家长空间」时才按需设置 4 位家长 PIN。
- **儿童端四大核心支柱与 8 枚成长勋章**：精简为「今日冒险 / 拍课本问小芽 / 趣味闯关 / 勋章花园」，将专业术语转化为「我超有把握 / 我想试一试 / 猜一猜看」「我来当小老师 · 讲给小芽听」与「小芽成长星级」，打通幼小 8 枚纯 SVG 成长勋章与贴纸花园。
- **家长端真实掌握评估与数据分析大屏**：综合独立性、答题前自信度校准、作答耗时、迁移题表现、遗忘留存率与小老师自述，精准识别「靠猜蒙对」「依赖提示」等伪掌握现象；在家长空间提供五维能力雷达、14 天走势图、知识点真实掌握热力矩阵、Gemini 深度学情诊断与 **Markdown 分析报告导出**。

### 4. 融合 Livebook 活页探究理念与「英语阅读互动小剧场」
- **活页探究三步法（`src/live-panel.js`）**：为全部 18 节跨学段交互微课与 AI 知识点配备 **「① 先猜一猜暴露直觉（不判对错可跳过）→ ② 亲手操作观察现象 → ③ 掀开折页对照课本结论并盖下纸雕印章」** 完整闭环。
- **英语阅读互动小剧场（`src/reading-stage.js`）**：原文与 2.5D 纸雕互动舞台并排（支持绘本纸雕 / 雾灰剧场 / 星夜灯火三种画风），支持逐句停/逐段停/连续朗读、点词弹出**五行极简词卡**与「再演一遍」、**点舞台物体反查文章对应单词**、长难句「原句 ↔ 拆开」交互滑块，内置小学/初中/高中 3 篇原创示范课并支持 Gemini AI 把任意英文短文一键生成互动小剧场。
- **3D 模型点击拾取与悬停动作提示（`src/visual3d.js`）**：鼠标悬停 3D 零件显示简短动作提示，点击任意带标零件高亮脉冲并弹出零件观察卡，同步解锁活页探究步骤。
- **可复用项目级 Agent 技能（`.agents/skills/`）**：沉淀 `livebook-reading-stage`（英语阅读小剧场创作与审校）与 `livebook-inquiry-lesson`（活页探究微课设计与严谨审核）两套标准技能，供 AI 编程助手持续高质量扩展课程。

### 5. 幼儿园 9 种互动玩法 + 动态绘本 + 儿歌律动
- **9 种独立玩法模板**：送一送（一一对应）、找一找（形状特征）、排一排（生长顺序）、拼一拼（图形拼合）、接着铺（重复规律）、听声小站（本地合成音效听辨）、搭一搭（空间关系）、小小实验桌（预测与沉浮观察）、故事小剧场（角色场景表达）。
- **无障碍与低龄友好**：支持竖屏与横屏自适应，拖动操作提供点选替代，可关闭非必要动效，重听与提示不扣分。
- **Remotion 动态绘本播放器**：内置 17 本新编寓言/童话绘本，支持 SVG 角色骨骼动画、语速调节与家长自定义录音朗读。

### 3. 家长空间闭环
- **教材书架**：支持本机导入 PDF 教材（上限 50 MB / 200 页），解析目录与文本层并支持对照原页人工核对。
- **章节组卷**：按已开放章节生成短练习，支持题量与难度预览。
- **成长手册 & 错题本**：区分「独立完成 / 提示后完成 / 亲子共玩」，统计打卡与分项有效时长，沉淀线下「亲子纸条」观察记录。

---

## 技术栈

- **前端框架与构建**：Vite 7、Vanilla ES Modules + React 19（用于绘本动效播放器）
- **绘本动画引擎**：`@remotion/player`、`remotion`
- **教材解析与本地安全**：`pdfjs-dist`（纯前端 PDF 解析与原页渲染）、`@noble/hashes`（SHA-256 哈希与本地 PIN 校验）
- **图标与音频**：`lucide-static`、Web Audio API（本地合成音效）
- **自动化测试**：Node.js `node:assert` 单元测试 + `playwright-core` 桌面/移动端双视口端到端测试

---

## 快速开始

### 环境要求
- Node.js >= 20（建议 22+）
- npm >= 10

### 安装与本地运行
```bash
npm install
npm run dev
```
启动后按终端提示访问本地开发地址（默认 `http://localhost:5173`）。

### 配置 Gemini AI 引擎（Cloud Run 免密钥自动启用，本地亦可配置密钥）
默认优先使用 **Google Gemini**（同时兼容 DeepSeek、魔搭 Qwen、本地 Ollama）：
1. **推荐 · Google Cloud Run 原生 Vertex AI ADC（免 API Key，直接抵扣 GCP 额度）**：部署时注入环境变量 `GOOGLE_CLOUD_PROJECT=<你的项目ID>,GOOGLE_CLOUD_LOCATION=global,GOOGLE_GENAI_USE_ENTERPRISE=true`（项目开启 `aiplatform.googleapis.com`），所有访问者即可免配置开箱即用。
2. **本地开发 `.env` 代理**：复制 [`.env.example`](./.env.example) 为 `.env`，填入 `GEMINI_API_KEY=...`（或 `DEEPSEEK_API_KEY=...`）后重启 `npm run dev` 或 `npm start`。
3. **页面内自定义配置**：进入「家长空间 → AI 引擎」，切换模型预设并填写个人 API Key，点击「测试 Gemini / AI 连接」即可。

### 生产构建与本地运行生产服务
```bash
npm run build
npm start
```
生产服务由零依赖的 [`server.mjs`](./server.mjs) 启动，默认监听 `0.0.0.0:8080`（遵循 `PORT` 环境变量），提供静态资源托管、音频/视频 Range 分片播放、`/healthz` 健康检查与 `/api/ai/*` DeepSeek 代理。

### 部署到 Google Cloud Run

项目已内置多阶段构建 [`Dockerfile`](./Dockerfile) 与 [`.dockerignore`](./.dockerignore)，开箱即用支持以下两种方式部署到 Cloud Run：

1. **方式一：Google Cloud 控制台直连 GitHub（免装本地 CLI，推荐）**
   - 打开 [Google Cloud Run 控制台](https://console.cloud.google.com/run) → 点击 **部署容器 → 服务**；
   - 选择 **从代码库持续部署** → 关联 GitHub 仓库 `lucaswu57/happyLearning`，分支选 `main`，构建类型选 **Dockerfile**；
   - 身份验证选择 **允许未经身份验证的调用**，容器端口保持 `8080`；
   - （可选）在「变量和密钥」中添加 `DEEPSEEK_API_KEY`（也可以不设，留给家长在页面内自行填写），点击 **创建** 即可自动构建并获得公网 HTTPS 地址。

2. **方式二：使用 Cloud Build 用户指定服务账号（推荐生产与持续部署）**
   仓库已按 [Google Cloud Build 用户指定服务账号文档](https://docs.cloud.google.com/build/docs/securing-builds/configure-user-specified-service-accounts) 配置好 [`cloudbuild.yaml`](./cloudbuild.yaml)（使用 `options.logging: CLOUD_LOGGING_ONLY`）与一键权限初始化脚本 [`scripts/setup-cloudbuild-sa.sh`](./scripts/setup-cloudbuild-sa.sh)：
   ```bash
   # 在 Google Cloud Shell 中执行：创建专用构建服务账号并授予最小权限 IAM 角色
   chmod +x scripts/setup-cloudbuild-sa.sh
   PROJECT_ID=你的项目ID REGION=asia-east1 ./scripts/setup-cloudbuild-sa.sh

   # 使用该用户指定服务账号提交构建并部署到 Cloud Run
   gcloud builds submit --config=cloudbuild.yaml \
     --service-account="projects/$PROJECT_ID/serviceAccounts/happy-learning-builder@$PROJECT_ID.iam.gserviceaccount.com"
   ```
   > 如在 Cloud Build 控制台配置 GitHub 触发器，构建配置选 **Cloud Build 配置文件（`cloudbuild.yaml`）**，并在触发器界面直接绑定刚创建的 `happy-learning-builder` 服务账号即可。

3. **方式三：快速源码部署（单命令）**
   ```bash
   gcloud run deploy little-discovery-garden \
     --source . \
     --region asia-east1 \
     --allow-unauthenticated \
     --set-env-vars DEEPSEEK_API_KEY=你的DeepSeek密钥
   ```
   > 若希望不配置全局密钥、由家长在前端页面自行填写，去掉 `--set-env-vars ...` 这一行即可。

---

## 自动化测试

本项目内置单元测试与 Playwright 端到端测试，确保核心逻辑、数据完整性与桌面（1280px）/ 移动（390px）双视口体验可复现验证：

```bash
# 运行全部无浏览器单元测试（加密校验、舞蹈动作时间轴、14 节微课数据完整性）
npm test

# 运行全部 5 套 Playwright 浏览器端到端测试（自动启动预览服务并在结束后关闭）
# Windows 若未安装 Playwright 内置 Chromium，可指定系统浏览器通道：
# PowerShell: $env:PW_CHANNEL="msedge"; npm run test:e2e
# Bash/macOS: PW_CHANNEL=chrome npm run test:e2e
npm run test:e2e

# 运行全部单元测试 + 端到端测试
npm run test:all
```

---

## 目录结构

```text
happyLearning/
├── index.html                  # 应用入口
├── package.json                # 依赖与构建/测试脚本
├── specs/kindergarten/         # 产品功能概要、详细需求与视觉设计规范
├── public/
│   ├── music/                  # 儿歌音频、动画与封面素材
│   └── narration/              # 绘本故事旁白音频
├── src/
│   ├── main.js                 # 应用主状态管理、路由与交互渲染
│   ├── ai.js / server-ai.mjs   # Gemini Vision 识图、教材多模态拆解与云端/本地统一代理
│   ├── buddy.js / voice-input.js # AI 学伴「小芽」引导、每日 3 步小冒险、8 枚成长勋章与中文语音输入
│   ├── live-panel.js           # 活页探究三步法引擎（直觉预测 → 动手观察 → 折页掀开盖章）
│   ├── reading-stage.js        # 英语阅读互动小剧场（双向联动舞台、五行词卡、长难句拆开滑块）
│   ├── studio.js / multimodal* # 拍课本问小芽工坊、动态过程动画与可导出概念图解
│   ├── visual3d.js             # 零依赖自研 Canvas 3D 交互渲染与拆解引擎
│   ├── mastery.js / analytics.js # 真实掌握防伪评估引擎与家长端五维学情分析大屏
│   ├── model.js                # 学段、9 种玩法定义、教材模板匹配、积分与错题模型
│   ├── play.js / workshop.js   # 幼儿园互动游戏面板与本地合成铃声
│   ├── picture-player.jsx      # Remotion 动态绘本播放器
│   ├── picturebooks.js         # 内置新编绘本故事内容
│   ├── nursery.js / dance/     # 儿歌律动跟跳与角色动作渲染
│   ├── lessons.js / school.js  # 小学/初中 14 节 SVG 交互微课、闯关与错因归因
│   ├── parent.js / journal.js  # 家长书架、组卷、成长周报、种子账本与亲子纸条
│   ├── pdf.js                  # PDF 教材解析与 IndexedDB 原页存储
│   └── narrator.js / voice-*   # 旁白播放与家人录音管理
├── tests/                      # 单元测试、Playwright E2E 测试与统一测试运行器
└── tools/                      # 音频与律动动画生成辅助脚本
```

---

## AI 演进路线图（Roadmap）

- [x] **V1 · 基础底座**：三学段交互框架、9 种幼儿玩法、Remotion 动态绘本、14 节中小学可视化微课、本地 PDF 导入与自动化测试套件。
- [x] **V2 · DeepSeek AI 教材与成长诊断引擎**：
  - 支持 DeepSeek（及魔搭 Qwen / 本地 Ollama 等 OpenAI 兼容接口），提供 `.env` 本地代理与家长端设置双模式；
  - 幼儿园任意教材页 / 粘贴段落一键生成动态「AI 找一找 / AI 排一排」互动关卡、图文练习题、语音指令与线下亲子建议；
  - 小学 / 初中任意教材页一键生成交互式分步 SVG 微课与带 5 类错因归因的随堂/迁移习题；
  - 家长成长手册支持一键生成基于本周行为事实的 DeepSeek 个性化成长诊断与陪伴计划。
- [x] **V3 · 全学段多模态 AI 自学助手与真实掌握度分析**：
  - 扩展至 **幼儿园 / 小学 / 初中 / 高中** 四学段，新增高中数学/物理/化学/生物交互微课；
  - 新增零依赖 Canvas 3D 交互模型引擎、动态过程动画、可点击与可导出 PNG 的概念图解、语音精讲与启发式 AI 助教；
- [x] **V4 · 儿童友好型 AI 学习辅助平台全面升级**：
  - 首页「幼儿园 / 小学」5 秒一键免填表开玩（延迟家长 PIN 至首次进入家长空间），初中/高中收纳为「大孩子进阶模式」；
  - 上线 Gemini Vision「拍课本 / 传作业图识图讲题」、离线彩绘课本看图示例、中文麦克风语音开口问与拟人化 AI 学伴「小芽」启发式引导；
  - 儿童端重构为「今日冒险（含每日 3 步小冒险）/ 拍课本问小芽 / 趣味闯关 / 勋章花园（8 枚纯 SVG 成长勋章）」四大支柱，全面童趣化儿童界面话术并与家长端专业学情驾驶舱分层。
- [x] **V5 · 融合 Livebook 活页探究与英语阅读互动小剧场**：
  - 吸收开源项目 `derekfuture/livebook` 教学范式（MIT 原创实现），为全部 18 节微课与 AI 知识点上线「先猜直觉 → 亲手观察 → 掀开折页盖章」活页探究面板；
  - 上线「英语阅读互动小剧场」（绘本/雾灰/星夜三画风舞台、点词五行词卡、再演一遍、点画面反查单词、长难句拆开滑块与 Gemini AI 自定义生成）；
  - 升级 Canvas 3D 模型支持零件悬停短提示与点击拾取反查，并沉淀 `.agents/skills/livebook-reading-stage` 与 `.agents/skills/livebook-inquiry-lesson` 两套工作区 Agent 技能。

---

## 版权与开源许可

- 项目代码采用 [MIT License](./LICENSE) 开源。
- 内置寓言/童话绘本均为温和原创改编；内置英文童谣清唱录音采用 CC0 1.0 公共领域授权（来源与校验见 [`public/music/twinkle-dcoetzee.txt`](./public/music/twinkle-dcoetzee.txt)），中文原站试听仅提供官方外链跳转。
- 内置故事旁白由开源语音模型合成，附带原始许可声明 [`public/narration/MODEL-LICENSE.txt`](./public/narration/MODEL-LICENSE.txt)。
- 家长导入的 PDF 教材仅保存在用户本机/家庭私有空间中，不对外分发。
