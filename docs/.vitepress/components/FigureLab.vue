<script setup lang="ts">
import { computed, defineAsyncComponent, ref } from 'vue'
import { RotateCcw } from 'lucide-vue-next'

defineProps<{ kind?: string }>()

const TreeLab = defineAsyncComponent(() => import('./labs/TreeLab.vue'))
const JavaBasicsLab = defineAsyncComponent(() => import('./labs/JavaBasicsLab.vue'))
const BackendLab = defineAsyncComponent(() => import('./labs/BackendLab.vue'))
const SetLab = defineAsyncComponent(() => import('./labs/SetLab.vue'))
const RebuildLab = defineAsyncComponent(() => import('./labs/RebuildLab.vue'))
const WorkspaceLab = defineAsyncComponent(() => import('./labs/WorkspaceLab.vue'))
const ConcurrentLab = defineAsyncComponent(() => import('./labs/ConcurrentLab.vue'))
const SqlLab = defineAsyncComponent(() => import('./labs/SqlLab.vue'))
const WebLab = defineAsyncComponent(() => import('./labs/WebLab.vue'))
const SliceLab = defineAsyncComponent(() => import('./labs/SliceLab.vue'))
const RedisLab = defineAsyncComponent(() => import('./labs/RedisLab.vue'))
const RestaurantLab = defineAsyncComponent(() => import('./labs/RestaurantLab.vue'))
const sample = '钢门123吹小雪'
const start = ref(2)
const end = ref(5)
const capacity = ref(0)
const count = ref(0)
function append(amount: number) {
  count.value += amount
  if (count.value > capacity.value) {
    capacity.value = Math.max(count.value, capacity.value ? Math.floor(capacity.value * 1.5) : 10)
  }
}

const integer = ref(10)
const arr = ref([1, 2, 3])
const binary = ref(-6)
const ascii = ref(65)
const channels = ref([255, 255, 255])
const hex = computed(() => '#' + channels.value.map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase())
const bits = computed(() => {
  const value = binary.value
  const magnitude = Math.abs(value).toString(2).padStart(7, '0')
  const negative = value < 0
  const sign = negative ? '1' : '0'
  const inverse = magnitude.replace(/[01]/g, x => x === '1' ? '0' : '1')
  return [
    ['原码', sign + magnitude],
    ['反码', sign + (negative ? inverse : magnitude)],
    ['补码', (value & 255).toString(2).padStart(8, '0')]
  ]
})
</script>

