import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import chokidar from "chokidar";
import matter from "gray-matter";
import { transformProse } from "./markdown.mjs";

// 获取当前目录与根目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const SRC_DIR = path.join(ROOT_DIR, "Draven_Note");
const DEST_DIR = path.join(ROOT_DIR, "docs", "notes"); // 最终要在博客展示的目录
const SRC_IMG_DIR = path.join(ROOT_DIR, "Draven_Note", "Draven_Note_Images");
const PUBLIC_IMG_DIR = path.join(ROOT_DIR, "docs", "public", "Draven_Note_Images");

const AUTO_INDEX_START = "<!-- @auto-index:start -->";
const AUTO_INDEX_END = "<!-- @auto-index:end -->";

/**
 * 这些目录不属于笔记内容树：
 * - Draven_Note_Images 只作为 Obsidian 图片资源目录；
 * - .obsidian/.vscode/.git 等工具目录不参与同步和索引。
 */
const IGNORED_DIR_NAMES = new Set([
  ".git",
  ".obsidian",
  ".vscode",
  "Draven_Note_Images",
]);

function isMarkdownFileName(name) {
  return name.toLowerCase().endsWith(".md");
}

function isIndexFileName(name) {
  return path.basename(name).toLowerCase() === "index.md";
}

function shouldIgnoreEntry(name) {
  return name.startsWith(".") || IGNORED_DIR_NAMES.has(name);
}

function pathHasIgnoredSegment(targetPath, rootDir = SRC_DIR) {
  const relPath = path.relative(rootDir, targetPath);
  if (!relPath || relPath === "." || relPath.startsWith("..")) return false;

  return relPath
    .split(path.sep)
    .filter(Boolean)
    .some((segment) => shouldIgnoreEntry(segment));
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
}

function ensureTrailingNewline(content) {
  return content.endsWith("\n") ? content : `${content}\n`;
}

function cleanOutputRelPath(relPath) {
  return relPath
    .split(path.sep)
    .map((segment) => segment.replace(/\s+/g, ""))
    .join(path.sep);
}

// 递归遍历所有 Markdown 文件，跳过图片资源目录和工具目录
function getAllMdFiles(dir, fileList = []) {
  if (!fs.existsSync(dir) || pathHasIgnoredSegment(dir)) return fileList;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (shouldIgnoreEntry(entry.name)) continue;

    const filePath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllMdFiles(filePath, fileList);
    } else if (entry.isFile() && isMarkdownFileName(entry.name)) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

function splitFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return {
      frontmatter: "",
      body: content,
    };
  }

  return {
    frontmatter: match[1],
    body: content.slice(match[0].length),
  };
}

function getOrderFromFrontmatter(content) {
  const order = matter(content).data.order;
  return order != null && Number.isFinite(Number(order)) ? Number(order) : null;
}

function getTitleFromFrontmatter(content) {
  const title = matter(content).data.title;
  return typeof title === "string" ? title.trim() : null;
}

// 提取文件排序权重
function getFileOrder(fileName) {
  const name = fileName.replace(/\.md$/i, "");
  const numMatch = name.match(/^(\d+)\./);
  if (numMatch) return parseInt(numMatch[1], 10);
  const appendixMatch = name.match(/^(?:附录|附件)(\d+)/);
  if (appendixMatch) return 1000 + parseInt(appendixMatch[1], 10);
  if (name.match(/^(?:附录|附件)/)) return 1000;
  return 999;
}

