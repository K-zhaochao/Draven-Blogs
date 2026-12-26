# Draven's Blog ☕

English | [简体中文](./README.md)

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
  <b>📝 Write Locally &nbsp;·&nbsp; 🔄 Auto Sync &nbsp;·&nbsp; 🚀 One-Click Deploy</b>
</p>

---

Hi, I'm **[K-zhaochao](https://github.com/K-zhaochao)**, an undergraduate majoring in Computer Science and Technology (Class of 2024).

This is my personal blog for recording learning, practice, and reflections. It mainly hosts my learning notes, tech stack documentation (currently focusing on **Java Backend Development**), and project practice experiences.

---

## From notes to a website

I write my notes in Obsidian and keep project examples alongside the problems they solve. VitePress, Vue 3 and TypeScript turn those files into a static site. The [homepage](https://matehub.top/) shows recent changes. The [note directory](https://matehub.top/notes/) lets readers filter by topic, chapter or title.

- Git history on the source files determines the update dates. The theme can follow the system or use a saved light or dark preference.
- Local search accepts Chinese phrases and code terms. Use `Ctrl + K` or `⌘ + K` to open search and `Esc` to close it.
- Illustrated notes include searchable text, tables, step-by-step explanations and [interactive examples](https://matehub.top/labs/). The original image is requested only when a reader activates its link. The link shows the file size.
- [Projects](https://matehub.top/projects/) are grouped by purpose. Search by name or technology, preview a guide, then open the source, live site or related notes. Blog entries appear in their sections automatically. Friend links can include an RSS feed.
- [Subscribe to the site feed](https://matehub.top/feed.xml) for the 20 most recently updated notes and blog posts.

## Interface

- The homepage switches between recent updates and interactive examples. The desktop navigation folds away to make room for the chapter list while reading.
- Filter [notes with demos](https://matehub.top/notes/?sort=labs) and use the play button to jump to the first example in a note.
- Sort the [project table](https://matehub.top/projects/) by column, expand summaries, preview guides or switch to the [card view](https://matehub.top/projects/?view=grid). Each filtered view has a shareable URL.
- Use the arrow keys, `Home` and `End` on tabs. Press `Esc` to close a dialog. Animations respect reduced motion preferences.

The Vue 3 components in `docs/.vitepress/components/ui/` adapt the navigation, headers, tabs, tables and dialogs of [endfield-ui 1.3.0](https://github.com/icaruszezen/endfield-ui/tree/68c81171caa644ed73e98cb1d13c78439930c1f6) under its [MIT license](docs/public/credits/endfield-ui.txt). The site hosts Archivo, Outfit and Space Grotesk locally. Their licenses are in [credits](https://github.com/K-zhaochao/Draven-Blogs/tree/main/docs/public/credits).

## Run locally

Use Node.js 22 and npm from the project root. The static site works with the project information in the checkout and needs no GitHub or TinaCMS credentials.

```bash
npm ci
npm run dev:site
```

Visit `http://localhost:5173/`. To preview changes while writing in Obsidian, run `npm run watch` in a second terminal.

```bash
npm run check
npm run build
npm run preview
```

### Content locations

| Content | Edit here | How it updates |
| --- | --- | --- |
| Notes | `Draven_Note/` | Write in Obsidian and run `npm run sync:notes` |
| Illustrations | `Draven_Note/Draven_Note_Images/` | Preserve originals and load them on demand |
| Explanations | `docs/.vitepress/illustrations/` | Edit chapter JSON to build searchable HTML |
| Posts | `docs/thoughts/<section>/<post>.md` | Edit Markdown or use TinaCMS |
| Projects | `docs/projects/<project>/index.md` | Write the introduction and metadata, then sync GitHub information as needed |
| Friends | `docs/friends/friends.json` | Set a name, URL and description, plus an optional avatar, topics and RSS |
| Resources | `docs/.vitepress/shared/resources.ts` | Maintain the homepage links by topic |

`docs/notes/` contains generated pages tracked in Git. Edit source notes and commit the synchronized copies with them. The script converts Obsidian links, embedded images and callouts while preserving code examples and generic types.

An explanation matches the first 20 hex characters of the image’s SHA-256 digest. Duplicates reuse the explanation. New or changed files without a match show a size-labelled link and a build warning. Records use `image`, `id`, `title` and at least one of `text`, `table`, `steps`, `points` and `code`. The optional `lab` key activates a Vue exercise. Keep real credentials out of examples.

On directory pages the script manages the text between `@auto-index:start` and `@auto-index:end`. Keep handwritten content outside that region.

Only projects with a page under `docs/projects/` appear in the catalog. Set `github` to the public repository, choose a `category`, and use `order` to rank projects. The first four appear on the homepage. Sync refreshes stars, primary language and the last push date. To include the repository README, put `<!-- @sync-readme:start -->` and `<!-- @sync-readme:end -->` on separate lines after the introduction. Sync replaces only the marked section and keeps previous data when offline.

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev:site` | Sync notes and start VitePress |
| `npm run dev` | Sync notes and run TinaCMS with VitePress |
| `npm run watch` | Watch note and image changes, renames and deletions |
| `npm run sync:projects` | Refresh repository metadata and README sections from GitHub |
| `npm run sync` | Sync notes and projects |
| `npm run check` | Run type checks, regression tests and Markdown linting for site and source notes |
| `npm run lint:md` | Lint site and raw Obsidian notes, preserving literal tabs inside code blocks |
| `npm run build` | Sync notes, render explanations, build and validate the static site |
| `npm run build:strict` | Compatibility alias for the standard build, which always checks internal links |
| `npm run check:site` | Check generated headings, canonical links, assets and fragment targets |
| `npm run build:full` | Update GitHub data, build the TinaCMS Cloud admin and generate the site |

## TinaCMS and deployment

The local editor runs at `http://localhost:5173/admin/index.html`. For a TinaCMS Cloud build, copy `.env.example` to `.env` and set `TINA_CLIENT_ID` and a read-only `TINA_TOKEN`. You can set the optional environment variable `GITHUB_TOKEN` to raise the API limit for local GitHub sync. Keep tokens and `.env` out of Git.

On pushes to `main` or manual runs, `.github/workflows/deploy-vitepress.yml` checks out the full history, installs dependencies, and runs checks. It refreshes projects, builds TinaCMS and VitePress, then deploys `docs/.vitepress/dist/` to GitHub Pages. Store both TinaCMS values in repository secrets. GitHub Actions supplies `GITHUB_TOKEN`.

The published URL is `https://matehub.top`. If it changes, update the canonical links and sitemap in `docs/.vitepress/config.mts` and check `docs/public/robots.txt`.

---

## 📝 Registration Info

- [ICP: 黔ICP备2025056580号](https://beian.miit.gov.cn/)
- [Public Security: 贵公网安备52052302000396号](https://beian.mps.gov.cn/#/query/webSearch?code=52052302000396)

---

<p align="center">
  <sub>📝 Keep coding, keep thinking.</sub>
</p>
