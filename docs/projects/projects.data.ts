import { createContentLoader } from 'vitepress'
import sanitizeHtml from 'sanitize-html'
import { websiteLink } from '../.vitepress/shared/links'
import {
  DEFAULT_PROJECT_ORDER,
  githubLink,
  normalizeProjectCategory,
  type Project,
} from '../.vitepress/shared/project'

function sanitizeProjectHtml(html?: string): string {
  if (!html) return ''

  return sanitizeHtml(html, {
    allowedTags: [
      'address', 'article', 'aside', 'blockquote', 'br', 'caption', 'code',
      'col', 'colgroup', 'dd', 'details', 'div', 'dl', 'dt', 'em', 'figcaption',
      'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'img', 'kbd', 'li',
      'mark', 'ol', 'p', 'pre', 's', 'section', 'small', 'span', 'strong',
      'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead',
      'tr', 'ul', 'a',
    ],
    allowedAttributes: {
      '*': ['class', 'id', 'aria-label', 'title'],
      a: ['href', 'name', 'target', 'rel', 'class', 'id', 'aria-label', 'title'],
      img: ['src', 'alt', 'width', 'height', 'loading', 'class', 'id', 'title'],
      p: ['align', 'class', 'id'],
      table: ['class', 'id'],
      th: ['align', 'colspan', 'rowspan', 'class', 'id'],
      td: ['align', 'colspan', 'rowspan', 'width', 'class', 'id'],
      code: ['class'],
      pre: ['class'],
      span: ['class', 'aria-hidden'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', {
        rel: 'noopener noreferrer',
      }, true),
      img: sanitizeHtml.simpleTransform('img', {
        loading: 'lazy',
      }, true),
    },
  })
}

const loader = createContentLoader('projects/*/index.md', {
  render: true,
  // 预览只带手写导读，仓库 README 留在项目详情页。
  excerpt: '<!-- @sync-readme:start -->',
  transform(pages): Project[] {
    return pages.filter(p => !p.frontmatter.draft).map(({ url, frontmatter: fm, html, excerpt }) => ({
      url,
      slug: url.split('/')[2],
      title: String(fm.title || '未命名项目'),
      category: normalizeProjectCategory(fm.category),
      status: fm.status,
      techStack: Array.isArray(fm.techStack) ? fm.techStack : [],
      stars: Number(fm.stars) || 0,
      lastPush: fm.lastPush ? String(fm.lastPush).slice(0, 10) : '',
      description: fm.description,
      githubUrl: githubLink(fm.github),
      websiteUrl: websiteLink(fm.websiteUrl),
      language: fm.language,
      order: Number(fm.order ?? DEFAULT_PROJECT_ORDER),
      contentHtml: sanitizeProjectHtml(excerpt || html),
    })).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'zh-CN'))
  }
})

export declare const data: Project[]
export default loader
