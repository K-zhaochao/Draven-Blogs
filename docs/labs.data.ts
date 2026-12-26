import MarkdownIt from 'markdown-it'
import { createContentLoader } from 'vitepress'
import { displayTitle, notes } from './.vitepress/shared/sections'
import { listLabs } from './.vitepress/lib/figures'

const md = new MarkdownIt()
const loader = createContentLoader('notes/**/*.md', {
  includeSrc: true,
  transform(pages) {
    const seen = new Set<string>()
    const entries = pages.filter(p => !p.frontmatter.draft)
      .sort((a, b) => a.url.localeCompare(b.url, 'zh-CN', { numeric: true }))
      .flatMap(({ url, src, frontmatter }) => {
        const category = url.split('/')[2]
        const note = displayTitle(frontmatter.title || category)
        return listLabs(md, src || '').flatMap(({ id, title, lab }) => {
          if (seen.has(id)) return []
          seen.add(id)
          return [{ category, note, title, lab, url: url + '#lab-' + lab }]
        })
      })
    const categories = new Set([...notes.map(n => n.name), ...entries.map(e => e.category)])
    return Array.from(categories, name => ({ name, items: entries.filter(e => e.category === name) }))
      .filter(g => g.items.length)
  }
})

export declare const data: Awaited<ReturnType<typeof loader.load>>
export default loader
