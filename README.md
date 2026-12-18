# 小小发现园（Little Discovery Garden）

> 覆盖 **幼儿园 → 小学 → 初中 → 高中** 全学段的多模态 AI 自学助手——导入任意教材，AI 自动拆解知识点并以**动态动画、交互概念图解（支持 PNG 导出）、3D 交互模型与语音精讲**直观呈现；按知识点自动生成多维检验题，通过**自信度校准、耗时防猜、迁移断层检测与费曼自述检验**区分「表面做对」与「真实掌握」，提供五维雷达与热力矩阵等详细数据分析。

---

## 核心特性

### 1. 幼儿园到高中全学段学习空间与多孩档案
- **幼儿园 · 启蒙花园**：纸雕绘本风地图首页，提供「AI 发现工坊」「故事屋」「游戏屋」「儿歌律动」「试一试」「再玩一回」「学习分析」「贴纸花园」完整闭环，支持小班 / 中班 / 大班操作难度分层。
- **小学 · 探索手册**：覆盖数学、语文、英语、科学 4 学科，包含交互式 SVG 微课、AI 教材工坊、章节闯关、错题回顾、学情分析与复习日历。
- **初中 · 学习工作台**：覆盖数学、物理、英语 3 学科，提供代数天平、函数坐标、勾股定理、杠杆平衡、时态时间轴等互动微课与 5 类错因归因。
- **高中 · 深度研习台**：覆盖数学、物理、化学、生物 4 学科，内置正弦波周期变换、平抛运动轨迹分解、pH 标尺、有丝分裂等动态模型，以及 AI 教材拆解工坊与详细学情驾驶舱。
- **家庭边界与隐私优先**：默认本地存储（`localStorage` + `IndexedDB`），家长空间经成人 PIN 门禁保护；无广告、无公开排行榜、不强制实名。

### 2. AI 教材拆解与多模态直观化表达（动画 + 图解 + 3D + 语音助教）
- **多方式教材导入**：支持上传 PDF（含原页缩略图渲染）、上传 TXT/MD、直接粘贴章节文本，以及**四学段内置多模态示范包**（离线无密钥亦可 100% 体验全流程）。
- **四模态自由切换**：
  - **动态演示动画**：按 `cycle / flow / compare / motion / balance / geometry` 原型呈现分步过程动画，支持自动播放、步进与同步语音讲解；
  - **交互概念图解**：自动生成中心辐射式知识图解，点击节点查看原理/条件/案例/易错详情，支持**一键导出高清 PNG 图片**；
  - **3D 交互模型**：零依赖自研 Canvas 3D 渲染引擎，支持 360° 拖动旋转、滚轮缩放、等轴测/正视/俯视视角切换、线框透视、3D 标注开关与**结构拆解滑块**；
  - **语音精讲与 AI 追问**：总结一句话本质、生活类比、核心公式与易错避坑，并支持启发式 AI 助教实时追问。

### 3. 按知识点 AI 专项出题与「真实掌握」防伪评估
- **多维度专项命题**：围绕任意知识点自动生成覆盖「概念理解」「应用迁移」「易错辨析」「综合推理」的变式检验题（均衡 / 变式迁移 / 易错防坑 / 防伪复测）。
- **真实掌握评估引擎**：综合独立性、答题前自信度自评（非常确定 / 有点犹豫 / 靠猜的）、作答耗时、迁移题表现、艾宾浩斯遗忘留存率与**费曼自述检验**，精准识别「靠猜蒙对」「依赖提示」「原题会换题错」等伪掌握现象，输出 6 级掌握判定。
- **详细学情数据分析大屏**：提供真实掌握均分 vs 表面正确率对比 KPI、五维能力 SVG 雷达图、近 14 天练习量与正确率走势图、学科分布、五类错因条形图、知识点真实掌握热力矩阵、DeepSeek 深度学情诊断与 **Markdown 分析报告导出**。

### 2. 幼儿园 9 种互动玩法 + 动态绘本 + 儿歌律动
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
  - 上线「AI 教材工坊」（PDF 缩略图与文本拆解 + 四学段离线示范包）、按知识点多维专项出题、费曼自述检验、伪掌握识别引擎与五维雷达/14 天趋势/热力矩阵学情分析大屏。

---

## 版权与开源许可

- 项目代码采用 [MIT License](./LICENSE) 开源。
- 内置寓言/童话绘本均为温和原创改编；内置英文童谣清唱录音采用 CC0 1.0 公共领域授权（来源与校验见 [`public/music/twinkle-dcoetzee.txt`](./public/music/twinkle-dcoetzee.txt)），中文原站试听仅提供官方外链跳转。
- 内置故事旁白由开源语音模型合成，附带原始许可声明 [`public/narration/MODEL-LICENSE.txt`](./public/narration/MODEL-LICENSE.txt)。
- 家长导入的 PDF 教材仅保存在用户本机/家庭私有空间中，不对外分发。
