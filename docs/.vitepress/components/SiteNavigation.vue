<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { useSidebar, VPNavBarSearch } from 'vitepress/theme-without-fonts'
import { useEventListener, useMediaQuery, useWindowScroll } from '@vueuse/core'
import { ArrowUp, ArrowUpRight, PanelLeftClose, PanelLeftOpen, Rss } from 'lucide-vue-next'
import NavLinks from './NavLinks.vue'
import ThemeToggle from './ThemeToggle.vue'
import EfButton from './ui/EfButton.vue'
import EfMark from './ui/EfMark.vue'

const { hasSidebar } = useSidebar()
const { page } = useData()
const fold = ref(false)
const menu = ref<HTMLDialogElement>()
const opened = ref(false)
const desktop = useMediaQuery('(min-width: 960px)')
const { y } = useWindowScroll()
const showTop = computed(() => y.value > 600)
const compact = computed(() => hasSidebar.value || fold.value)
const github = 'https://github.com/K-zhaochao'
watch([() => page.value.relativePath, desktop], () => menu.value?.close())
function openMenu() {
  menu.value?.showModal()
  opened.value = true
}
function closeOnLink(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a')) menu.value?.close()
}
function focusContent(smooth = false) {
  const content = document.getElementById('VPContent')
  if (!content) return
  content.tabIndex = -1
  content.focus({ preventScroll: true })
  content.addEventListener('blur', () => content.removeAttribute('tabindex'), { once: true })
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: smooth && !reduce ? 'smooth' : 'instant' })
}
useEventListener('keydown', (event: KeyboardEvent) => {
  if (opened.value && (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key === 'k'))) menu.value?.close()
}, { capture: true })
</script>

<template>
  <a class="jump" href="#VPContent" @click.prevent="focusContent()">跳到正文</a>
  <header class="site-nav" :class="{ compact, reading: hasSidebar }">
    <a class="brand" href="/" title="Draven's Blog 首页">
      <svg width="37" height="32" viewBox="0 0 40 34" aria-hidden="true">
        <path fill="currentColor" d="M8 1h21l10 10-5 15-10 7H0l4-12h9l-1.6 4.5h10.1l5.7-4.6 2.9-8.1-4.4-4.2H5.4z" />
        <path fill="currentColor" d="M4.5 12H21l-2.2 6H2.4z" />
      </svg>
      <span>Draven <small>Personal Blog</small></span>
      <span class="brand-compact visually-hidden">Draven 个人博客首页</span>
    </a>
    <VPNavBarSearch />
    <NavLinks class="rail-links" />
    <div class="rail-tools">
      <button v-if="showTop" type="button" class="tool to-top" aria-label="返回顶部" title="返回顶部" @click="focusContent(true)">
        <ArrowUp :size="19" aria-hidden="true" />
      </button>
      <ThemeToggle />
      <a class="tool rss" href="/feed.xml" target="_blank" rel="noopener" aria-label="RSS 订阅" title="RSS 订阅"><Rss :size="18" /></a>
      <button v-if="!hasSidebar" type="button" class="tool fold" :aria-label="fold ? '展开导航' : '收起导航'"
              :title="fold ? '展开导航' : '收起导航'" :aria-expanded="!fold" @click="fold = !fold">
        <component :is="fold ? PanelLeftOpen : PanelLeftClose" :size="18" />
      </button>
    </div>
    <EfButton variant="nav" class="rail-action" :href="github" target="_blank" rel="noopener noreferrer"
              aria-label="Draven 的 GitHub 主页" title="GitHub">
      <template #icon><span class="vpi-social-github"></span></template>
      <span class="nav-label">GitHub</span>
      <template #end><ArrowUpRight :size="14" class="nav-label" /></template>
    </EfButton>
    <a href="/" class="rail-foot" aria-label="K-zhaochao 博客首页">
      <img src="/avatar.webp" width="26" height="26" alt="" />
      <span>K-zhaochao</span>
    </a>
    <button class="tool show-menu" aria-label="打开导航菜单" aria-controls="nav-screen" :aria-expanded="opened"
            type="button" @click="openMenu"><EfMark name="menu" :size="21" /></button>
  </header>
  <dialog ref="menu" id="nav-screen" class="nav-screen" aria-label="站点导航" @close="opened = false" @click="closeOnLink">
    <header>
      <span>导航</span>
      <a class="tool" href="/feed.xml" target="_blank" rel="noopener" aria-label="RSS 订阅"><Rss :size="18" /></a>
      <button type="button" class="tool" aria-label="关闭导航菜单" autofocus @click="menu?.close()">
        <EfMark name="close" :size="22" />
      </button>
    </header>
    <NavLinks mobile />
    <EfButton variant="nav" :href="github" target="_blank" rel="noopener noreferrer">GitHub 主页</EfButton>
  </dialog>
</template>
