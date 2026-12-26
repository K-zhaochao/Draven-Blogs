<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ kind: string }>()
const ttl = ref(0)
const queries = ref(0)
const hits = ref(0)
const label = ref('第一次访问时，缓存还没有数据。')
function query() {
  if (ttl.value > 0) {
    hits.value++
    label.value = '缓存命中，直接返回商铺信息。'
  } else {
    queries.value++
    ttl.value = 30
    label.value = '缓存未命中，查询数据库后回填，并设置 30 秒有效期。'
  }
}
function advance() {
  ttl.value = Math.max(0, ttl.value - 10)
  label.value = ttl.value === 0 ? '缓存已过期，再查一次看看。' : '时间前进了 10 秒。'
}

const db = ref(10)
const cached = ref<number | null>(null)
const snapshot = ref<number | null>(null)
const deleted = ref(false)
const written = ref(false)
const timeline = ref<string[]>([])
const inconsistent = computed(() => cached.value !== null && cached.value !== db.value)
function read() {
  snapshot.value = db.value
  timeline.value.push(`读线程取到 ${snapshot.value}`)
}
function update() {
  db.value = 20
  timeline.value.push('写线程提交 20')
}
function invalidate() {
  deleted.value = true
  cached.value = null
  timeline.value.push('写线程删除缓存')
}
function fill() {
  written.value = true
  cached.value = snapshot.value
  timeline.value.push(`读线程回填 ${snapshot.value}`)
}
function reset() {
  db.value = 10
  cached.value = snapshot.value = null
  written.value = deleted.value = false
  timeline.value = []
}
</script>

<template>
  <div v-if="kind === 'cache'" class="figure-lab">
    <div class="state">
      <div>剩余 TTL<b>{{ ttl ? ttl + ' s' : '无缓存' }}</b></div>
      <div>缓存命中<b>{{ hits }} 次</b></div>
      <div>查数据库<b>{{ queries }} 次</b></div>
    </div>
    <div class="ttl" aria-hidden="true"><div :style="{width: ttl / 30 * 100 + '%'}"></div></div>
    <div class="actions">
      <button type="button" @click="query">查询商铺</button>
      <button type="button" :disabled="!ttl" @click="advance">前进 10 秒</button>
      <button type="button" @click="ttl = hits = queries = 0; label = '已清空缓存和计数。'">重置</button>
    </div>
    <output aria-live="polite">{{ label }}</output>
    <small>这里使用模拟时间。连续查询两次，再把时间往前拨 30 秒，对比数据库查询次数。</small>
  </div>
  <div v-else class="figure-lab">
    <div class="state">
      <div>数据库<b>{{ db }}</b></div>
      <div>读线程手中<b>{{ snapshot ?? '未读' }}</b></div>
      <div>缓存<b>{{ cached ?? '空' }}</b></div>
    </div>
    <div class="actions">
      <button type="button" :disabled="snapshot !== null" @click="read">读取数据库</button>
      <button type="button" :disabled="db === 20" @click="update">写入 20</button>
      <button type="button" :disabled="deleted" @click="invalidate">删除缓存</button>
      <button type="button" :disabled="written || snapshot === null" @click="fill">回填缓存</button>
      <button type="button" @click="reset">重置</button>
    </div>
    <small v-if="!timeline.length">假设已发生缓存未命中。依次按下四个按钮，再重置并交换最后两步，比较最终结果。</small>
    <small v-else>{{ timeline.join(' → ') }}</small>
    <output aria-live="polite">{{ !timeline.length ? '等待操作' : inconsistent
      ? '不一致，缓存仍为 10，数据库已经更新为 20。'
      : cached === null ? '缓存为空，下次查询需要访问数据库。' : '缓存与数据库的值一致。' }}</output>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; gap: 12px; margin-top: 14px; font-size: 14px; }
.state { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.state > div { border-radius: 9px; background: var(--vp-c-bg-soft); text-align: center; padding: 8px 4px; font-size: 13px; }
.state b { display: block; color: var(--vp-c-brand-1); font-size: 16px; }
.actions { display: flex; gap: 6px; flex-wrap: wrap; }
.ttl { height: 8px; border-radius: 6px; background: var(--vp-c-bg-soft); overflow: hidden; }
.ttl > div { height: 100%; background: var(--vp-c-brand-3); }
small { color: var(--vp-c-text-2); font-size: 13px; }
@media (prefers-reduced-motion: no-preference) { .ttl > div { transition: width .35s ease-out; } }
</style>
