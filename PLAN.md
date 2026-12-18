# PLAN.md — 中国证券报（新华社直属）文字记者复试备考与实战工作台

> **Workflow**: `plan-codex-review`（Antigravity 架构规划 & 验收；Codex 负责前端工程实现与测试）  
> **Selected Design Option (Mode A Confirmed)**: **方案 A —「中证编辑部 · 数字报刊工作台」（Editorial Newsroom Desk）**  
> **Default Countdown Target (Confirmed)**: `2026-12-27`（锚定 2027 届新华社官方公告线下复试初定日期，支持用户在页面顶部及看板随时自定义修改复试日期与倒计时）  
> **Read-Only Directories (STRICT ZERO-DIFF)**: `data/`、`docs/`、`PLAN.md`（Codex 严禁修改其中任何文件；所有业务内容必须 100% 直接静态导入 `data/*.json`，严禁在代码中硬编码或杜撰假题/假数据！）

---

## 1. 目标与核心定位

构建一个高度针对 **中国证券报有限责任公司（新华社直属）——文字记者** 复试的纯前端静态可部署互动学习与实战训练网站：
- **零后端依赖**：Vite + React + TypeScript + Tailwind CSS，静态构建产物可直接部署或 `npm.cmd run dev` / `npm.cmd run preview` 本地一键启动。
- **全本地持久化**：所有学习进度、倒计时目标日期、14天冲刺勾选、题库掌握状态/收藏/生疏题本/个人批注、Anki SM-2 闪卡调度状态、Writing Lab 草稿与历史提交/自检打分、模拟面试录音元信息与 4 维打分复盘记录、深浅主题偏好全部持久化到 `localStorage`，并支持一键 **JSON 完整备份导出与导入恢复**（含严格 schema 校验与错误提示）。
- **数据真实性铁律**：100% 绑定 `data/` 下已核验的 6 个结构化 JSON 数据文件（共 36 道真题与实战题、52 张 SM-2 闪卡、6 套分屏写作实战任务、6 大写作/面试方法论模板、3 套 5 题模拟面试套卷、14 天冲刺计划与 2023–2027 考情对比矩阵）。所有题目卡片和解析页必须完整渲染 `year`、`sourceUnit`、`sourceLayer`、`sourceType`、`confidence` 以及可点击跳转的 `sourceUrl` 外链（`target="_blank" rel="noopener noreferrer"`）。

---

## 2. 技术栈与环境约束（Windows PowerShell 注意事项）

- **Runtime**: Node.js v24.18.0（本地环境已就绪）。
- **Windows 命令注意**: 本机 PowerShell 执行策略禁止 `.ps1`，因此安装依赖、跑构建与单测时务必使用 `npm.cmd` 和 `npx.cmd`（例如 `npm.cmd install`、`npm.cmd run typecheck`、`npm.cmd test`、`npm.cmd run build`）。
- **核心依赖（推荐稳定版本组合）**:
  - `react` (`^18.3.1`), `react-dom` (`^18.3.1`)
  - `lucide-react` (`^0.460.0`)
  - DevDependencies: `vite` (`^6.0.0`), `@vitejs/plugin-react` (`^4.3.4`), `typescript` (`^5.6.3`), `@types/react` (`^18.3.12`), `@types/react-dom` (`^18.3.1`), `tailwindcss` (`^3.4.15`), `postcss` (`^8.4.49`), `autoprefixer` (`^10.4.20`), `vitest` (`^2.1.8`)
- **TypeScript 配置**:
  - `strict: true`, `resolveJsonModule: true`, `esModuleInterop: true`, `noEmit: true`
  - 配置路径别名 `@data/*` 指向 `./data/*`，`@/*` 指向 `./src/*`（`tsconfig.json` 与 `vite.config.ts` 同步配置），确保 Vite 打包与 Vitest 单测均可直接 `import ... from '@data/questions.json'`。
