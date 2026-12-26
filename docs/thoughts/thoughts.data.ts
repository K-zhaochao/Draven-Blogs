import { createContentLoader } from 'vitepress'
import { listArticles, recentFirst } from '../.vitepress/lib/articles'

const loader = createContentLoader('thoughts/**/*.md', {
  transform(pages) {
    return listArticles(pages)
      .sort((a, b) => a.order - b.order || recentFirst(a, b))
      .map(({ url, title, category, tags, date }) => ({ url, title, category, tags, date }))
  }
})

export declare const data: Awaited<ReturnType<typeof loader.load>>
export default loader