function parseMarkdownMetadata(content, sourceRelPath) {
  const fileName = path.basename(sourceRelPath);
  const dirName = path.basename(path.dirname(sourceRelPath));
  const isIndex = isIndexFileName(fileName);
  let title = isIndex ? dirName : fileName.replace(/\.md$/i, "");

  // 对于根 index.md，从 H1 标题提取名称；没有 H1 时使用站点笔记标题
  if (sourceRelPath === "index.md") {
    const h1Match = content.match(/^#\s+(.+)/m);
    title = h1Match ? h1Match[1].trim() : "学习笔记";
  }

  const existingOrder = getOrderFromFrontmatter(content);
  const order = existingOrder ?? getFileOrder(title);

  return { title: getTitleFromFrontmatter(content) || title, order };
}

function upsertGeneratedFrontmatter(content, metadata) {
  const { frontmatter, body } = splitFrontmatter(content);
  const preservedFrontmatter = frontmatter
    .split(/\r?\n/)
    .filter((line) => !/^order:\s*/.test(line))
    .filter((line) => !/^title:\s*/.test(line))
    .join("\n")
    .trim();

  const nextFrontmatter = [
    `order: ${metadata.order}`,
    `title: ${JSON.stringify(metadata.title)}`,
    preservedFrontmatter,
  ]
    .filter(Boolean)
    .join("\n");

  return `---\n${nextFrontmatter}\n---\n\n${body.trimStart()}`;
}

// 核心转换正则
function transformContent(content, sourceRelPath, resolver, images) {
  const metadata = parseMarkdownMetadata(content, sourceRelPath);
  const { frontmatter, body } = splitFrontmatter(upsertGeneratedFrontmatter(content, metadata));
  const converted = transformProse(
    body,
    text => transformNoteText(text, sourceRelPath, resolver, images),
    // Java 示例从编辑器粘贴时常带有行尾空格。只清理网页副本，保留正文中的 Markdown 换行。
    (lines, lang) => lang === "java" ? lines.map(line => line.replace(/[ \t]+$/, "")) : lines,
  );
  return `---\n${frontmatter}\n---\n${converted}`;
}

function transformNoteText(content, sourceRelPath, resolver, images) {
  function imagePath(value) {
    const ref = value.split("|")[0].trim().replace(/%20/g, " ");
    const file = ref.split("Draven_Note_Images/").at(-1);
    const relative = images.paths.has(file) ? file : images.names.get(path.basename(file)) || file;
    return "/Draven_Note_Images/" + relative.replace(/ /g, "%20");
  }

  // Wiki 嵌图、普通 Markdown 图片和旧的 Maven ./img/ 引用共用公开地址。
  content = content.replace(/!\[\[(.+?)\]\]/g, (_, file) => `![img](${imagePath(file)})`);
  content = content.replace(
    /!\[([^\]\n]*)\]\((?:(?:\.\.?\/)*Draven_Note_Images\/|\.\/img\/)([^)\n]+)\)/g,
    (_, alt, file) => `![${!alt || /^\d{10,}$/.test(alt) ? "img" : alt}](${imagePath(file)})`,
  );

  // 2. 转换 Obsidian 双链：通过 Wiki 链接解析器查找目标文件的正确相对路径
  content = content.replace(/\[\[(.*?)\]\]/g, (match, rawName) => {
    const pipeIdx = rawName.lastIndexOf("|");
    const target = pipeIdx === -1 ? rawName : rawName.slice(0, pipeIdx);
    const display = pipeIdx === -1 ? rawName : rawName.slice(pipeIdx + 1);

    if (resolver) {
      const resolved = resolver.resolveWikiLink(sourceRelPath, target.trim());
      if (resolved) {
        return `[${display.trim()}](${resolved})`;
      }
      console.warn(`  ⚠ Wiki 链接未解析: [[${rawName}]] (${sourceRelPath})`);
    }

    // 兜底：直接拼接
    const cleanLink = target.trim().replace(/\s+/g, "");
    return `[${display.trim()}](./${cleanLink}.md)`;
  });

  // 保留引用结构，让 VitePress 原生处理多段正文和嵌套代码。兼容 Obsidian 的折叠标记和同义类型。
  const aliases = { hint: "tip", success: "tip", check: "tip", error: "danger", fail: "danger",
    failure: "danger", bug: "danger", attention: "warning", example: "info", abstract: "info", summary: "info" };
  content = content.replace(/^> ?\[!(\w+)\][+-]?/gm, (match, label) => {
    const type = label.toLowerCase();
    if (Object.hasOwn(aliases, type)) return `> [!${aliases[type]}]`;
    return /^(info|tip|note|warning|caution|important|danger)$/.test(type) ? `> [!${type}]` : match;
  });

  // 4. 转义可能引起 Vue 报错的无闭合标签/泛型（如 ArrayList<E>）
  // 匹配类似 <E>, <T>, <K, V>, <String> 这种泛型写法，将其左右括号转义
  content = content.replace(/<([A-Z][a-zA-Z0-9_,\s]*)>/g, "&lt;$1&gt;");

  return content;
}

