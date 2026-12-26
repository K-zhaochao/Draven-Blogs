<script setup lang="ts">
import { ArrowLeft, BookOpen } from 'lucide-vue-next'
</script>

<template>
  <main class="missing-page">
    <div class="cover" aria-hidden="true"></div>
    <p class="code">404</p>
    <h1>没找到这个页面</h1>
    <p>链接可能已经变更。试试站内搜索，或从笔记目录继续阅读。</p>
    <nav aria-label="继续浏览">
      <a href="/"><ArrowLeft :size="17" />返回首页</a>
      <a href="/notes/"><BookOpen :size="17" />浏览笔记</a>
    </nav>
  </main>
</template>

<style scoped>
.missing-page {
  text-align: center;
  padding: clamp(60px, 9vw, 130px) 24px;
  font-size: 16px;
  color: var(--vp-c-text-2);
  line-height: 1.8;
}
.cover { width: 108px; aspect-ratio: 1; border-radius: 20px; margin: 0 auto 26px; background: url('/topics.webp') 0 0 / 300% 200%; }
.code { font-size: 22px; font-weight: 650; letter-spacing: .12em; color: var(--vp-c-brand-1); }
h1 { font-size: clamp(28px, 3.1vw, 40px); line-height: 1.4; color: var(--vp-c-text-1); margin: 4px 0 16px; font-weight: 720; }
nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 26px; }
a { display: inline-flex; gap: 6px; align-items: center; padding: 10px 18px; border-radius: 10px; background: var(--vp-c-bg-soft); font-size: 15px; }
a:first-child { color: white; background: var(--vp-c-brand-3); }
a:hover { text-decoration: underline; }
</style>
