<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { Monitor, Sun, Moon } from 'lucide-vue-next'

const modes = ['auto', 'light', 'dark'] as const
type Mode = typeof modes[number]
const labels = { auto: '跟随系统', light: '浅色', dark: '深色' }
const icons = { auto: Monitor, light: Sun, dark: Moon }

// 和 VitePress 共用同一份偏好。系统监听、跨标签同步由 useDark 处理。
const mode = useLocalStorage<Mode>('vitepress-theme-appearance', 'auto', { initOnMounted: true })
const next = computed(() => modes[(modes.indexOf(mode.value) + 1) % modes.length])
const label = computed(() => `当前主题为${labels[mode.value]}，点击切换至${labels[next.value]}`)

onMounted(() => {
  if (!modes.includes(mode.value)) mode.value = 'auto'
  try {
    // 迁移旧版独立保存的主题选择。
    const saved = localStorage.getItem('vitepress-theme-mode') as Mode
    if (modes.includes(saved)) {
      mode.value = saved
      localStorage.removeItem('vitepress-theme-mode')
    }
  } catch {
    // 浏览器禁用持久存储时保留当前会话的状态。
  }
})
</script>

<template>
  <button class="ThemeToggle" type="button" :title="label" :aria-label="label" @click="mode = next">
    <component :is="icons[mode]" :size="20" aria-hidden="true" />
  </button>
</template>

<style scoped>
.ThemeToggle {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-left: 6px;
  border-radius: 10px;
  color: var(--vp-c-text-1);
}
.ThemeToggle:hover {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
}
</style>
