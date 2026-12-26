# Draven's Blog ☕

[English](https://github.com/K-zhaochao/Draven-Blogs/blob/main/README_en.md) | 简体中文

<p align="center">
  <img src="https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java">
  <img src="https://img.shields.io/badge/VitePress-5C59F7?style=for-the-badge&logo=vite&logoColor=white" alt="VitePress">
  <img src="https://img.shields.io/badge/TinaCMS-6DB33F?style=for-the-badge&logo=tinacms&logoColor=white" alt="TinaCMS">
  <img src="https://img.shields.io/badge/Obsidian-483699?style=for-the-badge&logo=obsidian&logoColor=white" alt="Obsidian">
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white" alt="GitHub Actions">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Markdown-000000?style=for-the-badge&logo=markdown&logoColor=white" alt="Markdown">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
</p>

<p align="center">
  <b>📝 本地写作  ·  🔄 自动同步  ·  🚀 一键部署</b>
</p>

---

Hi，我是 **[K-zhaochao](https://github.com/K-zhaochao)**，一名 24 级计算机科学与技术专业的在校生。

这里是我的个人博客，用于记录学习、实践与思考。主要存放学习笔记、梳理技术栈（目前主攻 **Java 后端开发**），以及记录项目实战的踩坑过程。

---

<!-- @project-overview -->

## 从学习笔记到网站

> 好记性不如烂笔头。看过再多教程，如果不转化为自己的输出，最终也会被慢慢遗忘。

我在 Obsidian 里写笔记，把项目里遇到的问题、解决办法和代码示例放在一起。网站用 VitePress、Vue 3 和 TypeScript 构建。打开[博客首页](https://matehub.top/)可以看到最近更新，也可以去[学习笔记](https://matehub.top/notes/)按章节查找内容。

- 首页用 Git 中源文件的提交时间排序，支持浅色、深色和跟随系统三种主题。
- 站内搜索支持中文词组和代码关键字。按 `Ctrl + K` 或 `⌘ + K` 打开，按 `Esc` 退出。
- 笔记原图已整理成正文、表格、可播放的步骤和[互动演示](https://matehub.top/labs/)。浏览器只在点击「原图」时请求对应文件，按钮旁标出下载大小。
- [项目实战](https://matehub.top/projects/)按用途整理 GitHub 作品，可以搜项目名或技术栈，预览导读，再从详情页进入源码、在线体验或配套笔记。博客按栏目列出文章，友链支持 RSS 和邮件申请。
- [订阅本站 RSS](https://matehub.top/feed.xml) 可以在阅读器里查看最近更新的 20 篇笔记和博客文章。

## 界面与交互

- 首页的更新列表支持翻页，也可以直接切到互动演示。桌面导航可收起，进入笔记时会自动留出章节目录的位置。
- [学习笔记](https://matehub.top/notes/)可以按章节、更新时间筛选。切到「含演示」，点行末的播放按钮即可跳到笔记内的示例。
- [项目表格](https://matehub.top/projects/)支持点击表头排序、展开简介、预览导读和[切换卡片视图](https://matehub.top/projects/?view=grid)。筛选条件保存在网址中。
- 页签支持左右方向键、`Home` 和 `End`。对话框支持 `Esc` 关闭，动画遵循系统的减少动态效果偏好。

界面参考 [endfield-ui 1.3.0](https://github.com/icaruszezen/endfield-ui/tree/68c81171caa644ed73e98cb1d13c78439930c1f6) 的侧栏、标题、页签、表格和对话框等组件，在 `docs/.vitepress/components/ui/` 中用 Vue 3 实现。参考库采用 [MIT 许可](docs/public/credits/endfield-ui.txt)。Archivo、Outfit 和 Space Grotesk 字体随站点提供，许可文件位于 [credits](https://github.com/K-zhaochao/Draven-Blogs/tree/main/docs/public/credits)。

## 本地运行

使用 Node.js 22 和 npm，在仓库根目录运行下面的命令。静态站开发和构建都可以使用仓库里的项目资料，无需 GitHub 或 TinaCMS 密钥。

```bash
npm ci
npm run dev:site
```

浏览器打开 `http://localhost:5173/`。如需一边在 Obsidian 写作一边预览，另开一个终端运行 `npm run watch`。

```bash
npm run check
npm run build
npm run preview
```

### 内容维护

| 内容 | 编辑位置 | 更新方式 |
| --- | --- | --- |
| 学习笔记 | `Draven_Note/` | Obsidian 写作，运行 `npm run sync:notes` |
| 笔记插图 | `Draven_Note/Draven_Note_Images/` | 保留原文件，点击「原图」时加载 |
| 图片讲解 | `docs/.vitepress/illustrations/` | 按章节编辑 JSON，构建时生成可搜索的正文 |
| 博客文章 | `docs/thoughts/<栏目>/<文章>.md` | Markdown 或 TinaCMS 编辑，列表自动生成 |
| 项目 | `docs/projects/<项目>/index.md` | 手写简介和元数据，按需从 GitHub 同步 |
| 友链 | `docs/friends/friends.json` | 填写站名、网址、简介，可添加头像、标签、RSS |
| 首页资源 | `docs/.vitepress/shared/resources.ts` | 按类别维护外部学习资料 |

`docs/notes/` 是同步生成并纳入版本管理的网页副本。请在源目录中修改笔记，提交时一并带上同步结果。同步会转换 Obsidian 双链、嵌入图片和提示块，并保留代码里的泛型与示例语法。

图片讲解由原图内容的 SHA-256 前 20 位匹配，同图在不同章节的副本共用讲解。新增或替换的图片没有匹配项时，页面只显示原图链接和大小，构建日志会提示待补写的页面。每条记录包含 `image`、`id` 和 `title`，按需填写 `text`、`table`、`steps`、`points` 或 `code`。复杂演示通过 `lab` 关联 Vue 组件。图解中的代码与配置只作教学说明，避免抄录密钥。

目录页中 `@auto-index:start` 和 `@auto-index:end` 之间的内容由脚本生成。手写文字放在标记外。

项目实战只收录在 `docs/projects/` 下创建了详情页的作品。用 `github` 指定公开仓库，`category` 选择栏目，`order` 决定推荐顺序，前四个项目出现在首页。同步脚本更新收藏数、主要语言和最近推送日期。需要附上仓库文档时，在导读后单独写两行 HTML 注释，分别为 `<!-- @sync-readme:start -->` 和 `<!-- @sync-readme:end -->`。只替换这两行之间的内容，缺少网络连接时保留原有资料。

### 开发命令

| 命令 | 用途 |
| --- | --- |
| `npm run dev:site` | 同步笔记并启动 VitePress |
| `npm run dev` | 同步笔记，同时启动 TinaCMS 编辑器和 VitePress |
| `npm run watch` | 监听源笔记和图片的新增、修改、重命名及删除 |
| `npm run sync:projects` | 更新已收录的 GitHub 项目数据和带标记的 README 区块 |
| `npm run sync` | 依次同步笔记和项目 |
| `npm run check` | 类型检查、回归测试、站点及源笔记 Markdown 格式检查 |
| `npm run lint:md` | 检查站点和源笔记。代码块内保留原有的 Tab 缩进 |
| `npm run build` | 同步笔记、渲染图解、严格构建并检查输出 |
| `npm run build:strict` | 兼容原命令，所有构建默认检查死链 |
| `npm run check:site` | 重新检查已生成 HTML 中的标题、链接、图片、锚点和规范网址 |
| `npm run build:full` | 更新 GitHub 项目、构建 TinaCMS Cloud 后台并构建静态站 |

## TinaCMS 和部署

本地编辑器入口为 `http://localhost:5173/admin/index.html`。连接 TinaCMS Cloud 时可将 `.env.example` 复制为 `.env` 并填写 `TINA_CLIENT_ID` 和只读的 `TINA_TOKEN`。本地 GitHub 项目同步可以选择设置环境变量 `GITHUB_TOKEN` 提高请求额度。请勿提交密钥或 `.env`。

推送到 `main` 或手动触发 `.github/workflows/deploy-vitepress.yml` 后，GitHub Actions 检出完整历史、安装依赖、运行检查，随后同步项目、构建管理后台和网站，最后将 `docs/.vitepress/dist/` 发布到 GitHub Pages。请在仓库 Secrets 中配置两个 TinaCMS 值。GitHub Actions 自动提供 `GITHUB_TOKEN`。

站点地址为 `https://matehub.top`。换域名时一并检查 `docs/.vitepress/config.mts` 的规范网址、站点地图和 `docs/public/robots.txt`。

---

## 📝 备案信息

- [黔ICP备2025056580号](https://beian.miit.gov.cn/)
- [贵公网安备52052302000396号](https://beian.mps.gov.cn/#/query/webSearch?code=52052302000396)

---

<p align="center">
  <sub>📝 Keep coding, keep thinking.</sub>
</p>