<template>
  <div v-if="kind === 'references'" class="figure-lab">
    <div class="memory" aria-live="polite">
      <div><b>a</b> 10</div><div><b>b</b> {{ integer }}</div>
      <div><b>arr1</b> [{{ arr.join(', ') }}]</div><div><b>arr2</b> [{{ arr.join(', ') }}]</div>
    </div>
    <div class="lab-actions">
      <button type="button" @click="integer++">b++</button>
      <button type="button" @click="arr[0]++">arr2[0]++</button>
      <button type="button" @click="integer = 10; arr[0] = 1"><RotateCcw :size="14" />重置</button>
    </div>
  </div>
  <div v-else-if="kind === 'bits'" class="figure-lab">
    <label>十进制 <output>{{ binary }}</output>
      <input v-model.number="binary" type="range" min="-127" max="127" aria-label="十进制整数" />
    </label>
    <div v-for="[name, digits] in bits" :key="name" class="digits">
      <b>{{ name }}</b>
      <span v-for="(digit, i) in digits" :key="i" :class="{ on: digit === '1' }">{{ digit }}</span>
    </div>
    <small>首位为符号位。为了同时显示三种表示法，取值限于 −127 到 127。</small>
  </div>
  <div v-else-if="kind === 'substring'" class="figure-lab">
    <div class="slice" aria-hidden="true">
      <div v-for="(character, i) in sample" :key="i" :class="{ selected: i >= start && i < end }">
        <small>{{ i }}</small><b>{{ character }}</b>
      </div>
    </div>
    <label>起点 {{ start }} <input v-model.number="start" type="range" min="0" :max="end" /></label>
    <label>终点 {{ end }} <input v-model.number="end" type="range" :min="start" :max="sample.length" /></label>
    <output aria-live="polite">substring({{ start }}, {{ end }}) → "{{ sample.substring(start, end) }}"</output>
  </div>
  <div v-else-if="kind === 'capacity'" class="figure-lab">
    <output aria-live="polite">元素 {{ count }} 个 · 容量 {{ capacity }} · 剩余 {{ capacity - count }} 个位置</output>
    <div class="meter" aria-hidden="true"><span :style="{ width: (capacity ? count / capacity * 100 : 0) + '%' }"></span></div>
    <div class="lab-actions">
      <button v-for="n in [1, 10, 100]" :key="n" type="button" :disabled="count + n > 10000"
              @click="append(n)">+{{ n }}</button>
      <button type="button" @click="capacity = count = 0"><RotateCcw :size="14" />重置</button>
    </div>
    <small>试试先放 10 个，再加 1 个。重置后，比较一次加入 100 个时的容量。</small>
  </div>
  <TreeLab v-else-if="kind === 'rotation' || kind === 'traversal'" :rotation="kind === 'rotation'" />
  <JavaBasicsLab v-else-if="kind === 'logic' || kind === 'loop' || kind === 'rows'" :kind="kind" />
  <BackendLab v-else-if="kind === 'maven' || kind === 'propagation' || kind === 'conditions'" :kind="kind" />
  <SetLab v-else-if="kind === 'sets'" />
  <RebuildLab v-else-if="kind === 'rebuild'" />
  <WorkspaceLab v-else-if="kind === 'workspace'" />
  <ConcurrentLab v-else-if="kind === 'cas' || kind === 'queue' || kind === 'pool'" :kind="kind" />
  <SqlLab v-else-if="kind === 'query' || kind === 'pagination' || kind === 'join'" :kind="kind" />
  <WebLab v-else-if="kind === 'box' || kind === 'sparse' || kind === 'binding'" :kind="kind" />
  <SliceLab v-else-if="kind === 'slice'" />
  <RedisLab v-else-if="kind === 'cache' || kind === 'race'" :kind="kind" />
  <RestaurantLab v-else-if="kind === 'cart' || kind === 'turnover' || kind === 'users' || kind === 'orders' || kind === 'sales'" :kind="kind" />
  <div v-else-if="kind === 'ascii'" class="figure-lab">
    <label>可打印字符<input v-model.number="ascii" type="range" min="32" max="126" /></label>
    <output class="encoding" aria-live="polite">
      <b>{{ ascii === 32 ? '空格' : String.fromCharCode(ascii) }}</b>
      <span>十进制 {{ ascii }}</span>
      <span>十六进制 {{ ascii.toString(16).toUpperCase() }}</span>
      <span>二进制 {{ ascii.toString(2).padStart(8, '0') }}</span>
    </output>
  </div>
  <div v-else-if="kind === 'rgb'" class="figure-lab">
    <label v-for="(channel, i) in ['红 R', '绿 G', '蓝 B']" :key="channel">
      {{ channel }}
      <input v-model.number="channels[i]" type="range" min="0" max="255" :aria-label="channel" />
      <output>{{ channels[i] }}</output>
    </label>
    <output class="encoding" aria-live="polite">
      <span class="swatch" :style="{ background: hex }" aria-hidden="true"></span>
      <span>rgb({{ channels.join(', ') }})</span><b>{{ hex }}</b>
    </output>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; gap: 12px; margin-top: 14px; font-size: 14px; }
.figure-lab label, .lab-actions, .lab-actions button { display: flex; align-items: center; gap: 8px; }
.figure-lab output { min-width: 3em; font-variant-numeric: tabular-nums; color: var(--vp-c-brand-1); }
.figure-lab input[type="range"] { min-width: 0; flex: 1; accent-color: var(--vp-c-brand-1); }
.figure-lab small { font-size: 13px; color: var(--vp-c-text-2); }
.lab-actions { flex-wrap: wrap; }
.lab-actions button { padding: 6px 12px; gap: 5px; }
.lab-actions button:last-child { margin-left: auto; }
.memory { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font: 14px/1.6 var(--vp-font-family-mono); }
.memory div { padding: 10px; border-radius: 7px; background: var(--vp-c-bg-soft); }
.memory b { padding-right: 6px; color: var(--vp-c-brand-1); }
.digits { display: grid; align-items: center; grid-template-columns: 3em repeat(8, 1fr); gap: 4px; }
.digits span { background: var(--vp-c-bg-soft); padding: 4px 0; text-align: center; border-radius: 6px; font: 15px/1.7 var(--vp-font-family-mono); }
.digits span:first-of-type { outline: 1px dashed var(--vp-c-text-2); }
.digits .on { color: white; background: var(--vp-c-brand-3); }
.slice { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; text-align: center; }
.slice b { display: block; padding: 6px 0; border-radius: 7px; background: var(--vp-c-bg-soft); }
.slice .selected b { color: white; background: var(--vp-c-brand-3); }
.meter { height: 14px; border-radius: 7px; background: var(--vp-c-bg-soft); overflow: hidden; }
.meter span { display: block; height: 100%; background: var(--vp-c-brand-3); }
.encoding { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 16px; font: 14px/1.7 var(--vp-font-family-mono); }
.encoding b { font-size: 18px; }
.swatch { width: 52px; height: 36px; border-radius: 6px; border: 1px solid var(--vp-c-divider); }
@media (prefers-reduced-motion: no-preference) {
  .meter span { transition: width .4s; }
  .slice b { transition: color .2s, background-color .2s; }
  .digits span { transition: background-color .18s, color .18s; }
}
</style>
