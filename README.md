# 边界手记

一份按日归档的中文互动杂志。站点由 Astro 静态生成，包含今日首页、可搜索的往期和固定日期的独立文章页。内置三期样稿，分别讲空气透视、海岸线测量和冰的排水，展示图注、对照、柱状图、提示块和独立互动。

## 本地运行

需要 Node.js 22.23.4 或更新版本。使用 nvm 时可以执行 `nvm install && nvm use`。

```sh
npm ci
npm run dev
```

```sh
npm test
npm run check
npm run build
npm run preview
```

静态产物在 `dist/`。本地也可以模拟 GitHub 项目站点的子路径。

```sh
PAGES_BASE_PATH=/boundary-notes PAGES_SITE_URL=https://example.com npm run build
PAGES_BASE_PATH=/boundary-notes npm run preview
```

模拟时打开终端提供的地址并访问 `/boundary-notes/`。

## 内容与页面

| 位置 | 用途 |
| --- | --- |
| `src/content/issues/YYYY-MM-DD.md` | 每日标题、导语、核心概念、引用、内容块、自测和正文 |
| `src/content/interactions/YYYY-MM-DD/<块名>/` | 本期的自定义 HTML、CSS、JavaScript 和数据 |
| `public/images/YYYY-MM-DD/` | 当天的封面和示意图 |
| `src/components/` | 共用的图注、文章列表、交互和自测组件 |
| `src/pages/` | 今日、往期、永久文章链接和部署验收索引 |
| `.github/workflows/publish.yml` | 构建、部署和线上验收 |

```sh
npm run new:issue -- YYYY-MM-DD
```

文章格式和日常发布步骤见 [Agent 发刊 SOP](docs/PUBLISHING.md)。正文使用 Markdown，通过独立段落 `[[block:块名]]` 在对应位置插入图文和互动。自定义块在隔离的 iframe 内运行，使用站点的共享颜色、间距和默认控件样式。三期样稿的图源在各自图注。

## 接入 GitHub Pages

1. 将仓库推送到 GitHub，在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。首次设置后，可以在 **Actions → Build and publish magazine** 手动运行一次。
2. 给负责发刊的 Agent 配置仓库写入权限。私有仓库中若要通过 CLI 查询工作流，还需要相应的 Actions 读取权限。
3. Agent 按发刊 SOP 提交至 `main`，等待工作流构建、部署及线上验收后，确认当期永久链接与发布提交一致。

验收脚本会检查正式站的 `publication.json`、文章的日期路径和提交标识。普通 GitHub Pages 站点公开可访问，稿件和图片按公开内容审阅。
