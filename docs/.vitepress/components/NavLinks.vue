<script setup lang="ts">
import { ref, useId } from 'vue'
import { useData } from 'vitepress'
import { BookOpen, Blocks, Layers, NotebookPen, Users, LayoutGrid } from 'lucide-vue-next'
import { notes, thoughts } from '../shared/sections'
import EfMark from './ui/EfMark.vue'

defineProps<{ mobile?: boolean }>()
const { page } = useData()
const id = useId()
const expanded = ref<string[]>([])
const links = [
  { name: '首页', path: '', icon: LayoutGrid },
  { name: '学习笔记', path: 'notes/', icon: BookOpen, children: notes, group: '开发' },
  { name: '互动演示', path: 'labs/', icon: Blocks },
  { name: '项目实战', path: 'projects/', icon: Layers },
  { name: '我的博客', path: 'thoughts/', icon: NotebookPen, children: thoughts, group: '个人' },
  { name: '友链', path: 'friends/', icon: Users },
]
function active(path: string) {
  return path ? page.value.relativePath.startsWith(path) : page.value.relativePath === 'index.md'
}
function toggle(path: string) {
  expanded.value = expanded.value.includes(path) ? expanded.value.filter(p => p !== path) : [...expanded.value, path]
}
</script>

<template>
  <nav :class="['site-links', { mobile }]" aria-label="主导航">
    <ul>
      <li v-for="(link, index) in links" :key="link.path" :style="{ '--order': index }">
        <div v-if="link.group && !mobile" class="nav-group" aria-hidden="true">// {{ link.group }}</div>
        <div class="nav-row" :class="{ current: active(link.path) }">
          <a :href="'/' + link.path" :aria-current="active(link.path) ? 'page' : undefined"
             :title="link.name" :aria-label="link.name">
            <component :is="link.icon" :size="19" aria-hidden="true" :stroke-width="1.8" />
            <span>{{ link.name }}</span>
          </a>
          <button v-if="link.children" :aria-label="link.name + '子栏目'" :aria-expanded="expanded.includes(link.path)"
                  :aria-controls="id + '-sub-' + index" type="button" @click="toggle(link.path)">
            <EfMark name="play" :size="12" />
          </button>
        </div>
        <ul v-if="link.children" class="subnav" :id="id + '-sub-' + index" :hidden="!expanded.includes(link.path)">
          <li v-for="child in link.children" :key="child.name">
            <a :href="'/' + link.path + child.name + '/'" :aria-current="active(link.path + child.name + '/') ? 'location' : undefined">{{ child.name }}</a>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.site-links { min-height: 0; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; }
.nav-group { padding: 16px 21px 4px; color: var(--ef-secondary); font: 500 12px/18px var(--ef-tech); }
.nav-row, .nav-row a, .nav-row button { display: flex; align-items: center; }
.nav-row {
  position: relative; min-height: 48px; color: var(--ef-secondary);
  font-size: 15px; font-weight: 500; transition: background .2s, color .2s;
}
.nav-row.current { font-weight: 720; color: var(--ef-ink); }
.nav-row.current::before { content: ''; position: absolute; inset: 50% auto auto 0; transform: translateY(-50%); width: 4px; height: 20px; background: currentColor; }
.nav-row:hover, .subnav a:hover { background: var(--ef-muted); color: var(--ef-ink); }
.nav-row a { flex: 1; gap: 15px; align-self: stretch; padding-inline: 22px 6px; }
.nav-row svg { flex: none; }
.nav-row button { align-self: stretch; justify-content: center; width: 42px; }
.nav-row button:hover { background: var(--ef-hover); }
.nav-row button svg { transition: transform .2s; }
.nav-row button[aria-expanded="true"] svg { transform: rotate(90deg); }
.site-links :is(a,button):focus-visible { outline-offset: -4px; }
.subnav { margin: 2px 0 8px 31px; border-left: 1px solid var(--ef-line-strong); }
.subnav a { display: block; color: var(--ef-secondary); font-size: 14px; padding: 6px 20px; }
.subnav a[aria-current] { font-weight: 700; color: var(--ef-ink); }
.mobile { padding: 16px; }
.mobile .nav-row { min-height: 52px; background: var(--ef-sunken); color: var(--ef-ink); }
.mobile .nav-row.current { color: var(--ef-on-action); background: var(--ef-action); }
.mobile .nav-row.current::before { height: 100%; }
.mobile .nav-row a { padding-inline: 16px; gap: 12px; }
.mobile .nav-row a span { padding-left: 12px; border-left: 1px solid var(--ef-line-strong); line-height: 16px; }
.mobile .nav-row button { width: 52px; }
.mobile > ul > li + li { margin-top: 6px; }
.mobile .subnav a { padding-block: 10px; }
@media (prefers-reduced-motion: no-preference) {
  dialog[open] .mobile > ul > li { animation: ef-shift .22s calc(var(--order) * 40ms) backwards; }
}
</style>
