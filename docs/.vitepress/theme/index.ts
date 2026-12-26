import { h, watch } from 'vue'
import { inBrowser, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import SiteNavigation from '../components/SiteNavigation.vue'
import ReadingTools from '../components/ReadingTools.vue'
import NotFound from '../components/NotFound.vue'
import EfPageHeader from '../components/ui/EfPageHeader.vue'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/outfit'
import '@fontsource-variable/space-grotesk'
import './custom.css'
import './navigation.css'
import './documents.css'
import './figures.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app, router }) {
    app.component('EfPageHeader', EfPageHeader)
    // VitePress 的 404 由路由即时生成，不经过 transformPageData。
    if (inBrowser) watch(() => router.route.data, data => {
      if (data.isNotFound) data.frontmatter = { ...data.frontmatter, navbar: false }
    }, { flush: 'sync' })
  },
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(SiteNavigation),
      'doc-before': () => h(ReadingTools),
      'not-found': () => h(NotFound),
    })
  }
} satisfies Theme
