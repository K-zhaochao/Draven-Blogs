import { renderFigure } from './figures'
import type MarkdownIt from 'markdown-it'
import taskLists from 'markdown-it-task-lists'
import { displayTitle } from '../shared/sections'

export function configureMarkdown(md: MarkdownIt) {
  md.use(taskLists)

  // 无脚本时链接仍可直接打开原图。已经是链接的图片保留作者设置的跳转。
  const renderImage = md.renderer.rules.image!
  md.renderer.rules.image = (tokens, index, options, env, self) => {
    const token = tokens[index]
    const source = token.attrGet('src') || ''
    if (token.meta?.linkedFigure) return `<span v-pre>${md.utils.escapeHtml(token.meta.caption)}</span>`
    if (token.meta?.figure) return renderFigure(md, source, token.meta.caption, token.meta.compact, env.labAnchors ??= new Set())
    const image = renderImage(tokens, index, options, env, self)
    if (!token.meta?.zoom) return image
    const url = md.utils.escapeHtml(source)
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
      const heading = state.tokens.findIndex(token => token.type === 'heading_close' && token.tag === 'h1')
      if (heading >= 0) {
        start.content += '<EfPageHeader latin="Notes">'
        const close = new state.Token('html_block', '', 0)
        close.content = '</EfPageHeader>'
        state.tokens.splice(heading + 1, 0, close)
      }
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
    for (const [index, token] of state.tokens.entries()) {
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
        count++
        if (src.startsWith('/Draven_Note_Images/')) {
          const open = state.tokens[index - 1]
          const close = state.tokens[index + 1]
          const paragraph = open?.type === 'paragraph_open' && close?.type === 'paragraph_close'
          // figure 不能放在 p 内，否则浏览器修正 HTML 后会导致 Vue 水合失败。
          if (paragraph && !linked) open.tag = close.tag = 'div'
          const caption = child.content && child.content !== 'img'
            ? child.content : `${headings.filter(Boolean).join(' · ') || '笔记'}，图 ${count}`
          child.meta = { figure: true, caption, compact: !paragraph, linkedFigure: linked }
          continue
        }
        child.meta = { zoom: src.startsWith('/uploads/') && !linked && !child.attrGet('class')?.includes('no-zoom') }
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
