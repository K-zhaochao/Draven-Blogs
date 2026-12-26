<script setup lang="ts">
import EfSlider from '../ui/EfSlider.vue'
import { computed, ref } from 'vue'

defineProps<{ kind: 'logic' | 'loop' | 'rows' }>()
const left = ref(false)
const right = ref(true)
const operation = ref('&&')
const skipped = computed(() => operation.value === '&&' && !left.value || operation.value === '||' && left.value)
const result = computed(() => operation.value.startsWith('&') ? left.value && right.value : left.value || right.value)

const instruction = ref('continue')
const trigger = ref(3)
const turns = [1, 2, 3, 4, 5]
const printed = computed(() => turns.filter(i => i < trigger.value || (instruction.value === 'continue' && i > trigger.value)))

const assigned = ref(0)
const rows = [[11, 22], [44, 55, 66]]
const statements = ['int[][] arr = new int[2][3];', 'arr[0] = arr1;', 'arr[1] = arr2;']
</script>

<template>
  <div v-if="kind === 'logic'" class="figure-lab exercise">
    <div class="choices" role="group" aria-label="逻辑运算符">
      <button v-for="op in ['&', '&&', '|', '||']" :key="op" type="button"
              :aria-pressed="operation === op" @click="operation = op">{{ op }}</button>
    </div>
    <div class="expression">
      <button type="button" :aria-label="'左侧 ' + left" @click="left = !left">{{ left }}</button>
      <b>{{ operation }}</b>
      <button type="button" :aria-label="'右侧 ' + right" :class="{ skipped }" @click="right = !right">{{ right }}</button>
      <span>=</span><b>{{ result }}</b>
    </div>
    <output aria-live="polite">结果为 {{ result }}。{{ skipped ? '左侧已经决定结果，跳过右侧。' : '左右两侧都会求值。' }}</output>
    <small>点布尔值可以取反。保持左侧为 false，比较 &amp; 和 &amp;&amp; 对右侧求值的影响。</small>
  </div>
  <div v-else-if="kind === 'loop'" class="figure-lab exercise">
    <div class="choices" role="group" aria-label="循环跳转语句">
      <button v-for="word in ['continue', 'break']" :key="word" type="button"
              :aria-pressed="instruction === word" @click="instruction = word">{{ word }}</button>
    </div>
    <label>触发位置 <EfSlider v-model="trigger" min="1" max="5" />第 {{ trigger }} 轮</label>
    <div class="track" aria-hidden="true">
      <div v-for="i in turns" :key="i" :class="{ done: printed.includes(i), jump: i === trigger }">
        <b>{{ i }}</b>
        {{ printed.includes(i) ? '打印' : i !== trigger ? '未到' : instruction === 'break' ? '退出' : '跳过' }}
      </div>
    </div>
    <output aria-live="polite">i = {{ trigger }} 时执行 {{ instruction }}。{{ printed.length ? '依次打印第 ' + printed.join('、') + ' 个包子。' : '没有打印任何内容。' }}</output>
  </div>
  <div v-else class="figure-lab exercise">
    <code>{{ statements[assigned] }}</code>
    <div class="arrays" v-for="(row, i) in rows" :key="i">
      <b>arr[{{ i }}]</b>
      <span aria-hidden="true">→</span>
      <div :class="{ done: assigned > i }">
        {{ assigned > i ? 'arr' + (i + 1) : '初始行' }} [{{ assigned > i ? row.join(', ') : '0, 0, 0' }}]
      </div>
    </div>
    <div class="choices">
      <button type="button" :disabled="assigned === 2" @click="assigned++">下一条赋值</button>
      <button type="button" :disabled="!assigned" @click="assigned = 0">重置</button>
    </div>
    <output aria-live="polite">arr.length 始终为 2，arr[0].length 为 {{ assigned ? 2 : 3 }}，arr[1].length 为 3。</output>
  </div>
</template>

<style scoped>
.expression, .arrays { display: grid; align-items: center; gap: 8px; font: 14px/1.65 var(--vp-font-family-mono); }
.expression { grid-template-columns: 1fr auto 1fr auto 1fr; text-align: center; }
.expression button { font: inherit; }
.expression .skipped { text-decoration: line-through; border-style: dashed; color: var(--vp-c-text-2); }
.track { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; text-align: center; font-size: 13px; }
.track b { display: block; font-size: 17px; }
.track > div, .arrays div { padding: 7px 2px; background: var(--vp-c-bg-soft); }
.track .done, .arrays .done { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.track .jump { outline: 1px dashed var(--vp-c-brand-1); }
.arrays { grid-template-columns: auto auto minmax(0, 1fr); }
.arrays div { padding-inline: 9px; }
@media (prefers-reduced-motion: no-preference) {
  .track div, .arrays div { transition: background-color .25s, color .25s; }
}
</style>