- **package.json 脚本（必须全部具备且可执行）**:
  - `"dev": "vite"`
  - `"build": "tsc --noEmit && vite build"`
  - `"preview": "vite preview"`
  - `"typecheck": "tsc --noEmit"`
  - `"test": "vitest run"`

---

## 3. 视觉系统与方案 A「中证编辑部 · 数字报刊工作台」设计规范

致敬 **FT 金融时报 / 财新深度版 / 现代权威财经报刊编辑部** 的阅读质感，严格杜绝千篇一律的廉价渐变紫/AI 模板风：

### 3.1 色彩 Tokens（CSS Variables + Tailwind `darkMode: 'class'`）
- **浅色护眼报刊模式（默认）**:
  - 页面纸底 `--bg-canvas`: `#FAF7F2`（温润宣纸米白，长时间阅读长篇范例不刺眼）
  - 卡片表面 `--bg-surface`: `#FFFFFF`
  - 次级卡片/侧栏 `--bg-subtle`: `#F2EDE4`
  - 铅字主墨 `--text-primary`: `#181A1F`（高对比度 WCAG AAA）
  - 次级铅墨 `--text-secondary`: `#4B5563`
  - 细线边框 `--border-hairline`: `#E2DBD0`
  - 主强调（中证/国社朱砂红）`--accent-crimson`: `#B91C1C`（Hover `#991B1B`，浅红徽章底 `#FEF2F2`）
  - 副强调（金融深靛蓝）`--accent-indigo`: `#1E3A5F`（浅靛徽章底 `#EFF6FF`）
  - 金牛点缀（暖琥珀金）`--accent-gold`: `#B45309`（浅金底 `#FFFBEB`）
  - 语义状态色：熟练 `#15803D` / 模糊 `#B45309` / 生疏或高危 `#B91C1C`
- **深色夜班编审模式**:
  - 页面底 `--bg-canvas`: `#0E1318`
  - 卡片表面 `--bg-surface`: `#161D25`
  - 次级卡片/侧栏 `--bg-subtle`: `#1C2530`
  - 象牙主字 `--text-primary`: `#ECE8DF`
  - 次级字 `--text-secondary`: `#9CA3AF`
  - 细线边框 `--border-hairline`: `#2A3441`
  - 主强调（提亮朱砂红）`--accent-crimson`: `#EF4444`（确保暗底对比度 ≥ 4.5:1）
  - 副强调（提亮靛蓝）`--accent-indigo`: `#60A5FA`
  - 金牛点缀 `#F59E0B`

### 3.2 排版与报刊细节
- **报头与一级/二级大标题**：中文典雅衬线栈 `'Noto Serif SC', 'Source Han Serif SC', 'Songti SC', 'STSong', Georgia, serif`，展现权威证券报编辑部的庄重感与精读体验。
- **正文、UI 控件与表单**：清爽无衬线栈 `'Inter', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif`，长文行高 `leading-relaxed`（`1.75`）。
- **数字、倒计时、字数与财报比率**：强制开启 `font-variant-numeric: tabular-nums`（等宽数字不跳动）。
- **细节纹理**：报刊式双横线眉饰（`border-t-2 border-b`）、来源层级徽章（`L1 中国证券报` 朱砂红 / `L2 同源财经` 靛蓝 / `L3 新华社与热点` 暖金）、来源类型胶囊（`官方信息` / `考生回忆` / `实战模拟`）。

### 3.3 页面骨架与响应式布局
- **整体骨架**：左侧可折叠「编辑部导览栏」（桌面宽 248px，折叠后 68px，移动端变为顶部抽屉导航）+ 顶部固定「全局编辑部工具条」+ 主工作区。
- **顶部工具条常驻要素**：
  1. 当前模块报刊面包屑/标题；
  2. **自定义复试倒计时胶囊**：醒目显示 `距 2026-12-27 复试还有 X 天`（或用户自定义日期，点击直接弹出日期选择器修改，并可一键重置为 `2026-12-27`）；
  3. **`Ctrl+K` 全站瞬时检索按钮**（点击或按 `Ctrl+K` / `Cmd+K` 打开全站搜索弹窗）；
  4. **护眼浅/深色主题切换按钮**；
  5. **数据管理按钮**（导出 JSON 备份 / 导入 JSON 恢复 / 重置进度二次确认）。
