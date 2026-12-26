<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ArrowUpRight, Rss } from 'lucide-vue-next'
import EfTag from './ui/EfTag.vue'
import type { Friend } from '../shared/friend'

defineProps<{ friend: Friend }>()
const avatar = ref<HTMLImageElement>()
const failed = ref(false)
// 静态 HTML 中的图片可能在 Vue 接管前就已加载失败。
onMounted(() => {
  if (avatar.value?.complete && !avatar.value.naturalWidth) failed.value = true
})
</script>

<template>
  <article class="friend-card">
    <div class="avatar" aria-hidden="true">
      {{ friend.name.charAt(0) }}
      <img v-if="friend.avatar && !failed" ref="avatar" :src="friend.avatar" alt=""
           width="52" height="52" loading="lazy" decoding="async" referrerpolicy="no-referrer" @error="failed = true" />
    </div>
    <div>
      <h3>
        <a :href="friend.url" target="_blank" rel="noopener noreferrer">
          {{ friend.name }} <ArrowUpRight :size="17" />
        </a>
      </h3>
      <p>{{ friend.desc }}</p>
    </div>
    <div v-if="friend.topics?.length || friend.rss" class="meta">
      <EfTag v-for="tag in friend.topics" :key="tag" variant="muted">{{ tag }}</EfTag>
      <a v-if="friend.rss" :href="friend.rss" target="_blank" rel="noopener noreferrer"
         :aria-label="`订阅 ${friend.name} 的 RSS`"><Rss :size="16" /> RSS</a>
    </div>
  </article>
</template>

<style scoped>
.friend-card {
  position: relative; display: grid; grid-template-columns: auto minmax(0,1fr) auto;
  align-items: center; padding: 16px 8px; gap: 4px 14px; border-bottom: 1px solid var(--ef-line);
  overflow-wrap: anywhere;
}
.friend-card:hover, .friend-card:focus-within { background: var(--ef-hover); }
a, .meta { display: flex; gap: 8px; align-items: center; }
.avatar {
  position: relative; display: grid; place-items: center; width: 52px; height: 52px;
  font: 650 24px var(--ef-tech); background: var(--ef-muted);
}
.avatar img { position: absolute; inset: 0; object-fit: cover; }
h3 { font-size: 18px; line-height: 1.4; font-weight: 650; }
h3 a::after { position: absolute; content: ''; inset: 0; }
a:hover { text-decoration: underline; text-underline-offset: 3px; }
p { font-size: 14px; color: var(--ef-secondary); }
.meta { flex-wrap: wrap; }
.meta a { position: relative; gap: 5px; padding: 6px; font-size: 14px; }
@media (max-width: 560px) {
  .friend-card { grid-template-columns: auto 1fr; padding: 12px 2px; }
  .meta { grid-column: 2; }
}
</style>
