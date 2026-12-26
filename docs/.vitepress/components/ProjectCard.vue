<script setup lang="ts">
import { ArrowRight, CalendarDays, FolderGit2, Star } from 'lucide-vue-next'
import type { Project } from '../shared/project'

defineProps<{ project: Project }>()
defineEmits<{ select: [project: Project] }>()
</script>

<template>
  <article class="project-card">
    <div class="card-head">
      <FolderGit2 class="project-icon" :size="23" />
      <h2>
        <button type="button" aria-haspopup="dialog" :aria-label="`预览项目 ${project.title}`" @click="$emit('select', project)">
          {{ project.title }}
        </button>
      </h2>
      <span v-if="project.status" class="project-status" :data-status="project.status">{{ project.status }}</span>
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
      <a :href="project.url" :aria-label="`查看${project.title}的项目详情`">项目详情<ArrowRight :size="15" /></a>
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
.project-icon { color: var(--vp-c-brand-1); flex: none; }
.card-head h2 { font-size: 19px; font-weight: 700; line-height: 1.5; overflow-wrap: anywhere; }
.card-head button { font: inherit; text-align: left; }
.card-head button::after { content: ''; position: absolute; inset: 0; border-radius: 17px; }
.project-status { display: inline-flex; align-items: center; gap: 6px; margin-left: auto; font-size: 13px; color: var(--vp-c-text-2); }
.project-status::before { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--vp-c-text-3); }
[data-status="进行中"]::before { background: #487feb; }
[data-status="已完成"]::before { background: #14ab75; }
[data-status="学习中"]::before { background: #d7972c; }
p { color: var(--vp-c-text-2); line-height: 1.8; font-size: 15px; }
.stack { gap: 7px; margin: auto 0 0; }
.stack li { padding: 2px 9px; border-radius: 7px; color: var(--vp-c-text-2); background: var(--vp-c-bg-soft); font-size: 12px; }
.card-bottom { border-top: 1px solid var(--vp-c-divider); padding-top: 12px; color: var(--vp-c-text-2); font-size: 13px; }
.card-bottom > * { gap: 6px; }
.card-bottom a { position: relative; padding-block: 5px; color: var(--vp-c-brand-1); font-size: 14px; margin-left: auto; }
.card-bottom a:hover { text-decoration: underline; }
@media (max-width: 540px) {
  .project-card { padding: 18px 16px 12px; }
  .card-head { gap: 7px; }
  .card-head h2 { font-size: 17px; }
  .project-icon { width: 19px; }
}
</style>
