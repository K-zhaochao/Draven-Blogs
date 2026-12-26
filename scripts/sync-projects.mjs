#!/usr/bin/env node

/**
 * sync-projects.mjs
 * 从 GitHub API 拉取项目状态与 README.md，写回 docs/projects/<项目名>/index.md。
 *
 * 用法：
 *   node scripts/sync-projects.mjs
 *
 * 环境变量：
 *   GITHUB_TOKEN — 可选，用于提高 GitHub API rate limit
 *
 * 文件结构要求：
 *   docs/projects/
 *   ├── index.md               ← 项目列表页（跳过）
 *   ├── sky-take-out/
 *   │   └── index.md           ← 项目的 frontmatter + 正文
 *   └── answer-system/
 *       └── index.md
 *
 * 只在 index.md 主动放入以下两处标记时更新 README，其他项目保留手写正文：
 *   <!-- @sync-readme:start --> … <!-- @sync-readme:end -->
 *
 * 注意：README 只写入项目 Markdown，不再额外生成 readme-cache.json。
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import { resolveReadmeLinks } from "./markdown.mjs";

// ------------------------------------------------------------------ 路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const PROJECTS_DIR = path.join(ROOT_DIR, "docs", "projects");

// ------------------------------------------------------------------ GitHub 请求
const GITHUB_API = "https://api.github.com";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";
const BLOG_REPO = "K-zhaochao/Draven-Blogs";

// 本站使用当前检出的文档，跳过仓库首页专用的外部徽章。
function blogReadme() {
  return fs.readFileSync(path.join(ROOT_DIR, "README.md"), "utf8")
    .split("<!-- @project-overview -->").at(-1);
}

/** 构建 GitHub API 请求头 */
function buildHeaders() {
  const headers = {
    "User-Agent": "sync-projects-script",
  };
  if (GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchJson(url) {
  try {
    const res = await fetch(url, {
      headers: { ...buildHeaders(), Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`  ⚠ GitHub 请求失败：${url} — ${err.message}`);
    return null;
  }
}

// 博主的公开仓库共用一次请求。仅更新本地已收录项目，不自动发布新仓库或私有资料。
const owner = BLOG_REPO.split("/")[0];
let catalog;

async function fetchRepoInfo(ownerRepo) {
  if (ownerRepo.startsWith(owner + "/")) {
    catalog ??= fetchJson(`${GITHUB_API}/users/${owner}/repos?type=owner&per_page=100&sort=pushed`);
    const repos = await catalog;
    if (!Array.isArray(repos)) return null;
    const repo = repos.find(r => r.full_name === ownerRepo && !r.private);
    if (repo || repos.length < 100) return repo;
  }
  const repo = await fetchJson(`${GITHUB_API}/repos/${ownerRepo}`);
  return repo?.private ? null : repo;
}

/**
 * 获取仓库 README.md 原始内容
 * 使用 vnd.github.raw+json 直接返回解码后的 markdown 文本
 * @param {string} ownerRepo - 格式 "owner/repo"
 * @returns {Promise<string|null>} README 文本或 null
 */
async function fetchReadme(ownerRepo) {
  const url = `${GITHUB_API}/repos/${ownerRepo}/readme`;
  try {
    const res = await fetch(url, {
      headers: { ...buildHeaders(), Accept: "application/vnd.github.raw+json" },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      console.warn(`  ⚠ README 获取失败 (${res.status})：${ownerRepo}`);
      return null;
    }
    return await res.text();
  } catch (err) {
    console.warn(`  ⚠ README 请求失败：${ownerRepo} — ${err.message}`);
    return null;
  }
}

// ------------------------------------------------------------------ README 替换标记
const README_START = "<!-- @sync-readme:start -->";
const README_END = "<!-- @sync-readme:end -->";

/**
 * 将 README 内容以标记形式包裹，便于后续更新
 */
function wrapReadme(readmeMd, ownerRepo) {
  const repoUrl = `https://github.com/${ownerRepo}`;
  // 页面开头已有项目名称，README 保留下方章节与代码中的 # 注释。
  const body = readmeMd.trim().replace(/^# [^\n]+\n+/, "");
  return [
    README_START,
    "",
    resolveReadmeLinks(body, ownerRepo),
    "",
    `> [在 GitHub 查看项目文档](${repoUrl}#readme)`,
    "",
    README_END,
  ].join("\n");
}

// 只识别独占一行的标记，避免文档内展示的行内代码触发同步。
function readmeSection(content, dir) {
  const markers = [...content.matchAll(/^<!-- @sync-readme:(start|end) -->[ \t]*$/gm)];
  if (!markers.length) return null;
  if (markers.length !== 2 || markers[0][1] !== "start" || markers[1][1] !== "end") {
    throw new Error(dir + "/ 项目 README 同步标记不完整或重复，已保留原文件");
  }
  return {
    before: content.slice(0, markers[0].index),
    after: content.slice(markers[1].index + markers[1][0].length),
  };
}

// ------------------------------------------------------------------ 主流程
async function main() {
  // 1. 收集 docs/projects/ 下所有含 index.md 的子文件夹
  const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
  const projectDirs = entries
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  if (projectDirs.length === 0) {
    console.log("没有找到项目子文件夹，跳过。");
    return;
  }

  console.log(`找到 ${projectDirs.length} 个项目文件夹，开始同步…\n`);

  let updated = 0;
  let skipped = 0;
  let failed = 0;

  for (const dir of projectDirs) {
    const indexMdPath = path.join(PROJECTS_DIR, dir, "index.md");

    // 子文件夹没有 index.md → 跳过
    if (!fs.existsSync(indexMdPath)) {
      console.log(`⏭  ${dir}/ — 缺少 index.md，跳过`);
      skipped++;
      continue;
    }

    const raw = fs.readFileSync(indexMdPath, "utf-8");
    const { data: frontmatter, content } = matter(raw);

    const github = frontmatter.github;

    // 没有 github 字段 → 跳过
    if (typeof github !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(github)) {
      console.log(`⏭  ${dir}/ — 缺少有效的 GitHub 仓库名，跳过`);
      skipped++;
      continue;
    }

    console.log(`🔍 ${dir}/ — 正在获取 ${github} …`);

    // ---------------------------------------------------------------- 拉取数据
    const section = readmeSection(content, dir);
    const repo = await fetchRepoInfo(github);
    if (!repo) {
      console.warn(`  ⚠ 未获取到公开项目信息：${github}，已保留本地内容`);
      failed++;
      continue;
    }
    const readme = section && (github === BLOG_REPO ? blogReadme() : await fetchReadme(github));

    // ---------------------------------------------------------------- 写回 frontmatter
    frontmatter.stars = repo.stargazers_count ?? 0;
    frontmatter.lastPush = (repo.pushed_at || "").slice(0, 10);
    frontmatter.language = repo.language ?? "";

    // 仅当 description 为空时，用仓库描述回填
    if (!frontmatter.description && repo.description) {
      frontmatter.description = repo.description;
    }

    // ---------------------------------------------------------------- 写回 README
    let newContent = content;
    if (readme) {
      newContent = section.before + wrapReadme(readme, github) + section.after;
    }

    // ---------------------------------------------------------------- 写回文件
    const finalMd = matter.stringify(newContent, frontmatter);
    if (raw !== finalMd) fs.writeFileSync(indexMdPath, finalMd, "utf-8");

    const starInfo = frontmatter.stars != null ? `⭐ ${frontmatter.stars}` : "";
    const readmeStatus = !section ? "手写介绍" : readme ? "📄 README ✓" : "保留上次 README";
    console.log(
      `✅ ${dir}/ — ${starInfo}  📅 ${frontmatter.lastPush}  🔤 ${frontmatter.language}  ${readmeStatus}`
    );
    updated++;
  }

  // ---------------------------------------------------------------- 汇总
  console.log("\n—— 同步完成 ——");
  console.log(`更新：${updated}  跳过：${skipped}  失败：${failed}`);
}

main().catch((err) => {
  console.error("脚本异常退出：", err);
  process.exit(1);
});
