<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import type { Project } from '../shared/project'
import EfButton from './ui/EfButton.vue'
import EfDialog from './ui/EfDialog.vue'
import EfTag from './ui/EfTag.vue'

defineProps<{ project: Project }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <EfDialog class="project-dialog" :title="project.title" label="项目内容" close-label="关闭项目预览" @close="$emit('close')">
    <div class="meta">
      <EfTag v-if="project.status" variant="inverse">{{ project.status }}</EfTag>
      <span v-if="project.language">{{ project.language }}</span>
      <span v-if="project.lastPush">最近推送 {{ project.lastPush }}</span>
      <span v-if="project.stars">{{ project.stars }} 个收藏</span>
    </div>
    <div v-if="project.techStack.length" class="stack">
      <EfTag v-for="tag in project.techStack" :key="tag">{{ tag }}</EfTag>
    </div>
    <div v-if="project.contentHtml" class="vp-doc" v-html="project.contentHtml"></div>
    <p v-else>{{ project.description || '暂无详细介绍。' }}</p>
    <template #actions>
      <EfButton v-if="project.githubUrl" variant="text" size="sm" :href="project.githubUrl" target="_blank" rel="noopener noreferrer">
        GitHub<template #end><ArrowUpRight :size="14" /></template>
      </EfButton>
      <EfButton v-if="project.websiteUrl" variant="text" size="sm" :href="project.websiteUrl" target="_blank" rel="noopener noreferrer">
        访问网站<template #end><ArrowUpRight :size="14" /></template>
      </EfButton>
      <EfButton variant="action" size="sm" :href="project.url">完整页面</EfButton>
    </template>
  </EfDialog>
</template>

<style scoped>
.meta, .stack { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; margin-bottom: 12px; }
.meta { color: var(--ef-secondary); font-size: 14px; column-gap: 18px; }
.vp-doc { padding-top: 2px; }
.vp-doc :deep(.header-anchor), .vp-doc :deep(h1:first-child) { display: none; }
.vp-doc :deep(img) { display: inline-block; }
.vp-doc :deep(h2) { font-size: 19px; margin-top: 20px; padding-top: 12px; }
.ef-button[data-variant="text"] { padding-inline: 0; min-height: 28px; gap: 3px; }
.ef-button + .ef-button { margin-left: 9px; }
@media (max-width: 640px) { .ef-button + .ef-button { margin-left: 0; } }
</style>
