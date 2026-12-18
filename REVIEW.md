# REVIEW.md — Round 1 Code Review & Verification Report

> **Reviewer**: Antigravity  
> **Scope Checked**: `git status`, `git diff -- data/ docs/ PLAN.md` (zero diff verified), full read-through of all 31 files under `src/`, `npm.cmd run typecheck` (exit 0), `npm.cmd test` (18/18 passed), `npm.cmd run build` (exit 0), and live headless browser visual QA of `dist/`.  
> **Verdict**: **CHANGES REQUESTED (Round 1 / Max 3)** — 整体视觉质感、Zod 备份校验与 100% 真实数据接入完成度很高，但存在 2 项 High、3 项 Medium 与 1 项 Low 级问题需要 Codex 修复并补充回归测试。

---

## High Priority

### [H-1] 全局 1 秒轮询触发整棵 React 树高频重渲染 + 闪卡键盘监听无依赖重复重绑
- **Files**:
  - `src/hooks/useStudyStore.ts` (lines 7–15)
  - `src/components/views/FlashcardsView.tsx` (lines 42–53)
- **Root Cause**:
  - `useStudyStore.ts` 通过 `setInterval(() => tick(new Date()), 1000)` 每秒更新注入 `StudyContext` 的 `now`，导致全站所有视图（包括 Writing Lab 三个 `<textarea>`、QuestionBank、Dashboard）每秒强制重渲染一次。
  - `FlashcardsView.tsx` 的 `keydown` `useEffect` 未传依赖数组，叠加每秒重渲染，导致每秒反复卸载并重新注册 `window` `keydown` 事件。
- **Concrete Fix**:
  1. 在 `useStudyStore.ts` 中将 `now` 刷新周期改为低频（例如每 60 秒检查一次，且仅在分钟或日期变化时触发 `tick`），所有秒级倒计时完全由组件局部 `useTimer` 负责；
  2. 为 `FlashcardsView.tsx` 的 `keydown` `useEffect` 补全精确依赖数组（或使用稳定的 handler/ref），杜绝每次渲染都重复绑定事件。
- **Regression Test Requirement**:
  - 在测试套件中验证 SM-2 到期判定仍正常工作，并确认 `tsc --noEmit` 零告警。

### [H-2] SM-2 闪卡选「忘记 (forgot)」后直接消失，缺失“本轮末尾重练”闭环
- **Files**:
  - `src/components/views/FlashcardsView.tsx` (lines 25–41, 109–118)
  - `src/utils/sm2.ts`（可新增纯函数辅助队列推进，确保可单测）
- **Root Cause**:
  - 用户在闪卡页评为「忘记」时，`review(..., 'forgot')` 将 `nextReviewAt` 设为 1 天后（`isDue` 立即变 `false`），同时 `advance([...seen, card.id])` 又将卡片加入 `seen`，导致选“忘记”的卡片与选“熟练”一样立刻移出本轮队列，不符合 `PLAN.md` 定义的 Anki 间隔重复与“本轮末尾重练”体验。
- **Concrete Fix**:
  1. 在 `FlashcardsView.tsx` 中维护本轮遗忘重练队列（如 `requeue: string[]`）：
     - 评为 `forgot` 时，依然按 SM-2 规则调用 `review(..., 'forgot')` 持久化写入（`repetitions = 0`, `intervalDays = 1`, `easeFactor = max(1.3, EF - 0.2)`），同时将该卡追加到本轮重练队列末尾（去重），在本轮其他到期卡完成后重新出现，并显示「本轮重练」小徽章提示；
     - 直到用户本轮评为 `fuzzy` 或 `mastered`（或自由浏览模式下点击“下一张”）才移出本轮队列。
  2. 将「忘记」按钮文案更新为 `忘记 · 1 天后 / 本轮重练`（与 `PLAN.md` 对齐）。
- **Regression Test Requirement**:
  - 抽离纯函数管理闪卡复习队列推进（例如 `src/utils/sm2.ts` 或 `src/utils/flashcardQueue.ts`），新增单元测试覆盖：评为 `forgot` 后卡片排到队列末尾、不产生重复 ID、再次评为 `fuzzy`/`mastered` 后正常移出队列并结束本轮。

---

## Medium Priority

### [M-1] `useAudioRecorder` MIME 兼容性过窄、同步停轨风险及已保存后退出误弹窗
- **Files**:
  - `src/hooks/useAudioRecorder.ts` (lines 8, 34–36, 73–91)
  - `src/components/views/MockInterviewView.tsx` (lines 53–61, 121–127, 187–200)
- **Root Cause**:
  - `useAudioRecorder.ts:34-36` 仅检测 `audio/webm`，遇到不支持 WebM 的浏览器（如仅支持 `audio/mp4`）会抛出错误并误报“未检测到麦克风权限”；
  - `useAudioRecorder.ts:82-83` 在 `active.stop()` 后立刻同步执行 `stopTracks(active.stream)`，在部分浏览器可能导致最后一个 `dataavailable` 音频分片被截断（`onstop` 内第 50 行已有安全的 `stopTracks`）；
  - 暂停计时器时 `mic.pause(true)` 未暴露 `'paused'` 状态给界面；
  - `MockInterviewView.tsx:122-123` 在 `stage === 'saved'`（复盘已保存）时点击「退出本场」仍弹出“未保存的复盘将丢失”误导提示。