- **专注全屏模式**：在「笔试实战工作台」和「模拟面试舱」提供一键切换「考场沉浸模式」，隐藏侧边栏，最大化释放写作分屏或面试录制视野。

---

## 4. 严格数据契约（与 `data/*.json` 一一对应）

在 `src/types/study.ts` 中定义与 `data/*.json` 完全匹配的 TypeScript 类型（严禁使用 `any`）：

1. **`ExamOverview`** (`@data/exam-overview.json`):
   - `targetUnit`, `targetRole`, `updatedAt`, `defaultExamDate`, `defaultSprintDays`, `headlineInsight`
   - `timelineHistory[]`: `{ cycle, stages, ratios, weights, sourceType, sourceUrl, confidence }`
   - `examStructure[]`: `{ module, durationHint, focus, evidenceNote, sourceType, sourceUrl }`
   - `mediaComparison[]`: `{ unit, affiliation, corePositioning, flagshipProducts, examTraits, sourceUrl }`
   - `sprintPlan14Days[]`: `{ day, phase, title, tasks: string[], targetMinutes }`
2. **`QuestionItem`** (`@data/questions.json`):
   - `id`, `mode: 'written' | 'interview'`, `year`, `sourceUnit`, `sourceLayer: 'L1' | 'L2' | 'L3'`, `category`, `difficulty: '基础' | '进阶' | '高压'`, `sourceType: '官方信息' | '考生回忆' | '实战模拟'`, `sourceUrl`, `sourceNote`, `confidence: '高' | '中'`, `tags: string[]`, `timeLimitMin`, `title`, `prompt`
   - `analysis`: `{ keyPoints: string[], framework: string[], sampleAnswer: string, pitfalls: string[] }`
3. **`FlashcardItem`** (`@data/flashcards.json`):
   - `id`, `deckId: 'csj-profile' | 'xinhua-politics' | 'finance-terms' | 'policy-hotspots'`, `deckName`, `layer: 'L1' | 'L2' | 'L3'`, `front`, `back`, `memoryTip`, `sourceType`, `sourceUrl`
4. **`WritingTask`** (`@data/writing-tasks.json`):
   - `id`, `title`, `taskType`, `sourceLayer`, `sourceUnit`, `sourceType`, `year`, `confidence`, `sourceUrl`, `sourceNote`, `timeLimitMinutes`, `wordCountRange: { min: number, max: number }`, `prompt`
   - `materials: Array<{ label: string; content: string }>`
   - `modelHeadline`, `modelLead`, `modelArticle`
   - `rubricChecklist: Array<{ dimension: string; criterion: string }>`
5. **`TemplateItem`** (`@data/templates.json`):
   - `id`, `category`, `title`, `applicableTo`, `summary`, `structure: Array<{ step: string; formula: string; example?: string }>`, `pitfalls: string[]`, `sourceNote`, `sourceUrl`
6. **`MockInterviewConfig`** (`@data/mock-sets.json`):
   - `rubricDimensions: Array<{ id: 'politicalStanding' | 'financeExpertise' | 'logicExpression' | 'roleFit'; label: string; description: string; anchors: Record<'1'|'2'|'3'|'4'|'5', string> }>`
   - `sets: Array<{ id: string; title: string; subtitle: string; estimatedMinutes: number; difficulty: string; questionItems: Array<{ questionId: string; prepSeconds: number; answerSeconds: number }> }>`

---

## 5. 六大核心互动学习模块与功能细则

侧边栏清晰划分为 7 个导航项（6 大互动核心模块 + 1 个「考情全景与高分模板库」精读页，确保阶段 1 的 6 大知识库 100% 在界面上有专属且高质感承载）：

