<script setup lang="ts">
import { computed, ref } from 'vue'

const first = [1, 2, 3]
const second = ref([1, 5, 6])
const op = ref('difference')
const values = [1, 2, 3, 5, 6]
const merged = computed(() => op.value === 'union')
const inPlace = computed(() => op.value === 'difference_update')
const result = computed(() => values.filter(n => merged.value
  ? first.includes(n) || second.value.includes(n)
  : first.includes(n) && !second.value.includes(n)))
const formatSet = (items: number[]) => items.length ? '{' + items.join(', ') + '}' : 'set()'
function toggle(n: number) {
  second.value = second.value.includes(n)
    ? second.value.filter(x => x !== n)
    : [...second.value, n].sort((a, b) => a - b)
}
</script>

<template>
  <div class="figure-lab exercise">
    <div class="sets">
      <b>set1</b>
      <span v-for="n in values" :key="n" :class="{ member: first.includes(n) }">{{ first.includes(n) ? n : '·' }}</span>
      <b>set2</b>
      <button type="button" v-for="n in values" :key="n" :aria-pressed="second.includes(n)"
              :aria-label="'set2 中的 ' + n" @click="toggle(n)">{{ n }}</button>
      <b>{{ merged ? '并集' : '差集' }}</b>
      <span v-for="n in values" :key="n" :class="{ member: result.includes(n) }">{{ result.includes(n) ? n : '·' }}</span>
    </div>
    <div class="choices" role="group" aria-label="选择集合运算">
      <button v-for="name in ['difference', 'difference_update', 'union']" :key="name" type="button"
              :aria-pressed="op === name" @click="op = name">{{ name }}</button>
      <button type="button" @click="op = 'difference'; second = [1, 5, 6]">恢复示例</button>
    </div>
    <output aria-live="polite">
      <code>set1.{{ op }}(set2)</code> 返回 <code>{{ inPlace ? 'None' : formatSet(result) }}</code>。
      执行后 set1 为 {{ formatSet(inPlace ? result : first) }}，set2 为 {{ formatSet(second) }}。
    </output>
    <small>点击第二行的数字，试着改变两个集合的重合部分。每次运算都从上面两行的值开始。这里按大小排列，集合本身无序。</small>
  </div>
</template>

<style scoped>
.sets { display: grid; grid-template-columns: 3em repeat(5, minmax(0, 1fr)); align-items: center; gap: 6px; }
.sets :is(span, button) { min-height: 34px; text-align: center; padding: 2px; font: 14px/30px var(--vp-font-family-mono); border-radius: 7px; }
.member { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
@media (prefers-reduced-motion: no-preference) { .member { transition: background-color .2s; } }
</style>
