<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, BookOpen } from 'lucide-vue-next'
import { thoughts } from '../shared/sections'
import { data } from '../../thoughts/thoughts.data'

const props = defineProps<{ category?: string }>()
const articles = computed(() => data.filter(article => !props.category || article.category === props.category))
</script>

<template>
  <nav v-if="!category" class="thoughts" aria-label="博客分类">
    <a v-for="topic in thoughts" :key="topic.name" :href="`/thoughts/${topic.name}/`">
      <span class="cover" aria-hidden="true"></span>
      <h2>{{ topic.name }}<ArrowRight :size="18" /></h2>
      <p>{{ topic.description }}</p>
    </a>
  </nav>
  <h2 v-if="!category" class="section-heading">文章列表</h2>
  <div v-if="!articles.length" class="empty">
    <p>这里还没有文章。可以先看看我的学习笔记。</p>
    <a href="/notes/"><BookOpen :size="17" />浏览笔记</a>
  </div>
  <ul v-else class="articles">
    <li v-for="article in articles" :key="article.url">
      <a :href="article.url">
        <strong>{{ article.title }}</strong>
        <span v-if="!category">{{ article.category }}</span>
        <span v-for="tag in article.tags" :key="tag">#{{ tag }}</span>
        <time v-if="article.date" :datetime="article.date">{{ article.date }}</time>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.thoughts { margin: 32px 0 46px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.thoughts a {
  display: block;
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 17px;
  transition: border-color .2s;
}
.thoughts a:hover { border-color: var(--vp-c-brand-1); }
.cover { display: block; width: 62px; aspect-ratio: 1; border-radius: 12px; background: url('/topics.webp') 0 0 / 300% 200%; }
.thoughts a:nth-child(2) .cover { background-position: 100% 100%; }
.thoughts a:nth-child(3) .cover { background-position: 100% 0; }
.thoughts h2 { display: flex; align-items: center; gap: 10px; margin: 18px 0 9px; font-size: 19px; font-weight: 680; }
.thoughts svg { margin-left: auto; color: var(--vp-c-brand-1); }
.thoughts p, .empty p { margin: 0; color: var(--vp-c-text-2); font-size: 15px; line-height: 1.75; }
.empty { margin-top: 20px; padding: 22px 26px; border-radius: 14px; background: var(--vp-c-bg-soft); }
.empty a { display: inline-flex; align-items: center; gap: 7px; margin-top: 9px; color: var(--vp-c-brand-1); font-size: 15px; }
.empty a:hover { text-decoration: underline; }
.articles { padding: 0; list-style: none; }
.articles li { margin: 0; border-bottom: 1px solid var(--vp-c-divider); }
.articles a { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding-block: 18px; text-decoration: none; color: var(--vp-c-text-2); font-size: 13px; }
.articles strong { color: var(--vp-c-text-1); font-size: 17px; overflow-wrap: anywhere; }
.articles a:hover strong { color: var(--vp-c-brand-1); }
time { margin-left: auto; }
@media (max-width: 760px) {
  .thoughts { grid-template-columns: 1fr; gap: 12px; margin: 24px 0 36px; }
  .thoughts a { display: grid; align-items: center; grid-template-columns: auto 1fr; padding: 16px; gap: 6px 15px; }
  .cover { grid-row: span 2; width: 54px; }
  .thoughts h2 { font-size: 17px; margin: 0; }
  .thoughts p { font-size: 14px; }
  .empty { padding: 18px; }
  .articles strong { width: 100%; }
}
</style>