### 模块 1：备考冲刺看板（`DashboardView`）
- **自定义复试倒计时大卡**：默认锚定 `2026-12-27`，支持日期选择器实时修改（同步更新距离天数、若已过期则提示“已过设定日期，可调整目标日期”），展示 2027 届新华社官方核心提示条（复试占笔试 70%、直属企业一轮面试占总分 50%、1:2 实践考察）。
- **4 维学习进度总览卡**：
  1. 题库掌握度（已熟练 / 总题数 36 + 生疏题数量一键直达）；
  2. 今日待复习 SM-2 闪卡数（到期卡片数 + 已掌握卡片占比，点击直达闪卡复习）；
  3. Writing Lab 实战完成数（已完成 / 6 套）；
  4. 模拟面试已完成场次与最近 4 维平均分。
- **14 天冲刺计划互动清单**：读取 `exam-overview.json` 的 `sprintPlan14Days`，按 4 个阶段分组（夯实根基 / 笔试实战 / 面试精雕 / 全真模考），支持按天展开并勾选每条子任务，自动计算今日与总冲刺完成率，支持一键跳转到关联训练模块。
- **今日速览建议区**：自动推荐「今日最急需复习的 3 张到期闪卡」和「未掌握/生疏的 3 道 L1 高频题」。

### 模块 2：考情全景与高分模板库（`BriefingAndTemplatesView`）
- 两个清爽子标签页：
  1. **考情全景与媒体对比**：渲染 `exam-overview.json` 的 2023–2027 历届招考流程时间线表（带官方外链）、4 大复试考查模块权重卡片、以及「中证报 vs 新华社总社 vs 上证报 vs 经参报 vs 中经社 vs 市场化财经媒体」6 维对比矩阵。
  2. **高分答题模板与终审 Checklist**：渲染 `templates.json` 全部 6 套模板（倒金字塔消息、中证评论员五段论、深度选题六要素、3 分钟面试框架+压力面四步法、无领导小组讨论 4 角色话术卡、发稿前 10 项零差错 Checklist），支持一键复制模板骨架与折叠/展开范例。

### 模块 3：近 3–5 年真题与实战刷题库（`QuestionBankView`）
- **多维组合筛选条**：
  - 题型模式：全部 / 笔试实操（14） / 面试高频（22）
  - 来源层级：全部 / L1 中国证券报（14） / L2 同源财经（10） / L3 新华社通用与热点（12）
  - 来源类型：全部 / 考生回忆 / 实战模拟
  - 细分类别（动态从数据提取全部 category）
  - 掌握状态：全部 / 未学 / 生疏 / 熟练 / 仅看收藏 / 仅看有批注
  - 实时关键词搜索输入框
- **题单 + 精读解析双栏（桌面左右分栏，移动端列表进详情）**：
  - 题目抬头完整展示：`sourceLayer` 徽章、`sourceUnit`、`year`、`sourceType`、`confidence`、`difficulty`、`timeLimitMin` 与可点击收藏星标。
  - **默认折叠参考解析**（避免扫一眼剧透，强化主动提取记忆！），提供「展开深度解析」按钮及快捷键提示。
  - 展开后按报刊结构清晰呈现 5 段：
    1. **审题抓手**（`keyPoints`）
    2. **答题框架**（`framework`）
    3. **高分参考范例**（`sampleAnswer`，支持一键复制与切换字号）
    4. **踩坑提醒**（`pitfalls`，朱砂红警示框）
    5. **真实出处与溯源**（`sourceNote` + 可点击 `sourceUrl` 外链）
  - **互动状态与个人批注**：底部常驻「标为生疏（加入生疏题本）」「标为已熟练」「收藏」三态按钮，以及自动实时保存的「个人采编批注/答题草稿」文本框。

