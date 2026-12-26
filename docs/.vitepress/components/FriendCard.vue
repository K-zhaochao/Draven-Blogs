<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ArrowUpRight, Rss } from 'lucide-vue-next'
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
    <header>
      <img v-if="friend.avatar && !failed" ref="avatar" class="avatar" :src="friend.avatar" alt=""
           width="52" height="52" loading="lazy" decoding="async" referrerpolicy="no-referrer" @error="failed = true" />
      <span v-else class="avatar" aria-hidden="true">{{ friend.name.charAt(0) }}</span>
      <h2>
        <a :href="friend.url" target="_blank" rel="noopener noreferrer">
          {{ friend.name }} <ArrowUpRight :size="17" />
        </a>
      </h2>
    </header>
    <p>{{ friend.desc }}</p>
    <div v-if="friend.topics?.length || friend.rss" class="meta">
      <span v-for="tag in friend.topics" :key="tag">{{ tag }}</span>
      <a v-if="friend.rss" :href="friend.rss" target="_blank" rel="noopener noreferrer"
         :aria-label="`订阅 ${friend.name} 的 RSS`"><Rss :size="16" /> RSS</a>
    </div>
  </article>
</template>

<style scoped>
.friend-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px 24px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 17px;
  overflow-wrap: anywhere;
  transition: border-color .2s;
}
.friend-card:hover, .friend-card:focus-within { border-color: var(--vp-c-brand-1); }
header, .meta, a, .avatar { display: flex; align-items: center; gap: 14px; }
.avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  justify-content: center;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 23px;
  font-weight: 650;
}
h2 { font-size: 18px; font-weight: 650; }
a { gap: 6px; }
a:hover { color: var(--vp-c-brand-1); }
h2 a::after { content: ''; position: absolute; inset: 0; border-radius: 17px; }
h2 svg { color: var(--vp-c-text-2); flex: none; }
p { font-size: 15px; line-height: 1.7; color: var(--vp-c-text-2); }
.meta { flex-wrap: wrap; margin-top: auto; gap: 6px; font-size: 13px; }
.meta span { border-radius: 7px; padding: 2px 10px; background: var(--vp-c-bg-soft); color: var(--vp-c-text-2); }
.meta a { position: relative; margin-left: auto; padding-block: 7px; color: var(--vp-c-brand-1); }
.meta a:hover { text-decoration: underline; }
</style>
