import { defineConfig, type HeadConfig } from 'vitepress'
import { transformerStyleToClass } from '@shikijs/transformers'
import { buildSidebar, parentLinks } from './lib/sidebar'
import { configureMarkdown } from './lib/markdown'
import { lastUpdate } from './lib/history'
import { createFeed } from './lib/feed'
import { notes, thoughts } from './shared/sections'

const origin = 'https://matehub.top'
const title = "Draven's Blog"
const description = 'Draven 的个人博客，记录 Java 后端开发、学习笔记、项目实践与生活思考。'
// 构建时复用高亮样式，长代码片段不用对每个单词都重复两套行内颜色。
const codeStyles = transformerStyleToClass({ classPrefix: 'sh-' })
const production = process.env.NODE_ENV === 'production'
const feed = createFeed(origin, title, description)

export default defineConfig({
  lang: 'zh-CN',
  title,
  description,
  appearance: true,
  // 大型代码笔记只在访问时下载，避免侧栏出现时同时预取几十篇。
  router: { prefetchLinks: false },
  ignoreDeadLinks: false,
  vite: {
    plugins: [{
      // VitePress 1.6.4 在页面卸载后仍可能执行最后一次滚动回调。
      // 仅保护默认主题的目录标记，升级 VitePress 后可移除。
      name: 'guard-unmounted-outline',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/vitepress/dist/client/theme-default/composables/outline.js')) return
        return code.replace('function activateLink(hash) {',
          'function activateLink(hash) { if (!container.value || !marker.value) return;')
      },
    }],
  },

  head: [
    ['link', { rel: 'icon', type: 'image/webp', href: '/avatar.webp' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
    ['meta', { name: 'author', content: 'Draven' }],
    ['meta', { property: 'og:site_name', content: title }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:image', content: origin + '/sunset.webp' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],
  sitemap: {
    hostname: origin,
    transformItems: items => items.map(item => ({ ...item, lastmod: lastUpdate(item.url) })),
  },
  transformPageData(page, { siteConfig }) {
    const { frontmatter: fm, relativePath } = page
    const url = new URL(relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html'), origin).href
    const article = /^(notes|thoughts)\//.test(relativePath) && !relativePath.endsWith('/index.md')
    if (fm.layout !== 'page') fm.breadcrumbs = parentLinks(relativePath, siteConfig.pages)
    if (fm.lastUpdated !== false) {
      page.lastUpdated = fm.lastUpdated instanceof Date ? +fm.lastUpdated : lastUpdate(relativePath)
    }
    if (!page.description) page.description = page.title ? page.title + ' · ' + description : description
    if (production && article && !fm.draft) feed.add(url, page)
    fm.head = [
      ...(fm.head || []),
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: page.title || title }],
      ['meta', { property: 'og:description', content: page.description }],
      ['meta', { property: 'og:type', content: article ? 'article' : 'website' }],
    ]
    if (article && page.lastUpdated) {
      fm.head.push(['meta', { property: 'article:modified_time', content: new Date(page.lastUpdated).toISOString() }])
    }
  },
  buildEnd: config => feed.write(config.outDir),
  transformHead({ page }) {
    const head: HeadConfig[] = [
      ['link', { rel: 'alternate', type: 'application/rss+xml', title, href: '/feed.xml' }]
    ]
    if (page === '404.md') head.push(['meta', { name: 'robots', content: 'noindex' }])
    if (page === 'index.md') {
      // VitePress 已在文档头应用用户偏好，仅预载当前主题和屏宽实际使用的首图。
      head.push(['script', {}, `{
        const link = document.createElement('link')
        link.rel = 'preload'
        link.as = 'image'
        link.fetchPriority = 'high'
        link.href = (document.documentElement.classList.contains('dark') ? '/moonlight' : '/sunset')
          + (matchMedia('(max-width: 1024px)').matches ? '-small' : '') + '.webp'
        document.head.appendChild(link)
      }`])
    }
    const css = codeStyles.getCSS()
    if (css) head.push(['style', { id: 'code-colors' }, css])
    return head
  },
  transformHtml(html, _file, { page }) {
    // VitePress 的 404 仅在客户端渲染，脚本被禁用时仍给读者返程入口。
    if (page === '404.md') return html.replace('<body>', '<body><noscript><main><h1>没有找到这个页面</h1><a href="/">返回首页</a> · <a href="/notes/">浏览笔记</a></main></noscript>')
  },
  markdown: {
    config: configureMarkdown,
    theme: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    codeTransformers: production ? [
      {
        name: 'skip-empty-code-styles',
        tokens(lines) {
          for (const line of lines) {
            for (const token of line) {
              if (token.htmlStyle && !Object.keys(token.htmlStyle).length) delete token.htmlStyle
            }
          }
        },
      },
      codeStyles,
    ] : [],
    codeCopyButtonTitle: '复制代码',
    externalLinks: { target: '_blank', rel: 'noopener noreferrer' },
  },
  themeConfig: {
    logo: { src: '/avatar.webp', alt: '', width: 36, height: 36 },
    nav: [
      { text: '首页', link: '/' },
      {
        text: '学习笔记', activeMatch: '^/(notes|labs)/',
        items: [
          { text: '全部笔记', link: '/notes/' },
          { text: '互动演示', link: '/labs/' },
          ...notes.map(({ name }) => ({ text: name, link: `/notes/${name}/` }))
        ],
      },
      { text: '项目实战', link: '/projects/', activeMatch: '^/projects/' },
      {
        text: '我的博客', activeMatch: '^/thoughts/',
        items: [
          { text: '全部文章', link: '/thoughts/' },
          ...thoughts.map(({ name }) => ({ text: name, link: `/thoughts/${name}/` }))
        ]
      },
      { text: '友链', link: '/friends/' },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/K-zhaochao', ariaLabel: 'Draven 的 GitHub 主页' }],
    search: {
      provider: 'local',
      options: {
        // 将连续汉字按相邻两字分词，索引和查询用同一规则，支持句中关键词。
        miniSearch: {
          options: {
            tokenize: (text: string) => (text.match(/[\u3400-\u9fff]+|[a-zA-Z0-9_]+/g) || []).flatMap(word =>
              word.length < 3 || !/[\u3400-\u9fff]/.test(word)
                ? [word] : Array.from({ length: word.length - 1 }, (_, i) => word.slice(i, i + 2))
            )
          },
          searchOptions: { combineWith: 'AND', fuzzy: false, prefix: true }
        },
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索全站（Ctrl + K 或 ⌘ + K）' },
          modal: {
            displayDetails: '显示详细内容', resetButtonTitle: '清除搜索', backButtonTitle: '返回',
            noResultsText: '没有找到相关内容',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },
    sidebar: buildSidebar(),
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: {
      text: '最后更新',
      formatOptions: { dateStyle: 'long', timeZone: 'Asia/Shanghai', forceLocale: true }
    },
    outline: { label: '本页目录', level: [2, 4] },
    skipToContentLabel: '跳到正文',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '外观',
    darkModeSwitchTitle: '切换到深色主题',
    lightModeSwitchTitle: '切换到浅色主题',
    footer: {
      message: 'Released under the MIT License.' + (production
        ? ' · <a href="/feed.xml" target="_blank" rel="noopener noreferrer">RSS 订阅</a>' : ''),
      copyright: 'Copyright © 2026-present Draven · <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">黔ICP备2025056580号</a><br><a href="https://beian.mps.gov.cn/#/query/webSearch?code=52052302000396" rel="noopener noreferrer" target="_blank"><img src="/gongan.png" alt="" width="16" height="17" loading="lazy">贵公网安备52052302000396号</a>'
    }
  }
})