### 模块 4：Anki 式间隔重复闪卡（`FlashcardsView` — 纯正 SM-2 算法）
- **独立纯函数算法模块 `src/utils/sm2.ts`**（必须配备完整单元测试！）：
  - 实现标准 SuperMemo-2 算法变体，映射前端三档自评按钮：
    - `forgot`（忘记，quality = 1）：重置 `repetitions = 0`，`intervalDays = 1`（或本次队列末尾重练），`easeFactor = max(1.3, EF - 0.2)`；
    - `fuzzy`（模糊，quality = 3）：若 `repetitions === 0` 则 `intervalDays = 1`，`repetitions === 1` 则 `intervalDays = 3`，否则 `intervalDays = max(1, Math.round(intervalDays * easeFactor * 0.85))`，`repetitions += 1`，`easeFactor = max(1.3, EF - 0.14)`；
    - `mastered`（熟练，quality = 5）：若 `repetitions === 0` 则 `intervalDays = 1`，`repetitions === 1` 则 `intervalDays = 6`，否则 `intervalDays = Math.round(intervalDays * easeFactor)`，`repetitions += 1`，`easeFactor = EF + 0.1`。
  - 计算 `nextReviewAt`（ISO 日期时间戳），严格判断 `isDue(state, now)`（未复习过的新卡或 `nextReviewAt <= now` 均为待复习）。
- **卡组筛选与学习队列**：
  - 支持「全部到期卡片」或按 4 大卡组筛选（中证报社情 12 / 新华社社史与马新观 12 / 财经硬核防踩坑 16 / 2024–2026 政策金句 12），显示每个卡组的「待复习 / 新卡 / 已掌握」统计。
  - 支持「仅复习到期」与「自由浏览全卡组」两种模式。
- **翻卡交互与键盘快捷键**：
  - 点击卡片或按 `Space` 翻转，背面完整展示要点、速记口诀（`memoryTip`）与真实出处链接；
  - 翻转后显示 3 个自评按钮并**动态预览下次复习间隔**（例如：`忘记 · 1天后 / 立即重练`、`模糊 · 3天后`、`熟练 · 6天后`），支持键盘 `1 / 2 / 3` 快速自评；
  - 复习全部到期卡后展示清晰完成页，可一键切换到下一卡组或自由巩固。

### 模块 5：文字记者笔试实战工作台（`WritingLabView`）
- **任务选择器**：展示 `writing-tasks.json` 全部 6 套实战题（标注题型、限时、目标字数、已完成状态与历史提交次数），支持一键进入「专注分屏全屏模式」。
- **左右分屏实战界面**（桌面 50/50 独立滚动，移动端上下切换 Tab）：
  - **左侧「原始素材与要求区」**：展示任务要求、目标字数区间、来源溯源，以及带标签的原始政策/财报/公告素材文本（支持放大字号与划词/高亮阅读体验）。
  - **右侧「限时采编编辑器」**：
    - 顶部集成 **可启动/暂停/重置的倒计时器**（到达 5 分钟内变暖金提醒，超时变朱砂红提示但不强制清空文本）；
    - **实时字数统计器**（精确统计中文有效字数/总字符数，动态对比 `wordCountRange.min ~ max` 并显示达标绿灯或超/欠字提示）；
    - 三个独立输入框：**主/副标题框（`headline`）**、**核心导语框（`lead`）**、**新闻稿/策论正文框（`body`）**，草稿每秒自动保存到 `localStorage` 防丢失；
    - 点击 **「提交答卷 & 展开编辑部审稿对照」** 后：
      1. 并排或分标签展开 **标准参考范例**（`modelHeadline`、`modelLead`、`modelArticle`）与自己的作答对照；
      2. 展开 **5 维采编自检清单**（新闻价值、数据准确性、标题吸睛度、合规与导向、语言简练度），每项可勾选通过/待改并给 1–5 分自评，自动汇总本次得分；
      3. 保存到 **历史提交记录列表**，随时可回看历次作答并一键“再写一版”迭代。

