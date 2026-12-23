# Agent 发刊 SOP

从写稿到线上验收由执行发刊任务的 Agent 负责。任务输入包括仓库、发布站点、期号日期或时区，以及需要延续的学习背景。首次接入需能访问公开资料、运行 Node.js 22.23.4 或更新版本、在浏览器预览页面，并有权限向发布分支提交。

## 每次发刊

1. **同步和查重。** 在可独立提交的工作区切到 `main`，执行 `git pull --ff-only origin main`。确认工作区基线和约定时区。通过往期标题、`concept` 和 `conceptId` 查重，同一个概念变换案例仍属于重复。同一期已经存在时，先确认该稿件的发布状态，可续接验收；只有收到修订要求时才改稿。
2. **选题、核实、写稿。** 依据学习背景和最近发展区选一个核心问题，题材可以跨领域。用例子、证据或反例把关键机制和适用条件讲透，给读者一个可以独立推理的入口。关键观点在对应段落附可核实来源。标清引用、模拟数据和推断，使用有明确出处的图片。篇末提供三道有确定答案的题，覆盖机制、适用条件和迁移。
3. **组织正文和互动。** 用 `npm run new:issue -- YYYY-MM-DD` 创建稿件。标题、日期、主题、导语、封面、核心概念、来源和自测使用统一字段。正文的篇幅、结构、视觉材料和交互数量按题材决定。最合适的解释可以是一张图、一份证据对照，或几个各自独立的互动实验。将它们放在对应的推理步骤旁。内容块的写法见下文。
4. **构建并亲自验证。** 执行 `npm ci`、`npm test`、`npm run check`、`npm run build` 和 `git diff --check`。用 `npm run preview` 打开生成后的当期页面，检查手机宽度下的排版、图片和图注、引用和自测。实际操作本期每个互动，验证初始状态、主要条件切换和关键数值。检查正文、答案和互动的文字结果可以独立阅读。
5. **提交并发布。** 核对 `git status --short`，只暂存这期的 Markdown、实际使用的图片目录，以及存在时的当期互动目录。执行 `git diff --cached --check` 和 `git diff --cached --stat`，提交后推送至 `main`，记录 SHA。若远端已前进，拉取并核对日期和概念。互不冲突的稿件可变基后重跑验证并推送。已有同日期稿件、重题或合并冲突时，保留稿件并核对。
6. **跟进至线上验收。** 通过 GitHub CLI 或 Actions 页面按提交 SHA 找到 `publish.yml`，等该次运行完成。必要时修复稿件、重新验证并推送，或重跑临时故障的工作流。再执行下方命令校验正式站的发布索引、当期永久链接和提交标识。报告成功时提供文章链接、SHA 和工作流链接。出现阻塞时给出具体环节、已确认的状态和错误。

```sh
REVISION="$(git rev-parse HEAD)"
gh run list --workflow publish.yml --branch main --commit "$REVISION"
gh run view "<run-id>" --json status,conclusion,headSha,url
PUBLISHED_PAGE_URL="<正式站点网址>" GITHUB_SHA="$REVISION" \
  ISSUE_DATE="<YYYY-MM-DD>" node scripts/check-publication.mjs
```

推送后工作流可能还未出现在列表里。按同一个 SHA 重试查询。`gh run view` 可用于轮询，没装 `gh` 时直接看 GitHub Actions。若上线后又被更新的部署覆盖，用该次成功工作流的 `Verify the published revision` 日志确认原提交，再检查线上永久链接和当期内容。首启 Pages 由仓库维护者在 Settings 中选择 GitHub Actions。

## 文章与可组合内容块

期号文件为 `src/content/issues/YYYY-MM-DD.md`，图片存到 `public/images/YYYY-MM-DD/`。日期与文件名一致，`conceptId` 和块名用小写英文、数字或连字符。封面和正文图提供 `file`、`alt`、`credit`，有原始地址时填 `url`。`quiz` 填恰好三题，各题的 `answer` 原样匹配 `options` 中的某一项。

在 frontmatter 的 `blocks` 中声明需要的块，正文把 `[[block:块名]]` 写成独立一段，段前后留空行。渲染顺序取自正文，每个声明引用一次。普通文本、链接、标题、引用、表格可继续使用 Markdown。

| 块类型 | 字段与用途 |
| --- | --- |
| `figure` | `image` 与封面字段一致，用于带图注、出处的正文配图 |
| `note` | `title`、`text`，用于补充材料、适用条件或关键假设 |
| `compare` | `title`、`prompt`、`states`、`explanation`。状态由 `label`、`observation` 和可选 `image` 构成 |
| `bars` | 复用对照块字段，再提供 `unit`、`categories`、`max`。各状态的 `values` 使用同一指标顺序和量程 |
| `html` | `title`、`prompt`、`fallback`、`explanation`。挂载当期组件，可自行绘图、模拟、增加控件和组织交互 |

## 自定义组件

每个 `html` 块从 `src/content/interactions/YYYY-MM-DD/<块名>/index.html` 读取 HTML 片段。同目录可加 `style.css`、`script.js` 和 `data.json`。页面在隔离的 iframe 内把这些文件一起渲染。脚本可用下列方式读取随稿提交的数据。

```js
const model = JSON.parse(document.querySelector('#block-data').textContent);
```

站点提供 `--paper`、`--ink`、`--muted`、`--green`、`--line`、`--wash`、`--radius`、`--space` 等共用 CSS 变量，以及按钮、下拉选择框和图注的默认样式。可按题材补充布局、数据颜色和交互逻辑。组件可以用 Canvas、SVG、HTML 或 CSS 绘图。运行数据随稿打包，图像可内嵌为 data URL，运行时请求和外链脚本会被 iframe 的资源策略拦截。留出简短文字结果供脚本不可用时阅读。

参考[远山篇](../src/content/issues/2026-06-17.md)的两套独立互动、[海岸线篇](../src/content/issues/2026-06-16.md)的图形实验和测量对照，以及[冰块篇](../src/content/issues/2026-06-15.md)的插图、共享柱图和结论提示。

