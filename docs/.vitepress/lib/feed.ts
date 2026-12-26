import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { PageData } from 'vitepress'
import { displayTitle } from '../shared/sections'

const xml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// 和页面共享规范网址、内容摘要及源文件日期，避免重复读取和解析全部 Markdown。
export function createFeed(origin: string, title: string, description: string) {
  const posts = new Map<string, { updated: number, item: string }>()
  return {
    add(url: string, page: PageData) {
      const path = page.relativePath.split('/')
      const category = path.length > 2 ? path[1] : path[0] === 'notes' ? '学习笔记' : '我的博客'
      const group = path.slice(1, -1).map(displayTitle)
      const name = path[0] === 'notes' ? displayTitle(page.title) : page.title
      const heading = [...new Set([...group, name].filter(Boolean))].join(' · ')
      const updated = page.lastUpdated || 0
      posts.set(url, {
        updated,
        item: [
          '<item>',
          `<title>${xml(heading)}</title>`,
          `<link>${xml(url)}</link>`,
          `<guid isPermaLink="true">${xml(url)}</guid>`,
          `<description>${xml(page.description)}</description>`,
          `<category>${xml(category)}</category>`,
          updated ? `<pubDate>${new Date(updated).toUTCString()}</pubDate>` : '',
          '</item>'
        ].filter(Boolean).join('\n')
      })
    },
    async write(outDir: string) {
      const latest = [...posts.entries()].sort(([a, x], [b, y]) =>
        y.updated - x.updated || decodeURI(a).localeCompare(decodeURI(b), 'zh-CN', { numeric: true })
      ).slice(0, 20)
      const rss = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
        `<title>${xml(title)}</title>`,
        `<link>${origin}/</link>`,
        `<atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml" />`,
        `<description>${xml(description)}</description>`,
        '<language>zh-CN</language>',
        ...latest.map(([, post]) => post.item),
        '</channel></rss>',
        ''
      ].join('\n')
      await writeFile(join(outDir, 'feed.xml'), rss)
    }
  }
}
