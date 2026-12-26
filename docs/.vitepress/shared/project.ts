export const PROJECT_CATEGORY_GROUPS = [
  { category: 'manual', text: '手搓 / 协作项目' },
  { category: 'ai-vibe', text: 'AI Vibe Coding' },
  { category: 'other', text: '其他项目' },
  { category: 'demo', text: 'Demo' },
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
