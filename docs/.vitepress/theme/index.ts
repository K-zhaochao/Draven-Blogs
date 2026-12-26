import { h } from 'vue'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import ThemeToggle from '../components/ThemeToggle.vue'
import ReadingTools from '../components/ReadingTools.vue'
import NotFound from '../components/NotFound.vue'
import './custom.css'
import './figures.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-content-after': () => h(ThemeToggle),
      'doc-before': () => h(ReadingTools),
      'not-found': () => h(NotFound),
    })
  }
} satisfies Theme
