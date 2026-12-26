export const PROJECT_CATEGORY_GROUPS = [
  { category: 'sites', text: '网站与应用' },
  { category: 'tools', text: '开发与工具' },
  { category: 'learning', text: '学习与题库' },
  { category: 'backend', text: '后端实战' },
  { category: 'guides', text: '专题指南' },
  { category: 'other', text: '其他项目' },
] as const

export type ProjectCategory = typeof PROJECT_CATEGORY_GROUPS[number]['category']
export const DEFAULT_PROJECT_ORDER = 99

export interface Project {
  title: string
  slug: string
  url: string
  category: ProjectCategory
  status?: string
  techStack: string[]
  stars: number
  lastPush?: string
  description?: string
  githubUrl?: string
  websiteUrl?: string
  language?: string
  order: number
  contentHtml: string
}

export function normalizeProjectCategory(category?: string): ProjectCategory {
  return PROJECT_CATEGORY_GROUPS.find(group => group.category === category)?.category ?? 'other'
}

export function githubLink(repository?: string): string {
  return repository && /^[\w.-]+\/[\w.-]+$/.test(repository) ? 'https://github.com/' + repository : ''
}
