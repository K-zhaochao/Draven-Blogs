<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { ArrowUpRight, BookOpen, Globe, X } from 'lucide-vue-next'
import type { Project } from '../shared/project'

defineProps<{ project: Project }>()
defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
onBeforeUnmount(() => dialog.value?.close())
</script>

<template>
  <dialog ref="dialog" aria-labelledby="project-title" class="project-dialog"
          @click.self="dialog?.close()" @close="$emit('close')">
    <div class="modal-container">
      <header>
        <h2 id="project-title">{{ project.title }}</h2>
        <button type="button" autofocus aria-label="关闭项目预览" @click="dialog?.close()"><X :size="21" /></button>
      </header>
      <div class="modal-body" tabindex="0" role="region" aria-label="项目内容">
        <nav aria-label="相关链接">
          <a :href="project.url"><BookOpen :size="16" />完整页面</a>
          <a v-if="project.githubUrl" :href="project.githubUrl" target="_blank" rel="noopener noreferrer">
            <span class="vpi-social-github" aria-hidden="true"></span>GitHub<ArrowUpRight :size="14" />
          </a>
          <a v-if="project.websiteUrl" :href="project.websiteUrl" target="_blank" rel="noopener noreferrer">
            <Globe :size="16" />访问网站<ArrowUpRight :size="14" />
          </a>
        </nav>
        <p class="meta">{{ [project.status, project.language, project.lastPush, project.stars ? project.stars + ' Stars' : ''].filter(Boolean).join(' · ') }}</p>
        <p v-if="project.techStack.length" class="meta">{{ project.techStack.join(' / ') }}</p>
        <div v-if="project.contentHtml" class="vp-doc" v-html="project.contentHtml"></div>
        <p v-else>{{ project.description || '暂无详细介绍。' }}</p>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.project-dialog {
  margin: auto;
  width: min(880px, calc(100% - 48px));
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--vp-c-text-1);
}
.project-dialog::backdrop { background: #0c0b21a6; backdrop-filter: blur(4px); }
.modal-container {
  display: flex;
  flex-direction: column;
  max-height: 86vh;
  max-height: 86dvh;
  border-radius: 18px;
  overflow: hidden;
  background: var(--vp-c-bg);
}
header, nav, nav a { display: flex; gap: 10px; align-items: center; }
header { justify-content: space-between; padding: 13px 26px; border-bottom: 1px solid var(--vp-c-divider); }
h2 { font-size: 21px; line-height: 1.45; font-weight: 700; overflow-wrap: anywhere; }
button { display: grid; place-items: center; flex: none; width: 40px; height: 40px; border-radius: 8px; }
button:hover { background: var(--vp-c-bg-soft); }
nav { flex-wrap: wrap; margin-bottom: 14px; }
nav a { gap: 5px; font-size: 14px; padding: 8px 12px; border-radius: 9px; background: var(--vp-c-bg-soft); }
nav a:first-child { background: var(--vp-c-brand-3); color: white; }
nav a:hover { text-decoration: underline; }
.meta { font-size: 14px; color: var(--vp-c-text-2); }
.modal-body { padding: 22px 28px 36px; overflow: auto; overscroll-behavior: contain; outline-offset: -4px; }
.modal-body :deep(.header-anchor) { display: none; }
.modal-body :deep(.vp-doc h1:first-child) { display: none; }
.modal-body :deep(img) { display: inline-block; }
@media (max-width: 640px) {
  .project-dialog { width: 100%; max-width: none; max-height: none; margin: auto 0 0; }
  .modal-container { max-height: 92dvh; border-radius: 18px 18px 0 0; }
  header { padding: 10px 14px 10px 20px; }
  h2 { font-size: 18px; }
  nav { gap: 6px; }
  nav a { font-size: 13px; padding: 7px 9px; }
  .modal-body { padding: 16px 20px calc(24px + env(safe-area-inset-bottom)); }
}
</style>