// Wiki 链接解析器：根据 Obsidian 笔记文件树，重建 [[目标]] 到输出路径的映射
class WikiLinkResolver {
  /**
   * @param {string} srcDir - Draven_Note 根目录
   * @param {string[]} mdFiles - 所有源 Markdown 文件的绝对路径
   */
  constructor(srcDir, mdFiles) {
    this.srcDir = srcDir;

    // fileName -> 相对输出路径（不带 .md，经过空格清理）
    // 同名笔记优先匹配当前目录。
    this.nameMap = new Map();
    // "目录/文件名" -> 相对输出路径
    this.pathMap = new Map();

    for (const absPath of mdFiles) {
      const relPath = path.relative(srcDir, absPath);
      if (isIndexFileName(relPath)) continue;

      const clean = cleanOutputRelPath(relPath).replace(/\.md$/i, "");
      const fileName = path.basename(relPath).replace(/\.md$/i, "");
      const cleanFileName = fileName.replace(/\s+/g, "");

      // 记录 cleaned 相对路径
      this.pathMap.set(clean, clean);
      const dirPart = path.dirname(clean);
      if (dirPart && dirPart !== ".") {
        this.pathMap.set(path.join(dirPart, cleanFileName).replace(/\\/g, "/"), clean);
      }

      // 记录文件名
      this.nameMap.set(cleanFileName, this.nameMap.has(cleanFileName) ? null : clean);
    }
  }

  /**
   * 解析到目标文件 ./相对路径.md
   * @param {string} sourceRelPath - 当前文件的源相对路径
   * @param {string} target - [[目标]] 中的原始文本（可能包含路径分隔符 /）
   * @returns {string|null} 从当前文件到目标文件的相对 Markdown 链接，如 './Java/集合.md'
   */
  resolveWikiLink(sourceRelPath, target) {
    if (!target) return null;

    const cleanTarget = target.replace(/\s+/g, "").replace(/\.md$/i, "").replace(/\\/g, "/");
    const localPath = path.join(path.dirname(cleanOutputRelPath(sourceRelPath)), cleanTarget).replace(/\\/g, "/");
    if (this.pathMap.has(localPath)) {
      return this.toRelativeLink(sourceRelPath, this.pathMap.get(localPath));
    }

    // 优先精确匹配路径
    if (this.pathMap.has(cleanTarget)) {
      return this.toRelativeLink(sourceRelPath, this.pathMap.get(cleanTarget));
    }

    // 尝试 "目录/文件名" 组合匹配
    if (cleanTarget.includes("/")) {
      const normalized = cleanTarget.replace(/\\/g, "/");
      if (this.pathMap.has(normalized)) {
        return this.toRelativeLink(sourceRelPath, this.pathMap.get(normalized));
      }
      const fileNameOnly = path.basename(normalized);
      if (this.nameMap.get(fileNameOnly)) {
        return this.toRelativeLink(sourceRelPath, this.nameMap.get(fileNameOnly));
      }
    }

    // 文件名匹配
    if (this.nameMap.get(cleanTarget)) {
      return this.toRelativeLink(sourceRelPath, this.nameMap.get(cleanTarget));
    }

    return null;
  }

  toRelativeLink(sourceRelPath, targetCleanPath) {
    const sourceDir = path.dirname(cleanOutputRelPath(sourceRelPath));
    let rel = path.relative(sourceDir, targetCleanPath).replace(/\\/g, "/");
    if (!rel.startsWith(".")) rel = "./" + rel;
    return rel + ".md";
  }
}

