import { createContentLoader } from 'vitepress'
import { listArticles, recentFirst } from './.vitepress/lib/articles'
import { displayTitle, notes } from './.vitepress/shared/sections'
import { DEFAULT_PROJECT_ORDER } from './.vitepress/shared/project'

const loader = createContentLoader(['notes/**/*.md', 'thoughts/**/*.md', 'projects/*/index.md'], {
  transform(pages) {
    const articles = listArticles(pages)
    const categories = notes.map(({ name, description }) => ({
      name, description, count: articles.filter(a => a.category === name && a.section === 'notes').length
    }))
    const noteCount = articles.filter(a => a.section === 'notes').length
    const recent = articles.sort(recentFirst).slice(0, 24).map(article => {
      const { url, category, date, section } = article
      const title = section === 'notes' ? displayTitle(article.title) : article.title
      const folder = article.group.split(' / ').at(-1)?.replace(/\[.*?\]$/, '')
      const group = folder && title.startsWith(folder) ? '' : folder || (section === 'notes' && category !== '其他' ? category : '')
      return { url, title, group, category, date }
    })
    // 首页只传递项目摘要，避免把所有项目的 README 一并打包。
    const catalog = pages.filter(page => page.url.startsWith('/projects/') && !page.frontmatter.draft)
    const projects = catalog
      .sort((a, b) => (a.frontmatter.order ?? DEFAULT_PROJECT_ORDER) - (b.frontmatter.order ?? DEFAULT_PROJECT_ORDER))
      .slice(0, 4)
      .map(({ url, frontmatter: fm }) => ({
        url, title: fm.title, language: fm.language, status: fm.status
      }))
    return { categories, recent, noteCount, projects, projectCount: catalog.length }
  }
})

export declare const data: Awaited<ReturnType<typeof loader.load>>
export default loader
