import { existsSync, readFileSync } from 'node:fs'
import type MarkdownIt from 'markdown-it'
import taskLists from 'markdown-it-task-lists'
import { displayTitle } from '../shared/sections'

type ImageInfo = { width: number, height: number, preview?: string }
const manifest = new URL('../note-images.json', import.meta.url)
const images: Record<string, ImageInfo> = process.env.NODE_ENV === 'production' && existsSync(manifest)
  ? JSON.parse(readFileSync(manifest, 'utf8')) : {}

export function configureMarkdown(md: MarkdownIt) {
  md.use(taskLists)

  // 无脚本时链接仍可直接打开原图。已经是链接的图片保留作者设置的跳转。
  const renderImage = md.renderer.rules.image!
  md.renderer.rules.image = (tokens, index, options, env, self) => {
    const token = tokens[index]
    const source = token.attrGet('src') || ''
    const image = renderImage(tokens, index, options, env, self)
    if (!token.meta?.zoom) return image
    const url = md.utils.escapeHtml(token.meta.original || source)
    return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="note-illustration" title="放大图片">${image}</a>`
  }

  // 部分导入的旧笔记没有一级标题，或将每节都写成一级标题。保留原文和锚点。
  md.core.ruler.after('block', 'article-headings', state => {
    const { relativePath, frontmatter } = state.env
    if (frontmatter?.pageClass === 'note-directory') {
      const start = new state.Token('html_block', '', 0)
      const end = new state.Token('html_block', '', 0)
      start.content = '<main>'
      end.content = '</main>'
      state.tokens.unshift(start)
      state.tokens.push(end)
    }
    if (!/^(notes|thoughts|projects)\//.test(relativePath) || frontmatter?.layout === 'page') return
    const tokens = state.tokens
    const hasTitle = tokens.some(t => t.type === 'heading_open' && t.tag === 'h1')
    if (!hasTitle && frontmatter?.title) {
      const title = new state.Token('inline', '', 0)
      title.content = displayTitle(frontmatter.title)
      title.children = []
      tokens.unshift(new state.Token('heading_open', 'h1', 1), title, new state.Token('heading_close', 'h1', -1))
    }

    const levels = [0]
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]
      if (token.type !== 'heading_open') continue
      const level = Number(token.tag[1])
      while (levels.length > 2 && level <= levels.at(-1)!) levels.pop()
      const tag = 'h' + Math.min(levels.length, 6)
      token.tag = tokens[i + 2].tag = tag
      levels.push(level)
    }
  })

  md.core.ruler.push('article-images', state => {
    const headings: string[] = []
    let count = 0
    let level = 0
    const topics: string[] = []
    for (const token of state.tokens) {
      if (token.type === 'heading_open') level = Number(token.tag[1])
      if (token.type === 'heading_close') level = 0
      if (!token.children) continue
      if (level) {
        const heading = displayTitle(token.children
          .filter(t => t.type === 'text' || t.type === 'code_inline')
          .map(t => t.content).join(''))
        headings.length = level - 1
        headings.push(heading)
        if (level > 1 && heading.length >= 3 && heading.length <= 34 &&
            !/^(题目|练习)[一二三四五六七八九十\d]+$|^(代码实现|需求分析|注意事项|解决方案|常见问题|总结|举例说明)$/.test(heading)
            && !topics.includes(heading)) topics.push(heading)
      }
      let linked = false
      for (const child of token.children) {
        if (child.type === 'link_open') linked = true
        if (child.type === 'link_close') linked = false
        if (child.type !== 'image') continue
        const src = child.attrGet('src') || ''
        const local = /^\/(?:Draven_Note_Images|uploads)\//.test(src)
        const info = local ? images[md.utils.lib.mdurl.decode(src)] : undefined
        child.meta = { zoom: local && !linked && !child.attrGet('class')?.includes('no-zoom'), original: src }
        if (info) {
          child.attrSet('width', String(info.width))
          child.attrSet('height', String(info.height))
          if (info.preview) {
            child.attrSet('src', info.preview)
          }
        }
        count++
        if (count > 1 || (token.map?.[0] ?? 0) > 16) child.attrSet('loading', 'lazy')
        child.attrSet('decoding', 'async')
        if (!child.content || child.content === 'img') {
          const alt = new state.Token('text', '', 0)
          alt.content = `${headings.filter(Boolean).join(' · ') || '笔记'}，图 ${count}`
          child.children = [alt]
        }
      }
    }
    const { frontmatter: fm, relativePath } = state.env
    if (fm && !fm.description && relativePath?.startsWith('notes/')) {
      const category = relativePath.split('/').slice(1, -1).map(displayTitle).join(' · ')
      const title = displayTitle(fm.title || topics[0] || '学习笔记')
      const section = [...new Set([category, title].filter(Boolean))].join(' · ')
      const details = topics.filter(t => t !== title).slice(0, 4).join('、')
      fm.description = `${section}。Draven 的学习笔记${details ? '，包括' + details : ''}。`
    }
  })
}