### 模块 6：沉浸式模拟面试舱（`MockInterviewView`）
- **两种演练模式**：
  1. **中证报 5 题全真模拟套卷**（读取 `mock-sets.json` 的 3 套精选套卷，每题自动关联 `questions.json` 完整题干与解析）；
  2. **自定义随机抽题**（可按 L1/L2/L3 与分类随机抽取 1 / 3 / 5 道面试题立刻开考）。
- **分阶段沉浸计时器**：
  - `准备阶段（Prep Timer）` → 倒计时结束或手动点击「开始作答」进入 `作答阶段（Answer Timer）`；
  - 支持「跳过准备」「暂停/继续」「下一题」。
- **浏览器本地 `MediaRecorder` 语音录音与回放**：
  - 使用标准 Web API `navigator.mediaDevices.getUserMedia({ audio: true })` + `MediaRecorder` 实现本地录制；
  - **严谨降级处理（Edge Case 必做）**：若浏览器不支持 `MediaRecorder`、无麦克风设备或用户拒绝麦克风权限，绝不崩溃，友好提示“未检测到麦克风权限，已切换为纯计时文字复盘模式”，用户依然可正常完成计时作答与 4 维打分复盘；
  - 录完当前题后立即生成本地音频 Blob URL 供当场 **回放自听**（卸载组件或重新录制时正确调用 `URL.revokeObjectURL` 防止内存泄漏；并提示由于浏览器 `localStorage` 容量限制，历史记录持久化保存文字复盘笔记、时长与 4 维打分，当前会话音频支持一键下载 `.webm` 音频文件留档）。
- **每题及整场复盘打分**：
  - 答题结束一键展开参考思路（审题抓手/答题框架/参考范例/踩坑提醒）；
  - 使用 `mock-sets.json` 中的 **4 维打分表（政治站位、财经专业度、逻辑表达、中证报岗位匹配度，1–5 分带每档锚点说明）** 为本场模拟打分 + 填写自评复盘笔记，保存到历史记录并展示趋势/历史列表。

### 模块 7：全站 `Ctrl+K` 瞬时检索 + 本地备份恢复弹窗
- **`CommandPaletteModal` (`Ctrl+K` / `Cmd+K`)**：
  - 跨 4 类知识资产联合瞬时检索：**题库（36）+ 闪卡（52）+ 写作实战（6）+ 模板与清单（6）**；
  - 支持按中文关键词、标签、出处单位、题型实时匹配，高亮匹配文本；
  - 支持键盘 `↑ / ↓` 选择、`Enter` 一键跳转到目标模块并自动选中/定位到该条目、`Esc` 关闭。
- **`BackupModal`（本地持久化导入导出）**：
  - 展示当前 `localStorage` 占用概况（复习卡数、批注数、写作提交数、面试复盘数）；
  - 一键导出带版本号与时间戳的 `.json` 备份文件（`csj-prep-backup-YYYYMMDD.json`）；
  - 选择 `.json` 文件导入恢复，经过严格的纯函数 schema 校验（无效 JSON 或缺少版本字段时清晰报错、绝不破坏现有数据）；
  - 提供高危「清空全部进度」二次确认按钮。

---

## 6. 目录与文件修改清单（File-by-File Checklist）

Codex 需在仓库根目录创建以下完整工程结构（严禁触碰 `data/` 与 `docs/`）：

