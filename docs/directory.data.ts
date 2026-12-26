import { createContentLoader } from 'vitepress'
import { notes } from './.vitepress/shared/sections'
import { listArticles } from './.vitepress/lib/articles'

const loader = createContentLoader('notes/**/*.md', {
  transform(pages) {
    const entries = listArticles(pages).sort((a, b) => a.url.localeCompare(b.url, 'zh-CN', { numeric: true }))
    const names = new Set([...notes.map(n => n.name), ...entries.map(e => e.category)])
    return Array.from(names, name => ({
      name,
      items: entries.filter(e => e.category === name)
        .map(({ url, title, group, date }) => ({ url, title, group, date })),
    })).filter(group => group.items.length)
  }
})

export declare const data: Awaited<ReturnType<typeof loader.load>>
export default loader
