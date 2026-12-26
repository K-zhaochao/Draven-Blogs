<script setup lang="ts">
import EfSlider from '../ui/EfSlider.vue'
import { computed, ref } from 'vue'

const mode = ref('互斥锁')
const logical = computed(() => mode.value === '逻辑过期')
const readers = ref(4)
const stage = ref(1)
const description = computed(() => {
  if (!stage.value) return logical.value ? '旧值还在，逻辑过期时间已过。' : '缓存键已失效，还没有请求访问。'
  if (stage.value === 2) return logical.value
    ? '后台线程写入新值并释放锁。之前的请求已经拿到旧值，下次请求能读到新值。'
    : '请求 1 完成回填并释放锁。其余请求重试，命中新值。'
  return logical.value
    ? '请求 1 抢到锁并启动后台重建。所有请求立即返回旧值。'
    : '请求 1 抢到锁，正在查询数据库。其余请求等待重试。'
})
</script>

<template>
  <div class="figure-lab exercise">
    <div class="choices" role="group" aria-label="缓存重建策略">
      <button v-for="option in ['互斥锁', '逻辑过期']" :key="option" type="button"
              :aria-pressed="option === mode" @click="mode = option">{{ option }}</button>
    </div>
    <label>并发请求数 <EfSlider min="2" max="8" v-model="readers" />{{ readers }}</label>
    <div class="requests">
      <div v-for="n in readers" :key="n" :class="{ ready: stage === 2 || (stage && logical) }">
        请求 {{ n }}
        <b>{{ !stage ? '未发出' : logical ? '已获旧值' : stage === 2 ? '已获新值' : n === 1 ? '查数据库' : '等待重试' }}</b>
      </div>
    </div>
    <div class="choices" role="group" aria-label="观察请求的阶段">
      <button v-for="(label, i) in ['刚过期', '重建中', '已回填']" :key="label" type="button"
              :aria-pressed="stage === i" @click="stage = i">{{ label }}</button>
    </div>
    <output aria-live="polite">{{ description }} 本轮数据库查询 {{ stage ? 1 : 0 }} 次，等待锁的请求 {{ !logical && stage === 1 ? readers - 1 : 0 }} 个。</output>
    <small>假设各请求同时访问同一个热点键，只有一个重建任务，查询与回填都成功。</small>
  </div>
</template>

<style scoped>
.requests { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
.requests div { color: var(--vp-c-text-2); text-align: center; background: var(--vp-c-bg-soft); padding: 7px 3px; font-size: 13px; }
.requests b { display: block; color: var(--vp-c-text-1); }
.requests .ready { background: var(--vp-c-brand-soft); }
.requests .ready b { color: var(--vp-c-brand-1); }
@media (max-width: 450px) { .requests { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (prefers-reduced-motion: no-preference) { .requests div { transition: background-color .3s; } }
</style>
