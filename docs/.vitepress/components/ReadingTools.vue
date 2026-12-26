<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { useEventListener, useWindowScroll } from '@vueuse/core'
import { ArrowUp, ChevronRight, ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-vue-next'
import { githubLink } from '../shared/project'
import { useFigures } from './useFigures'
import { websiteLink } from '../shared/links'

const { page } = useData()
const projectLinks = computed(() => {
  if (!page.value.relativePath.startsWith('projects/')) return []
  const { github, websiteUrl } = page.value.frontmatter
  return [
    { name: 'GitHub', url: githubLink(github) },
    { name: '访问网站', url: websiteLink(websiteUrl) },
  ].filter(link => link.url)
})
const { y } = useWindowScroll()
const crumbs = computed<{ url: string, label: string }[]>(() => page.value.frontmatter.breadcrumbs || [])

const dialog = ref<HTMLDialogElement>()
const current = ref<{ src: string, alt: string }>()
const expanded = ref(false)
const failed = ref(false)
const loading = ref(false)
const article = ref<HTMLElement>()

const labs = useFigures(article)
const FigureLab = defineAsyncComponent(() => import('./FigureLab.vue'))

async function openImage(e: MouseEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !(e.target instanceof Element)) return
  const link = e.target.closest<HTMLAnchorElement>('a.note-illustration')
  const img = link?.querySelector('img')
  if (!link || !dialog.value?.showModal) return
  e.preventDefault()
  link.focus({ preventScroll: true })
  current.value = { src: link.href, alt: link.dataset.caption || img?.alt || '笔记插图' }
  loading.value = true
  failed.value = expanded.value = false
  await nextTick()
  dialog.value?.showModal()
}

function backToTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })
  document.querySelector<HTMLElement>('.vp-doc h1')?.focus({ preventScroll: true })
}

onMounted(() => {
  article.value = document.querySelector<HTMLElement>('.VPDoc main') || undefined
  // 文章导航与站点页脚分开，读屏器只把站点页脚识别为 contentinfo。
  const footer = document.querySelector('.VPDocFooter')
  footer?.setAttribute('role', 'group')
  const update = footer?.querySelector('.edit-info')
  update?.setAttribute('role', 'region')
  update?.setAttribute('aria-label', '文章更新信息')
})
useEventListener(article, 'click', openImage)
watch(() => page.value.relativePath, () => dialog.value?.close())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <nav v-if="crumbs.length" aria-label="上级目录" class="breadcrumbs">
    <template v-for="(crumb, index) in crumbs" :key="crumb.url">
      <ChevronRight v-if="index" :size="14" />
      <a :href="crumb.url">{{ crumb.label }}</a>
    </template>
    <a v-for="link in projectLinks" :key="link.name" class="external" :href="link.url"
       target="_blank" rel="noopener noreferrer">{{ link.name }}<ExternalLink :size="14" /></a>
  </nav>
  <Teleport v-for="(target, i) in labs" :key="page.relativePath + i" :to="target">
    <FigureLab :kind="target.dataset.lab" />
  </Teleport>
  <div class="reading-progress" aria-hidden="true"></div>
  <button v-if="y > 600" type="button" class="to-top" aria-label="返回顶部" title="返回顶部" @click="backToTop">
    <ArrowUp :size="20" />
  </button>
  <dialog ref="dialog" class="viewer" aria-label="查看笔记插图" @close="current = undefined" @click.self="dialog?.close()">
    <template v-if="current">
      <div class="viewer-bar">
        <span>{{ current.alt }}</span>
        <a :href="current.src" target="_blank" rel="noopener noreferrer" title="在新窗口打开原图" aria-label="在新窗口打开原图">
          <ExternalLink :size="19" />
        </a>
        <button v-if="!failed" :aria-label="expanded ? '适应屏幕' : '查看实际大小'" @click="expanded = !expanded">
          <component :is="expanded ? ZoomOut : ZoomIn" :size="20" />
        </button>
        <button autofocus aria-label="关闭图片" @click="dialog?.close()"><X :size="22" /></button>
      </div>
      <div class="canvas" :class="{ expanded }" @click.self="dialog?.close()">
        <span v-if="failed" role="alert">原图加载失败，请检查网络后重试。</span>
        <span v-else-if="loading" role="status">正在加载原图…</span>
        <img v-if="!failed" :key="current.src" :src="current.src" :alt="current.alt"
             :class="{ loading }" @load="loading = false"
             @click="expanded = !expanded" @error="failed = true" />
      </div>
    </template>
  </dialog>
</template>

<style scoped>
.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 16px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}
.breadcrumbs a:hover { color: var(--vp-c-brand-1); text-decoration: underline; }
.external { display: inline-flex; align-items: center; gap: 5px; color: var(--vp-c-brand-1); margin-left: 10px; }
.external:first-of-type, .breadcrumbs > a:not(.external) + .external { margin-left: auto; }
.to-top {
  position: fixed;
  right: max(16px, env(safe-area-inset-right));
  bottom: calc(22px + env(safe-area-inset-bottom));
  z-index: 15;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
  border: 1px solid var(--vp-c-divider);
  box-shadow: var(--vp-shadow-2);
}
@supports (animation-timeline: scroll()) {
  .reading-progress {
    position: fixed;
    inset: 0 0 auto;
    height: 3px;
    z-index: 40;
    background: var(--vp-c-brand-1);
    pointer-events: none;
    transform-origin: left;
    animation: progress linear both;
    animation-timeline: scroll(root block);
  }
  @keyframes progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
}
.viewer {
  background: transparent;
  color: white;
  margin: auto;
  width: 100%;
  max-width: 100%;
  height: 100%;
  max-height: 100%;
  padding: 0;
  border: 0;
}
.viewer[open] { display: flex; flex-direction: column; }
.viewer::backdrop { background: #0f1022ed; }
.viewer-bar { display: flex; align-items: center; gap: 6px; padding: 10px 16px; }
.viewer-bar span { margin-right: auto; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 14px; }
.viewer-bar :is(a, button) { display: grid; flex: none; place-items: center; width: 44px; height: 44px; border-radius: 8px; }
.viewer-bar :is(a, button):hover { background: #ffffff28; }
.canvas { display: flex; overflow: auto; flex: 1; padding: 0 12px 28px; }
.canvas span { margin: auto; }
.canvas img.loading { display: none; }
.canvas img { flex: none; margin: auto; object-fit: contain; max-height: 100%; cursor: zoom-in; }
.canvas.expanded img { max-width: none; max-height: none; cursor: zoom-out; }
</style>
