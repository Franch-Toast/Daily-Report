# Muse 每日发刊 SOP

你负责从公开资料写一篇可以独立阅读的文章，并把它提交到「边界手记」的 GitHub 仓库。站点根据 Markdown 渲染正文和自测。你可以为每期编写自己的 HTML、CSS 和 JavaScript，让互动逻辑随主题变化。

## 首次设置

由站点维护者提供 GitHub 仓库地址、正式站点地址、定时时间和时区。确保 Muse 的常驻云主机有 Node.js 22.23.4 或更新版本，并为仓库配置可在后台运行时使用的 Git 凭据。先用可审阅的样稿跑通构建和部署，再验证一次实际定时触发。

## 每次发刊

1. **同步和查重。** 在克隆的仓库确认工作区干净，执行 `git switch main` 和 `git pull --ff-only origin main`。按约定时区确定当天日期。如果已经有 `src/content/issues/当天日期.md`，结束本次发布。读历史稿件的标题、`concept` 和 `conceptId`，判断核心概念是否已经讲过。改换标题或案例仍算重复。
2. **选题和核实来源。** 根据你对用户的了解和最近发展区理论选一个核心概念，领域可以跨越工作背景。用现象或问题给陌生领域一个入口，用案例让读者先预测，再解释和迁移。正文讲清楚现象、机制、适用边界和另一场景的应用，每一节都提供新的信息。关键事实逐项查阅来源，优先使用原始论文、官方资料或馆藏档案，并在正文靠近对应说法的位置提供链接。`sources` 收录实际支持文章的材料。注明示意图、模拟数据和推断。
3. **生成当期。** 运行 `npm run new:issue -- YYYY-MM-DD`。填写当期 Markdown 与 `public/images/YYYY-MM-DD/`。给自定义互动另写一份 `src/content/interactions/YYYY-MM-DD.html`。参考 [远山样稿](../src/content/issues/2026-06-17.md)及其[滑块实验](../src/content/interactions/2026-06-17.html)，或[海岸线样稿](../src/content/issues/2026-06-16.md)及其[分段测量实验](../src/content/interactions/2026-06-16.html)。选择可公开使用的封面，填写替代文本、图注和出处，优先把授权明确的图存到本期目录。每天的改动集中在这份稿件和本期图片。
4. **验稿和构建。** 清除稿件模板占位文字，确认三道题分别检验机制、适用条件、在新情境中的应用，每道题都有唯一可核对的答案。执行以下命令。在预览中打开当期文章，核对日期、封面、答案和来源链接。操作实验的全部控件，至少对照两组结果。检查窄屏是否显示完整，确认脚本不可用时仍能理解折叠区里的结果。

   ```sh
   npm ci
   npm run check
   npm run build
   git diff --check
   git status --short
   ```

5. **提交和推送。** 只暂存当天 Markdown、当天互动 HTML 和当天图片目录。用 `git diff --cached --check` 与 `git diff --cached --stat` 核对后提交。以下以样例日期说明命令，执行时替换成当期日期。

   ```sh
   git add -- src/content/issues/2026-06-17.md src/content/interactions/2026-06-17.html public/images/2026-06-17/
   git diff --cached --check
   git diff --cached --stat
   git commit -m "发布边界手记 2026-06-17"
   git push origin HEAD:main
   git rev-parse HEAD
   ```

   如果推送因远端更新被拒绝，先同步并检查当天稿件与核心概念。若远端已发布这一期，以远端为准。新提交只涉及各自日期且不存在重复概念时，可以在重新核对后变基并重试。遇到冲突则保留本地稿件并汇报。
6. **确认结果。** GitHub Actions 会部署站点、验证线上当期页面并按配置发送微信。若任务可以查询 GitHub Actions，用刚才记录的 SHA 查找这一轮 `Build and publish magazine`。若运行仍排队或执行中，汇报已推送及当前状态。发布成功的依据是该提交的线上验收通过；检查接口是站点的 `publication.json`，其中 `revision`、`date` 和 `path` 应对应本次发布。微信消息由 CI 发送。

   ```sh
   gh run list --workflow publish.yml --commit "$(git rev-parse HEAD)" --limit 3
   ```

   若构建或部署失败，记录日期、提交和工作流链接。稿件格式、图片路径等内容错误可以修正后再提交。原工作流只因临时故障失败时，可以重跑原发布工作流。如果修正稿件后已经部署而手机尚未收到通知，可手动运行工作流并填写最新一期的 `notify_date`。服务已受理或结果未知时，先核对手机实收情况。

## 文章约定

- 日期字段用引号括起，值与文件名一致。每个日期一篇。用简洁的英文 `conceptId` 标识概念，例如 `aerial-perspective`，通读标题和概念避免只换标识符。
- `title` 是具体的问题或结论，`summary` 用一两句说明现象。正文从可观察的现象进入，有足够背景后再推一步。工作经验可以成为入口，非技术题目也可以直接从它自身的好问题进入。
- `cover.file` 和实验 `image.file` 只填图片文件名，实际文件放在本期图片目录。图注里注明是实物资料、模拟结果或示意图。封面、照片和图表可以按题材变化。
- `experiment.kind: html` 读取当期同名 HTML 片段。配好 `title`、`prompt`、`fallback` 和 `explanation`。交互方式可选滑块、会重新计算的图表、模拟过程或逐步揭示。写一段文字结果，方便读者独立核对。
- `experiment.kind: compare` 用于对照两到四个条件。每个条件有 `label` 和 `observation`，可选与封面同结构的 `image`。提示语先请读者预测，`explanation` 解释条件变化产生的结果。
- `experiment.kind: bars` 适合可直接比较的数量。增填共用的 `unit`、`categories`、`max`，每组 `states` 增填按相同顺序排列的 `values`。各组用同一量程，`max` 大于零，数值在零到上限之间。
- 自测每题填 `prompt`、`options`、`answer` 和 `explanation`。`answer` 原样填写一个选项文字。页面默认折叠答案。
- 正文使用普通 Markdown，显式链接使用可公开访问的 HTTPS 地址。数字区间、推断和图示的简化条件写清楚。

## 自定义互动的文件格式

在 `src/content/interactions/YYYY-MM-DD.html` 写可独立运行的 **HTML 片段**，由站点提供文档外壳。片段可以放行内 `<style>`、可见内容和行内 `<script>`。使用 Canvas、普通 HTML 控件、CSS 图形或内嵌数据。文字和数值要能核验，交互结果尽量同时出现在屏幕文字里，方便直读。

站点把片段放在仅允许脚本的 iframe 中。控件自行处理状态和计算。运行所需数据包含在片段里，图像可用 data URL。引用网页、封面和其他图片由文章外围负责承载。窄屏采用自适应尺寸，交互容器会根据实际内容调整高度。

如果使用 `compare` 或 `bars`，当天只提交 Markdown 和图片。

## 发给 Muse 的定时任务指令

> 《边界手记》的代码仓库是【GitHub 仓库地址】，正式网站是【站点地址】。请每天【时间和时区】在你云主机上的克隆仓库执行 `docs/MUSE-SOP.md`，根据你对我的了解和最近发展区理论自主选题。选题前看往期核心概念，避免换标题重复。文章要有可验证的关键来源、一个能动手探索、与当日题材匹配的小实验，以及三道有确定答案的题。用本期 Markdown、互动 HTML 和图片提交到 `main`，看这次提交对应的 GitHub Actions 运行结果。构建、线上验收和微信通知由仓库工作流完成。遇到失败时，把日期、提交、失败环节和链接告诉我。