// 一次扫描生成图片索引，跳过笔记、工具目录及软链接。
function syncPublicImages() {
  const paths = new Set();
  const names = new Map();
  const linked = fs.lstatSync(PUBLIC_IMG_DIR, { throwIfNoEntry: false })?.isSymbolicLink();
  if (!linked) fs.mkdirSync(PUBLIC_IMG_DIR, { recursive: true });
  if (!fs.existsSync(SRC_IMG_DIR)) return { paths, names };

  let copied = 0;
  function scan(srcDir, destDir) {
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
      if (shouldIgnoreEntry(entry.name) || isMarkdownFileName(entry.name)) continue;
      const src = path.join(srcDir, entry.name);
      const dest = path.join(destDir, entry.name);
      const previous = linked ? null : fs.lstatSync(dest, { throwIfNoEntry: false });
      if (previous?.isSymbolicLink()) throw new Error(`图片输出路径包含软链接：${dest}`);
      if (entry.isDirectory()) {
        if (!linked) fs.mkdirSync(dest, { recursive: true });
        scan(src, dest);
      } else if (entry.isFile()) {
        const relative = path.relative(SRC_IMG_DIR, src).replaceAll("\\", "/");
        paths.add(relative);
        names.set(entry.name, names.has(entry.name) ? null : relative);
        if (linked) continue;
        const stat = fs.statSync(src);
        if (stat.size === previous?.size && Math.abs(previous.mtimeMs - stat.mtimeMs) < 1) continue;
        fs.copyFileSync(src, dest);
        fs.utimesSync(dest, stat.atime, stat.mtime);
        copied++;
      }
    }
  }

  scan(SRC_IMG_DIR, PUBLIC_IMG_DIR);
  // 只清理同步目录中源文件已删除的图片，不改动用户建立的目录链接。
  if (!linked) {
    for (const relative of fs.readdirSync(PUBLIC_IMG_DIR, { recursive: true })) {
      if (!/\.(png|jpe?g|gif|webp|avif|svg)$/i.test(relative) || paths.has(relative.replaceAll("\\", "/"))) continue;
      const file = path.join(PUBLIC_IMG_DIR, relative);
      if (fs.lstatSync(file).isFile()) fs.unlinkSync(file);
    }
  }
  console.log(`图片共 ${paths.size} 张，本次复制 ${copied} 张。`);
  return { paths, names };
}

function getItemInfo(fullPath, entry) {
  if (entry.isDirectory()) {
    const indexPath = path.join(fullPath, "index.md");
    let order = getFileOrder(entry.name);
    let title = entry.name;
    if (fs.existsSync(indexPath)) {
      const content = readText(indexPath);
      const fmOrder = getOrderFromFrontmatter(content);
      if (fmOrder !== null) order = fmOrder;
      const fmTitle = getTitleFromFrontmatter(content);
      if (fmTitle) title = fmTitle;
    }
    return { type: "dir", name: entry.name, title, order };
  }

  const content = readText(fullPath);
  let order = getFileOrder(entry.name);
  let title = entry.name.replace(/\.md$/i, "");
  const fmOrder = getOrderFromFrontmatter(content);
  if (fmOrder !== null) order = fmOrder;
  const fmTitle = getTitleFromFrontmatter(content);
  if (fmTitle) title = fmTitle;
  return { type: "file", name: entry.name, title, order };
}

// 判断目录是否为“真正的内容目录”（包含 .md 文件或有意义的子目录）
function isRealContentDir(dir) {
  if (!fs.existsSync(dir) || pathHasIgnoredSegment(dir)) return false;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  const hasMd = entries.some(
    (entry) =>
      entry.isFile() &&
      isMarkdownFileName(entry.name) &&
      !isIndexFileName(entry.name),
  );
  if (hasMd) return true;

  return entries.some(
    (entry) =>
      entry.isDirectory() &&
      !shouldIgnoreEntry(entry.name) &&
      isRealContentDir(path.join(dir, entry.name)),
  );
}

function collectIndexItems(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const items = [];

  for (const entry of entries) {
    if (shouldIgnoreEntry(entry.name) || isIndexFileName(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (isRealContentDir(fullPath)) {
        items.push(getItemInfo(fullPath, entry));
      }
    } else if (entry.isFile() && isMarkdownFileName(entry.name)) {
      items.push(getItemInfo(fullPath, entry));
    }
  }

  items.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "zh-CN"));
  return items;
}

