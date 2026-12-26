// 验证最终 HTML，补上 Markdown 死链检查覆盖不到的 Vue 组件链接和 public 图片。
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DomUtils, parseDocument, Parser } from 'htmlparser2'

const root = fileURLToPath(new URL('../docs/.vitepress/dist/', import.meta.url))
const files = new Set(readdirSync(root, { recursive: true }).map(file => '/' + file.replaceAll('\\', '/')))
const pages = new Map()
const issues = new Set()
const targets = new Set()
const images = new Set()
const originals = new Set()
const figures = new Set()
const missingFigures = new Set()
let illustrations = 0
const links = []
const canonicalUrls = new Set()
const robots = readFileSync(join(root, 'robots.txt'), 'utf8')
const sitemapUrl = robots.match(/^Sitemap:\s*(\S+)/im)?.[1]
if (!sitemapUrl) throw new Error('robots.txt 未声明站点地图')
const base = new URL(sitemapUrl).origin
if (sitemapUrl !== base + '/sitemap.xml') issues.add('robots.txt 中的站点地图地址与输出路径不一致')

for (const file of files) {
  if (!file.endsWith('.html') || file.startsWith('/admin/')) continue
  const ids = new Set()
  const references = new Map()
  pages.set(file, ids)
  let headings = 0
  let mainRegions = 0
  let canonical = 0
  const parser = new Parser({
    onopentag(tag, attrs) {
      if (attrs.id) {
        if (ids.has(attrs.id)) issues.add(`${file} 出现重复锚点：${attrs.id}`)
        ids.add(attrs.id)
      }
      if (tag === 'h1') headings++
      if (tag === 'main') mainRegions++
      // 页签、折叠行与导航在静态 HTML 中就应当关联到正确的面板或标签。
      for (const attr of ['aria-controls', 'aria-labelledby', 'aria-describedby']) {
        if (!attrs[attr]) continue
        for (const id of attrs[attr].trim().split(/\s+/)) references.set(id, attr)
      }
      if (tag === 'link' && attrs.rel === 'canonical') {
        canonical++
        const expected = new URL(file.replace(/\/index\.html$/, '/'), base).href
        if (attrs.href !== expected) issues.add(`${file} 规范网址应为 ${expected}`)
        if (canonicalUrls.has(attrs.href)) issues.add(`${file} 与其他页面共用规范网址：${attrs.href}`)
        canonicalUrls.add(attrs.href)
      }
      if (tag === 'img' && attrs.alt == null) issues.add(`${file} 图片缺少 alt 属性：${attrs.src}`)
      if (tag === 'figure' && attrs['data-figure'] === '') missingFigures.add(file)
      if (tag === 'figure' && attrs['data-figure']) {
        illustrations++
        figures.add(attrs['data-figure'])
      }
      // 原图只能以可点击的链接出现。懒加载、缩略图和预取仍会消耗流量。
      if (tag !== 'a' && [attrs.src, attrs.srcset, attrs.href, attrs.poster, attrs.style, attrs.imagesrcset]
        .some(value => value && /\/(Draven_Note_Images|note-previews)\//.test(value))) {
        issues.add(`${file} 的 <${tag}> 会提前请求笔记图片`)
      }
      const link = ['img', 'script', 'source'].includes(tag) ? attrs.src
        : ['a', 'link'].includes(tag) ? attrs.href : null
      if (link == null) return
      try {
        const url = new URL(link, base + file)
        if (url.origin !== base) return
        const path = decodeURIComponent(url.pathname)
        const target = path.endsWith('/') ? path + 'index.html' : path
        if (tag === 'a' && target.startsWith('/Draven_Note_Images/')) {
          originals.add(target)
          if (attrs.class === 'note-illustration' && !attrs['data-caption']) issues.add(`${file} 的原图按钮缺少说明`)
        }
        targets.add(target)
        if (tag === 'img') images.add(target)
        links.push({ file, target, hash: decodeURIComponent(url.hash.slice(1)) })
      } catch {
        issues.add(`${file} 无效地址：${link}`)
      }
    }
  })
  parser.end(readFileSync(join(root, file), 'utf8'))
  for (const [id, attr] of references) {
    if (!ids.has(id)) issues.add(`${file} 的 ${attr} 指向不存在的元素 #${id}`)
  }
  if (mainRegions !== 1) issues.add(`${file} 有 ${mainRegions} 个 main 区域`)
  if (headings !== 1) issues.add(`${file} 有 ${headings} 个一级标题`)
  if (file !== '/404.html' && canonical !== 1) issues.add(`${file} 有 ${canonical} 个规范网址`)
}

if (!pages.has('/index.html')) issues.add('未生成首页')
function xmlValues(file, tag) {
  const doc = parseDocument(readFileSync(join(root, file), 'utf8'), { xmlMode: true })
  return DomUtils.getElementsByTagName(tag, doc).map(node => DomUtils.textContent(node).trim())
}

const sitemap = new Set(xmlValues('sitemap.xml', 'loc'))
for (const url of canonicalUrls) {
  if (!sitemap.has(url)) issues.add(`站点地图缺少 ${url}`)
}
for (const url of sitemap) {
  if (!canonicalUrls.has(url)) issues.add(`站点地图包含未知页面 ${url}`)
}
const entries = xmlValues('feed.xml', 'guid')
if (entries.length > 20) issues.add('RSS 条目数超过 20 篇')
if (!entries.length && [...pages.keys()].some(file => file.startsWith('/notes/') && !file.endsWith('/index.html'))) {
  issues.add('站内有学习笔记，但 RSS 为空')
}
if (entries.length !== new Set(entries).size) issues.add('RSS 中存在重复的文章')
for (const url of entries) {
  if (!canonicalUrls.has(url)) issues.add(`RSS 包含未知页面 ${url}`)
}

for (const { file, target, hash } of links) {
  if (!files.has(target)) issues.add(`${file} 找不到 ${target}`)
  else if (hash && pages.has(target) && !pages.get(target).has(hash)) {
    issues.add(`${file} 找不到 ${target}#${hash}`)
  }
}
if (issues.size) {
  for (const issue of issues) console.error(issue)
  process.exitCode = 1
} else {
  console.log(`已检查 ${pages.size} 个页面、${targets.size} 个站内地址（含 ${images.size} 张内嵌本地图片）。`)
  console.log(`笔记使用 ${illustrations} 处图解（${figures.size} 份不同内容），${originals.size} 个原图地址均可访问。`)
  if (missingFigures.size) console.warn('以下页面有新图片尚未补写图解，仅提供原图按钮：', ...missingFigures)
}
