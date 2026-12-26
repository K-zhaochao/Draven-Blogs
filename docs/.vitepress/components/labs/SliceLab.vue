<script setup lang="ts">
import { computed, ref } from 'vue'
import { sliceIndexes } from '../../lib/slice'

const letters = [...'ABCDEFGH']
const positions = Array.from({ length: letters.length * 2 + 1 }, (_, i) => i - letters.length)
const start = ref<number | null>(1)
const stop = ref<number | null>(7)
const step = ref(2)
const indexes = computed(() => sliceIndexes(letters.length, start.value, stop.value, step.value))
const result = computed(() => indexes.value.map(i => letters[i]).join(''))
</script>

<template>
  <div class="figure-lab">
    <div class="sequence" aria-hidden="true">
      <div v-for="(letter, i) in letters" :key="letter">
        <small>{{ i }}</small>
        <b :class="{ chosen: indexes.includes(i) }">{{ letter }}</b>
        <small>{{ i - letters.length }}</small>
      </div>
    </div>
    <div class="controls">
      <label>起点
        <select v-model="start">
          <option :value="null">留空</option>
          <option v-for="i in positions" :key="i" :value="i">{{ i }}</option>
        </select>
      </label>
      <label>终点
        <select v-model="stop">
          <option :value="null">留空</option>
          <option v-for="i in positions" :key="i" :value="i">{{ i }}</option>
        </select>
      </label>
      <label>步长
        <select v-model="step">
          <option v-for="i in [-3, -2, -1, 1, 2, 3]" :key="i" :value="i">{{ i }}</option>
        </select>
      </label>
    </div>
    <output aria-live="polite">"ABCDEFGH"[{{ start }}:{{ stop }}:{{ step }}] → "{{ result }}"</output>
    <div class="options">
      <button type="button" @click="start = null; stop = null; step = -1">反转序列</button>
      <button type="button" @click="start = 1; stop = 7; step = 2">恢复示例</button>
    </div>
    <small>上方是正向下标，下方是负下标。试试反转后将终点改为 −1，观察结果。</small>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; gap: 12px; margin-top: 16px; font-size: 14px; }
.sequence, .controls { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 4px; text-align: center; }
.sequence b { display: block; border-radius: 6px; background: var(--vp-c-bg-soft); line-height: 36px; }
.sequence .chosen { color: #fff; background: var(--vp-c-brand-3); }
.controls { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; text-align: left; }
.controls select { display: block; width: 100%; padding: 5px 6px; appearance: auto; background: var(--vp-c-bg); border: 1px solid var(--vp-c-divider); border-radius: 6px; color: inherit; }
.options { display: flex; gap: 8px; }
output { font: 14px/1.8 var(--vp-font-family-mono); }
small { color: var(--vp-c-text-2); font-size: 13px; }
@media (prefers-reduced-motion: no-preference) {
  .sequence b { transition: color .25s, background-color .25s; }
}
</style>
