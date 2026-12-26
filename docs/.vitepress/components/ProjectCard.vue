<script setup lang="ts">
import {
  ArrowRight, ArrowUpRight, BookOpen, BrainCircuit, Calculator, CalendarDays, CalendarRange,
  ChartNoAxesCombined, ClipboardCheck, CookingPot, Database, FileCheck2, FolderGit2, ImageDown,
  LibraryBig, ListChecks, MapPin, Network, NotebookPen, ScrollText, SearchCheck, SquareTerminal,
  Star, Store,
} from 'lucide-vue-next'
import EfTag from './ui/EfTag.vue'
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
      <EfTag v-if="project.status" variant="inverse" class="project-status">{{ project.status }}</EfTag>
      <a v-if="project.websiteUrl" class="visit" :href="project.websiteUrl" target="_blank" rel="noopener noreferrer"
         :aria-label="`访问网站 · ${project.title}`">访问网站<ArrowUpRight :size="15" /></a>
    </div>
    <p>{{ project.description }}</p>
    <ul v-if="project.techStack.length" class="stack">
      <li v-for="tag in project.techStack" :key="tag"><EfTag variant="muted">{{ tag }}</EfTag></li>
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
  display: flex; flex-direction: column; min-width: 0; gap: 10px; padding: 14px 16px 0;
  background: var(--ef-paper); border: 1px solid var(--ef-line); border-top: 3px solid var(--ef-ink);
}
.project-card:focus-within, .project-card:hover { border-color: var(--ef-ink); }
.card-head, .card-bottom, .stack, .links, .links a, .visit, time, .card-bottom > span {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
}
.card-head { gap: 8px 10px; }
.project-icon { display: grid; place-items: center; width: 32px; height: 32px; background: var(--ef-muted); }
.project-card:hover .project-icon { background: var(--ef-action); color: var(--ef-on-action); }
h2 { font-size: 17px; font-weight: 650; line-height: 1.4; overflow-wrap: anywhere; }
h2 button { text-align: left; }
button:hover, a:hover { text-decoration: underline; text-underline-offset: 4px; }
.visit { margin-left: auto; gap: 2px; font-size: 13px; }
p { color: var(--ef-secondary); line-height: 1.6; font-size: 14px; }
.stack { margin-bottom: 4px; }
.stack li { display: flex; }
.card-bottom { padding: 6px 0; margin-top: auto; color: var(--ef-secondary); gap: 0 14px; border-top: 1px solid var(--ef-line); font: 500 13px/1.4 var(--ef-tech); }
.links { gap: 16px; margin-left: auto; color: var(--ef-ink); }
.links a { min-height: 32px; font-size: 14px; }
@media (max-width: 500px) {
  .project-card { padding: 12px 12px 0; }
  .links { gap: 10px; }
}
</style>
