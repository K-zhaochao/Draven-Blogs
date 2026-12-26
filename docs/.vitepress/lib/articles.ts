import type { ContentData } from 'vitepress'
import { dateLabel, lastUpdate } from './history'
import { displayTitle } from '../shared/sections'

/** 统一处理子目录、根目录文章及列表排序，目录自身不算文章。 */
export function listArticles(pages: ContentData[]) {
  return pages.flatMap(({ url, frontmatter: fm }) => {
    if (url.endsWith('/') || fm.draft) return []
    const [section, ...path] = url.slice(1).split('/')
    const category = path.length > 1 ? path[0] : '其他'
    const title = String(fm.title || path.at(-1)?.replace(/\.html$/, ''))
    const group = path.slice(1, -1).map(displayTitle).join(' / ')
    const time = lastUpdate(url)
    const tags: string[] = Array.isArray(fm.tags) ? fm.tags.map(String) : []
    return [{ url, title, section, group, category, tags, time, date: dateLabel(time), order: Number(fm.order ?? Infinity) }]
  })
}

type Article = ReturnType<typeof listArticles>[number]

export function recentFirst(a: Article, b: Article) {
  return (b.time || 0) - (a.time || 0) || a.url.localeCompare(b.url, 'zh-CN', { numeric: true })
}