function generateListForDir(dirPath, basePath, depth = 0) {
  const items = collectIndexItems(dirPath);
  const lines = [];
  const indent = "  ".repeat(depth);

  for (const item of items) {
    const relPath = path
      .relative(basePath, path.join(dirPath, item.name))
      .replace(/\\/g, "/");

    if (item.type === "dir") {
      lines.push(`${indent}- [${item.title}](${relPath}/index.md)`);
      lines.push(...generateListForDir(path.join(dirPath, item.name), basePath, depth + 1));
    } else {
      lines.push(`${indent}- [${item.title}](${relPath})`);
    }
  }

  return lines;
}

function generateAutoIndexContent(dirPath, isRoot) {
  // Obsidian 保留完整的 Markdown 目录。网站的同一区域由可筛选的静态目录渲染。
  if (dirPath === DEST_DIR) {
    return [
      '<script setup>',
      "import NoteDirectory from '../.vitepress/components/NoteDirectory.vue'",
      '</script>',
      '',
      '<NoteDirectory />',
    ].join("\n");
  }
  const items = collectIndexItems(dirPath);
  if (items.length === 0) return "> 暂无内容。";

  if (!isRoot) {
    return generateListForDir(dirPath, dirPath, 0).join("\n");
  }

  const sections = [];
  for (const item of items) {
    if (item.type === "dir") {
      sections.push(`## [${item.title}](${item.name}/index.md)`);
      const subLines = generateListForDir(path.join(dirPath, item.name), dirPath, 0);
      if (subLines.length > 0) sections.push(subLines.join("\n"));
    } else {
      sections.push(`- [${item.title}](${item.name})`);
    }
  }

  return sections.join("\n\n");
}

function buildDefaultIndexContent(dirPath, isRoot, autoIndexContent) {
  if (isRoot) {
    const title = "学习笔记";
    return ensureTrailingNewline(
      `---\ntitle: ${JSON.stringify(title)}\nlayout: page\nsidebar: false\npageClass: note-directory\n---\n\n` +
        `# ${title}\n\n` +
        `> 学习笔记。\n\n` +
        `${AUTO_INDEX_START}\n${autoIndexContent}\n${AUTO_INDEX_END}\n`,
    );
  }

  const dirName = path.basename(dirPath);
  const indexPath = path.join(dirPath, "index.md");
  let order = getFileOrder(dirName);
  let title = dirName;

  if (fs.existsSync(indexPath)) {
    const existing = readText(indexPath);
    const fmOrder = getOrderFromFrontmatter(existing);
    if (fmOrder !== null) order = fmOrder;
    const fmTitle = getTitleFromFrontmatter(existing);
    if (fmTitle) title = fmTitle;
  }

  return ensureTrailingNewline(
    `---\norder: ${order}\ntitle: ${JSON.stringify(title)}\n---\n\n` +
      `# ${title}\n\n` +
      `${AUTO_INDEX_START}\n${autoIndexContent}\n${AUTO_INDEX_END}\n`,
  );
}

function replaceAutoIndexBlock(existingContent, autoIndexContent) {
  const startIdx = existingContent.indexOf(AUTO_INDEX_START);
  const endIdx = existingContent.indexOf(AUTO_INDEX_END);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) return null;

  const before = existingContent.slice(0, startIdx);
  const after = existingContent.slice(endIdx + AUTO_INDEX_END.length);
  return ensureTrailingNewline(
    `${before}${AUTO_INDEX_START}\n${autoIndexContent}\n${AUTO_INDEX_END}${after}`,
  );
}

function writeIndexFile(dirPath, isRoot) {
  const indexPath = path.join(dirPath, "index.md");
  const autoIndexContent = generateAutoIndexContent(dirPath, isRoot);
  let nextContent = null;

  if (fs.existsSync(indexPath)) {
    const existing = readText(indexPath);
    nextContent = replaceAutoIndexBlock(existing, autoIndexContent);
    if (nextContent === null && (existing.includes(AUTO_INDEX_START) || existing.includes(AUTO_INDEX_END))) {
      throw new Error(`目录标记不完整，请检查 ${indexPath}`);
    }
  }

  // 没有标记时保留已有手写内容，首次追加自动目录。
  if (nextContent === null && fs.existsSync(indexPath)) {
    const existing = readText(indexPath).trimEnd();
    if (existing) nextContent = `${existing}\n\n${AUTO_INDEX_START}\n${autoIndexContent}\n${AUTO_INDEX_END}\n`;
  }
  if (nextContent === null) {
    nextContent = buildDefaultIndexContent(dirPath, isRoot, autoIndexContent);
  }

  const currentContent = fs.existsSync(indexPath) ? readText(indexPath) : "";
  if (currentContent !== nextContent) {
    fs.writeFileSync(indexPath, nextContent, "utf-8");
    const relPath = path.relative(path.dirname(dirPath), indexPath);
    console.log(`  📄 已更新索引: ${relPath}`);
  }
}

