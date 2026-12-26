<script setup lang="ts">
import {
  ArrowRight, ArrowUpRight, BookOpen, BrainCircuit, Calculator, CalendarDays, CalendarRange,
  ChartNoAxesCombined, ClipboardCheck, CookingPot, Database, FileCheck2, FolderGit2, ImageDown,
  LibraryBig, ListChecks, MapPin, Network, NotebookPen, ScrollText, SearchCheck, SquareTerminal,
  Star, Store,
} from 'lucide-vue-next'
import type { Project } from '../shared/project'

const icons: Record<string, typeof FolderGit2> = {
  'ujn-guide': MapPin, 'webp-forge': ImageDown, 'data-structure': Network,
  'sky-take-out': CookingPot, 'book-sales': LibraryBig, 'answer-system': BrainCircuit,
  'draven-blogs': NotebookPen, 'note-trail-desk': SearchCheck, 'fullstack-coach': SquareTerminal,
  'database-review': Database, 'software-engineering-review': FileCheck2, 'maogai-questions': ListChecks,
  'mayuan-questions': ClipboardCheck, 'finance-guide': ChartNoAxesCombined, 'xianyu-guide': CalendarRange,
  'website-economics': Calculator, 'tidings-pro': BookOpen, dianping: Store, draven: ScrollText,
}

defineProps<{ project: Project }>()
defineEmits<{ select: [project: Project] }>()
</script>

<template>
  <article class="project-card" :data-category="project.category">
    <div class="card-head">
      <span class="project-icon" aria-hidden="true">
        <component :is="icons[project.slug] || FolderGit2" :size="21" />
      </span>
      <h2>
        <button type="button" aria-haspopup="dialog" :aria-label="`${project.title}，预览项目`" @click="$emit('select', project)">
          {{ project.title }}
        </button>
      </h2>
      <span v-if="project.status" class="project-status" :data-status="project.status">{{ project.status }}</span>
      <a v-if="project.websiteUrl" class="visit" :href="project.websiteUrl" target="_blank" rel="noopener noreferrer"
         :aria-label="`访问网站 · ${project.title}`">访问网站<ArrowUpRight :size="15" /></a>
    </div>
    <p>{{ project.description }}</p>
    <ul v-if="project.techStack.length" class="stack">
      <li v-for="tag in project.techStack" :key="tag">{{ tag }}</li>
    </ul>
    <div class="card-bottom">
      <time v-if="project.lastPush" :datetime="project.lastPush" title="最近推送">
        <CalendarDays :size="15" />{{ project.lastPush }}
      </time>
      <span v-if="project.stars > 0"><Star :size="15" />{{ project.stars }}<span class="visually-hidden"> 个 GitHub 收藏</span></span>
      <div class="links">
        <a v-if="project.githubUrl" :href="project.githubUrl" target="_blank" rel="noopener noreferrer"
           :aria-label="`GitHub · ${project.title}`"><span class="vpi-social-github" aria-hidden="true"></span>GitHub</a>
        <a :href="project.url" :aria-label="`项目详情 · ${project.title}`">项目详情<ArrowRight :size="15" /></a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
  padding: 25px 26px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 17px;
  transition: border-color .2s, box-shadow .2s;
}
.project-card:hover, .project-card:focus-within {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 5px 22px #3f207c0c;
}
.card-head, .card-bottom, .card-bottom > *, .stack { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.project-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  flex: none;
  color: var(--accent, var(--vp-c-brand-1));
  background: color-mix(in srgb, currentColor 10%, transparent);
}
[data-category="sites"] { --accent: #2672c2; }
[data-category="learning"] { --accent: #13846a; }
[data-category="backend"] { --accent: #ca621f; }
[data-category="guides"] { --accent: #bf4870; }
.dark .project-icon { color: color-mix(in srgb, var(--accent, var(--vp-c-brand-1)) 60%, white); }
.card-head h2 { font-size: 19px; font-weight: 700; line-height: 1.5; overflow-wrap: anywhere; }
.card-head button { font: inherit; text-align: left; }
.card-head button::after { content: ''; position: absolute; inset: 0; border-radius: 17px; }
.project-status { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; font-size: 13px; color: var(--vp-c-text-2); }
.visit { position: relative; display: flex; align-items: center; gap: 3px; margin-left: auto; padding-block: 6px; font-size: 14px; color: var(--vp-c-brand-1); }
.project-status:has(+ .visit) { margin-left: 2px; }
.project-status::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--vp-c-text-3); }
[data-status="进行中"]::before { background: #487feb; }
[data-status="已完成"]::before { background: #14ab75; }
[data-status="学习中"]::before { background: #d7972c; }
p { color: var(--vp-c-text-2); line-height: 1.8; font-size: 15px; }
.stack { gap: 7px; margin: auto 0 0; }
.stack li { padding: 2px 9px; border-radius: 7px; color: var(--vp-c-text-2); background: var(--vp-c-bg-soft); font-size: 12px; }
.card-bottom { border-top: 1px solid var(--vp-c-divider); padding-top: 12px; color: var(--vp-c-text-2); font-size: 13px; }
.card-bottom > * { gap: 6px; }
.card-bottom .links { gap: 18px; margin-left: auto; }
.card-bottom a { position: relative; display: flex; align-items: center; gap: 4px; padding-block: 5px; font-size: 14px; }
.card-bottom a:last-child { color: var(--vp-c-brand-1); }
a:hover { text-decoration: underline; }
@media (max-width: 540px) {
  .project-card { padding: 18px 16px 12px; }
  .card-head { gap: 7px; }
  .card-head h2 { font-size: 17px; }
  .project-icon { width: 32px; height: 32px; }
  .project-icon svg { width: 18px; }
  .card-bottom { gap: 7px; }
  .card-bottom .links { gap: 12px; }
  .card-bottom a { font-size: 13px; }
}
@media (max-width: 390px) {
  .card-bottom time svg { display: none; }
  .card-bottom .links { gap: 9px; }
  .card-bottom a:last-child svg { display: none; }
}
</style>
