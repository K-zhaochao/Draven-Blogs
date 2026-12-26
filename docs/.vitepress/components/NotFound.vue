<script setup lang="ts">
import EfButton from './ui/EfButton.vue'
import EfMark from './ui/EfMark.vue'
</script>

<template>
  <main class="missing-page">
    <span class="code"><EfMark name="target" :size="35" />404</span>
    <h1>没找到这个页面</h1>
    <p>链接可能已经变更。试试站内搜索，或从笔记目录继续阅读。</p>
    <nav aria-label="继续浏览">
      <EfButton href="/" variant="back">返回首页</EfButton>
      <EfButton href="/notes/" variant="action">浏览笔记</EfButton>
    </nav>
  </main>
</template>

<style scoped>
.missing-page { width: min(720px, 100% - 2 * var(--edge)); margin: clamp(55px, 12vh, 140px) auto; }
.code { display: flex; align-items: center; gap: 11px; font: 800 26px var(--ef-display); }
.code::after { content: ''; flex: 1; height: 12px; background: repeating-linear-gradient(-45deg, var(--ef-ink) 0 4px, transparent 4px 8px); }
h1 { margin: 18px 0 12px; font-size: clamp(28px, 3.5vw, 46px); font-weight: 730; line-height: 1.25; }
p { color: var(--ef-secondary); line-height: 1.7; }
nav { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
</style>