- **Concrete Fix**:
  1. 扩展 MIME 嗅探为 `['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']`，若均不支持则回退到 `new MediaRecorder(stream)` 默认构造；根据实际录制 MIME 动态决定下载扩展名（`.webm` / `.m4a` / `.ogg`）与下载按钮文字；
  2. 移除 `stop()` 中同步调用的 `stopTracks(active.stream)`，统一在 `onstop`、`onerror` 与卸载 cleanup 中安全释放音轨；
  3. 暴露 `'paused'` 录音状态并在界面按钮清晰显示“录音已暂停”；
  4. `MockInterviewView.tsx` 在 `stage === 'saved'` 且没有录音待下载时直接退出不弹窗，若有本场音频则给出准确提示“复盘已保存，退出后临时音频将清除，确定离开？”。

### [M-2] 题库左侧列表缺少掌握/批注状态标记且布局偏挤，缺少上下题快捷切换
- **Files**:
  - `src/components/views/QuestionBankView.tsx` (lines 9–80, 154–180)
- **Root Cause**:
  - 左侧 33% 宽的题单卡片放了完整的 6 元素 `ProvenanceBadge`（含外链 `出处`），既拥挤又缺少最重要的「已熟练 / 生疏 / 有批注」个人进度标记；
  - 右侧详情底栏缺少「上一题 / 下一题」切换按钮，连续刷题操作不便。
- **Concrete Fix**:
  1. 左侧题单卡片顶部改用紧凑行：显示 `sourceLayer` 徽章（`L1/L2/L3`）、`year`、`sourceType` 胶囊，以及用户进度状态徽章（`已熟练` 绿色 / `生疏` 朱砂红 / `有批注` 靛蓝）；
  2. 完整的 `ProvenanceBadge`（含 `sourceUnit`、`confidence` 与可点击 `出处` 外链）保留在右侧详情抬头和「05 真实出处与溯源」；
  3. 在右侧详情操作条增加「上一题 / 下一题」按钮，并支持非输入态键盘 `J`（下一题）/ `K`（上一题）快捷键。

### [M-3] Writing Lab 空白草稿误显「继续写作」、初始自评过低且缺“复制我的作答”
- **Files**:
  - `src/components/views/WritingLabView.tsx` (lines 70–81, 141–156, 272–275)
- **Root Cause**:
  - `WritingLabView.tsx:273` 仅检查 `state.drafts[t.id]` 存在，清空内容后仍错误显示「继续写作」；
  - 提交答卷后默认 5 维全给 `1` 分（初始显示 `5 / 25`），不够友好；
  - 审稿对照页缺少一键复制自己作答与范例的快捷按钮。
- **Concrete Fix**:
  1. 封装辅助判断 `hasDraftContent(draft)`（三个字段任一 `trim().length > 0` 才算有草稿），并据此显示「继续写作」或「进入实战」；
  2. 刚提交时将 5 维默认初始分设为中档 `3` 分（总分 `15 / 25`）并显示提示“请对照范例逐项勾选通过并调整 1–5 分”；
  3. 在审稿对照页「我的作答」和「标准参考范例」右上角添加 `CopyButton`。

---

## Low Priority

### [L-1] 报头天际线地域纠偏（北京金融街替代上海陆家嘴）+ 考情标题一致化 + 窄屏面包屑防挤压
- **Files**:
  - `src/components/views/Skyline.tsx`
  - `src/components/views/BriefingAndTemplatesView.tsx` (lines 67–68)
  - `src/index.css`
- **Root Cause**:
  - `Skyline.tsx` 绘制了上海陆家嘴地标（东方明珠塔、环球金融中心、上海中心、金茂大厦），而中国证券报总部位于**北京西城区宣武门西大街甲 97 号**（上海陆家嘴为兄弟单位上海证券报驻地），存在地域认知偏差；
  - `BriefingAndTemplatesView.tsx:67-68` 标题写 `2023–2027` 而下方紧接写 `未收录 2023、2024`，自相矛盾；
  - `.crumb` 在 390px 极窄屏上缺少 `min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;` 保护。
- **Concrete Fix**:
  1. 调整 `Skyline.tsx`，移除东方明珠塔及上海陆家嘴专属轮廓，改为契合北京金融街/中证编辑部风格的现代建筑剪影 + 细密金融走势折线/蚀刻版画纹理 + 旭日红盘（保持同等精美的版画质感）；
  2. 将 `BriefingAndTemplatesView.tsx:67-68` 改为 `招考流程时间线（2025–2027 届新华社统考 & 中证报独立公招）` + 注释 `注：2025 届起新华社官方公告正式拆分线上初试与线下专业复试，以下均据官方公告原文整理`；
  3. 为 `.crumb` 与 `.crumb strong` 补充溢出省略样式，确保 390px 极窄屏顶部栏清爽不挤压。

---

## Protected Baseline & Verification Requirements

- **STRICT**: 严禁修改 `data/`、`docs/`、`PLAN.md` 中任何文件。
- 修复上述全部 High / Medium / Low 问题并新增回归单元测试后，运行以下全部检查并确保 exit code = 0：
  ```powershell
  npm.cmd run typecheck
  npm.cmd test
  npm.cmd run build
  ```
