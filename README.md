# 边界手记

一份按日归档的中文互动杂志。站点由 Astro 静态生成，包含今日首页、可搜索的往期和固定日期的独立文章页。内置三期样稿，分别讲空气透视、海岸线测量和冰的排水，两期使用独立编写的实验。

## 本地运行

需要 Node.js 22.23.4 或更新版本。使用 nvm 时可以执行 `nvm install && nvm use`。

```sh
npm ci
npm run dev
```

```sh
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
| `src/content/issues/YYYY-MM-DD.md` | 每日标题、导语、核心概念、引用、交互数据、自测和正文 |
| `src/content/interactions/YYYY-MM-DD.html` | 本期可选的自定义 HTML、CSS 和 JavaScript 互动 |
| `public/images/YYYY-MM-DD/` | 当天的封面和示意图 |
| `src/components/` | 共用的图注、文章列表、交互和自测组件 |
| `src/pages/` | 今日、往期、永久文章链接和部署验收索引 |
| `.github/workflows/publish.yml` | 构建、部署、线上验收和可选微信通知 |

```sh
npm run new:issue -- YYYY-MM-DD
```

文章格式和日常发布步骤见 [Muse 每日发刊 SOP](docs/MUSE-SOP.md)。图片应随当期内容一起提交，署名和原始出处由 frontmatter 提供。正文和互动分别保存在 Markdown 与隔离的 HTML 片段里，互动可随题材重新设计。三期样稿的图源在各自图注。

## 接入 GitHub 和微信

1. 创建 GitHub 仓库，将此目录的初始文件提交到 `main`，配置 `origin` 后推送。在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。如果首次 push 早于 Pages 配置，可以在 **Actions → Build and publish magazine** 手动补跑一次部署。
2. 给 Muse 设置此仓库的独立写入凭据，在它的云主机克隆项目。若使用 GitHub fine-grained token，授权范围可限定为这个仓库，给予 Contents 读写。只有需要从 Muse 查询私有仓库的运行状态时，才需要 Actions 读权限。先手动发布一篇，再用实际定时触发验证后台可以推送。给 Muse 的提示词在 SOP 文末。
3. 可选接入个人微信。在 [Server 酱 Turbo](https://sct.ftqq.com/)绑定微信服务号，在仓库 **Settings → Secrets and variables → Actions** 新建 Secret `SERVERCHAN_SENDKEY`。发送时机是 `main` 新增最新一期并部署成功，且正式站点已经返回本次提交的文章页。手动运行默认只发布和验收。若确认需要补发，可在运行前填写最新一期的 `notify_date`。
4. 在手机微信里点开一次实际通知，确认链接、封面、实验和答案可以使用。可以把 GitHub Pages 绑定到自己的域名，再做同样的手机验证。

普通 GitHub Pages 站点可被公开访问。文章、图片和图注按公开内容审阅。个人背景和凭据留在 Muse 记忆或凭据存储中。

GitHub Actions 在成功部署之后，会再次检查 `publication.json` 和当期页面的提交标识。缺少微信 Secret 时，建站和线上校验照常进行。微信服务返回成功表示消息已受理，以手机实际收到为准。