```text
├── package.json
├── index.html
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── README.md                         # 一键本地启动、构建与部署说明
└── src/
    ├── main.tsx
    ├── App.tsx                       # 顶层布局、模块路由状态、Ctrl+K & 备份弹窗、主题应用
    ├── index.css                     # 报刊视觉 CSS Variables、浅/深色主题、字体与表格数字样式
    ├── types/
    │   └── study.ts                  # 所有数据契约与持久化状态类型（零 any）
    ├── data/
    │   └── corpus.ts                 # 静态导入并强类型导出 @data/*.json 六大真实资料库
    ├── utils/
    │   ├── sm2.ts                    # 纯函数 Anki SM-2 算法 + 到期判断 + 间隔预览
    │   ├── search.ts                 # 纯函数跨题库/闪卡/写作/模板联合检索与打分排序
    │   ├── filters.ts                # 纯函数题库多维筛选与统计聚合
    │   ├── storage.ts                # localStorage 读写、迁移、JSON 备份序列化与导入校验
    │   ├── countdown.ts              # 复试日期倒计时与有效中文字数统计工具
    │   └── __tests__/
    │       ├── sm2.test.ts           # SM-2 三档评分、EF 下限、跨日到期边界单测
    │       ├── search.test.ts        # 跨模块检索、大小写/标签/空查询边界单测
    │       ├── filters.test.ts       # L1/L2/L3 + 掌握状态 + 批注组合筛选单测
    │       ├── storage.test.ts       # 持久化读写、损坏 JSON 容错、导入校验单测
    │       └── corpus.test.ts        # 核验 100% 真实数据完整性与 mockSets 引用一致性
    ├── hooks/
    │   ├── useStudyStore.ts          # 统一本地持久化状态管理（支持乐观更新与导入替换）
    │   └── useAudioRecorder.ts       # MediaRecorder 封装 + 权限/降级容错 + Blob 内存清理
    └── components/
        ├── layout/
        │   ├── Sidebar.tsx           # 编辑部侧栏导航 + 折叠支持
        │   └── TopBar.tsx            # 倒计时胶囊(可编辑日期)、Ctrl+K、主题切换、备份入口
        ├── common/
        │   ├── ProvenanceBadge.tsx   # 统一渲染 L1/L2/L3 + 来源类型 + 置信度 + 外链
        │   ├── CommandPaletteModal.tsx
        │   └── BackupModal.tsx
        └── views/
            ├── DashboardView.tsx
            ├── BriefingAndTemplatesView.tsx
            ├── QuestionBankView.tsx
            ├── FlashcardsView.tsx
            ├── WritingLabView.tsx
            └── MockInterviewView.tsx
```

---

## 7. 关键边界条件与防回归要求（Edge Cases）

1. **零假数据 / 100% 接入 `data/`**：`corpus.test.ts` 必须断言 `questions.length === 36`、`flashcards.length === 52`、`writingTasks.length === 6`、`templates.length === 6`、`mockConfig.sets.length === 3`、`examOverview.sprintPlan14Days.length === 14`，且所有 `sourceUrl` 均以 `http` 开头、所有 `mockSets` 引用的 `questionId` 均能命中。
2. **SM-2 算法数值边界**：连续多次点击 `forgot` 时 `easeFactor` 绝不可低于 `1.3`；`intervalDays` 永远为正整数；新卡默认 `isDue === true`。
3. **`localStorage` 容错**：若用户手动清空/损坏 `localStorage` 字符串，或导入畸形 JSON 文件，`storage.ts` 必须优雅回退到默认初始状态或返回明确可读错误信息，绝不白屏崩溃。
4. **`MediaRecorder` 降级兼容**：在无麦克风、非 HTTPS 或浏览器不支持 `MediaRecorder` 的环境中，模拟面试舱必须平滑运行计时、切题、展开参考答案、4 维打分与复盘保存。
5. **长文本阅读与小屏适配**：所有 800–1000 字范例、财报对比表与 Writing Lab 分屏布局在 `1280px` 笔记本及 `390px` 移动端下不得发生横向溢出截断。
6. **深浅主题无障碍对比度**：暗色模式下输入框文字、占位符、卡片边框、标签徽章清晰可读，无白底白字或黑底黑字事故。

---

## 8. 最小可运行验收标准（Acceptance Tests — Codex 完成后必须全部通过）

Codex 实现完毕后，必须在仓库根目录运行以下全部命令并确认 **exit code = 0**：

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

且验证：
1. `git diff -- data/ docs/ PLAN.md` 输出完全为空（只读资产零改动）；
2. `dist/index.html` 与打包后的静态资源成功生成，且通过 `vite preview` 访问页面无控制台报错与白屏。
