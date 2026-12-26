import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import type { DefaultTheme } from 'vitepress'
import { generateSidebar } from 'vitepress-sidebar'
import { displayTitle, notes, thoughts } from '../shared/sections'
import { DEFAULT_PROJECT_ORDER, normalizeProjectCategory, PROJECT_CATEGORY_GROUPS } from '../shared/project'

const docs = fileURLToPath(new URL('../../', import.meta.url))

const sections: Record<string, string> = { notes: '学习笔记', thoughts: '我的博客', projects: '项目实战' }

// 文章可以放在没有单独目录页的子文件夹中，导航只链接实际存在的父页。
export function parentLinks(relativePath: string, pages: string[]) {
  const path = relativePath.split('/')
  const folders = path.slice(0, path.at(-1) === 'index.md' ? -2 : -1)
  return folders.flatMap((name, i) => {
    const folder = folders.slice(0, i + 1).join('/') + '/'
    if (!pages.includes(folder + 'index.md')) return []
    return [{ label: i === 0 ? sections[name] || name : displayTitle(name), url: '/' + folder }]
  })
}

function projectGroups(): DefaultTheme.SidebarItem[] {
  const root = join(docs, 'projects')
  const projects = readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const file = join(root, entry.name, 'index.md')
    if (!entry.isDirectory() || !existsSync(file)) return []
    const { data } = matter(readFileSync(file, 'utf8'))
    if (data.draft) return []
    return [{
      text: String(data.title || entry.name),
      link: `/projects/${entry.name}/`,
      category: normalizeProjectCategory(data.category),
      order: Number(data.order ?? DEFAULT_PROJECT_ORDER)
    }]
  }).sort((a, b) => a.order - b.order || a.text.localeCompare(b.text, 'zh-CN'))

  return PROJECT_CATEGORY_GROUPS.flatMap(({ category, text }) => {
    const items = projects.filter(p => p.category === category)
      .map(({ text, link }) => ({ text, link }))
    return items.length ? [{ text, items }] : []
  })
}

function prefixLinks(items: DefaultTheme.SidebarItem[], prefix: string): DefaultTheme.SidebarItem[] {
  return items.map(item => ({
    ...item,
    ...(item.link && { link: prefix + item.link.replace(/^\//, '').replace(/(^|\/)index\.md$/, '$1') }),
    ...(item.items && { items: prefixLinks(item.items, prefix) })
  }))
}

export function buildSidebar(): DefaultTheme.SidebarMulti {
  const sidebar: DefaultTheme.SidebarMulti = {
    '/projects/': [{ text: '项目实战', link: '/projects/', items: projectGroups() }],
  }

  for (const [section, label, categories] of [
    ['notes', '学习笔记', notes], ['thoughts', '我的博客', thoughts]
  ] as const) {
    const base = `/${section}/`
    const links = categories.map(({ name }) => ({ text: name, link: base + name + '/' }))
    sidebar[base] = [{ text: label, link: base, items: links }]
    for (const { link, text } of links) {
      if (!existsSync(join(docs, link))) continue
      const tree = generateSidebar({
        documentRootPath: 'docs' + link,
        useTitleFromFrontmatter: true,
        useFolderTitleFromIndexFile: true,
        useFolderLinkFromIndexFile: true,
        folderLinkNotIncludesFileName: true,
        sortMenusByFrontmatterOrder: true,
        collapsed: true,
      })
      const items = prefixLinks(Array.isArray(tree) ? tree : [tree], link)
      sidebar[link] = [{ text, link, items }]
    }
  }
  return sidebar
}