function regenerateAllIndexes(dirPath, isRoot = true) {
  if (!fs.existsSync(dirPath) || pathHasIgnoredSegment(dirPath)) return;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const subdirs = entries.filter(
    (entry) =>
      entry.isDirectory() &&
      !shouldIgnoreEntry(entry.name) &&
      isRealContentDir(path.join(dirPath, entry.name)),
  );

  // 深度优先：先修正子目录索引
  for (const subdir of subdirs) {
    regenerateAllIndexes(path.join(dirPath, subdir.name), false);
  }

  const items = collectIndexItems(dirPath);
  if (items.length === 0 && !isRoot) return;
  writeIndexFile(dirPath, isRoot);
}

// 先校验所有路径，再写入有变化的文件。索引自底向上更新，避免反复写入触发热重载。
function run() {
  if (!fs.existsSync(SRC_DIR)) throw new Error(`笔记源目录不存在：${SRC_DIR}`);
  regenerateAllIndexes(SRC_DIR);
  const files = getAllMdFiles(SRC_DIR);
  const resolver = new WikiLinkResolver(SRC_DIR, files);
  const targets = new Map();
  for (const file of files) {
    const relative = path.relative(SRC_DIR, file);
    const output = cleanOutputRelPath(relative);
    if (output.split(path.sep).some(part => !part || /^\.+$/.test(part))) {
      throw new Error(`笔记路径无效：${relative}`);
    }
    const dest = path.join(DEST_DIR, output);
    if (targets.has(dest)) throw new Error(`去掉空格后笔记重名：${relative} 和 ${targets.get(dest)}`);
    targets.set(dest, relative);
  }

  const images = syncPublicImages();
  // 仅移除由脚本生成、且在源目录中已不存在的笔记，保留其他文件。
  for (const file of getAllMdFiles(DEST_DIR)) {
    if (!targets.has(file) && /^---\r?\norder: \d+\r?\ntitle: "/.test(readText(file))) fs.unlinkSync(file);
  }

  let changed = 0;
  const entries = [...targets].sort(([a], [b]) =>
    Number(isIndexFileName(a)) - Number(isIndexFileName(b)) || b.length - a.length
  );
  for (const [dest, relative] of entries) {
    const dir = path.dirname(dest);
    fs.mkdirSync(dir, { recursive: true });
    let content = transformContent(readText(path.join(SRC_DIR, relative)), relative, resolver, images);
    if (isIndexFileName(dest)) {
      const list = generateAutoIndexContent(dir, dir === DEST_DIR);
      content = replaceAutoIndexBlock(content, list) ?? content;
    }
    if (fs.existsSync(dest) && readText(dest) === content) continue;
    fs.writeFileSync(dest, content, "utf8");
    changed++;
  }
  console.log(`笔记及目录共 ${files.length} 篇，本次更新 ${changed} 篇。`);
}

function watch() {
  // 同一批改名、图片粘贴和保存事件合并处理。重建映射能同步修正其他笔记的双链。
  console.log("正在监听 Draven_Note/，按 Ctrl+C 停止。");
  let pending;
  chokidar.watch(SRC_DIR, {
    ignored: file => path.relative(SRC_DIR, file).split(path.sep).some(part => part.startsWith(".")),
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 250, pollInterval: 80 },
  }).on("all", (_event, file) => {
    if (!isMarkdownFileName(file) && !file.startsWith(SRC_IMG_DIR + path.sep)) return;
    clearTimeout(pending);
    pending = setTimeout(() => {
      try {
        run();
      } catch (error) {
        console.error(error.message);
      }
    }, 150);
  });
}

run();
if (process.argv.includes("--watch")) watch();
