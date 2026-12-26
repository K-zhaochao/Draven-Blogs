<script setup lang="ts">
import { computed, ref } from 'vue'

defineProps<{ kind: string }>()
const padding = ref(18)
const border = ref(4)
const margin = ref(16)
const outerWidth = computed(() => 88 + (padding.value + border.value + margin.value) * 2)

const sparse = [1, 2, 3, 4]
sparse[10] = 50
const method = ref('forEach')
const message = ref('Hello Vue!')
const visited = computed(() => {
  const indexes: number[] = []
  if (method.value === 'forEach') sparse.forEach((_, i) => indexes.push(i))
  else for (let i = 0; i < sparse.length; i++) indexes.push(i)
  return indexes
})
</script>

<template>
  <div v-if="kind === 'box'" class="figure-lab">
    <div class="example" aria-hidden="true">
      <div class="outside">
        <div class="inside" :style="{ padding: padding + 'px', margin: margin + 'px', borderWidth: border + 'px' }">
          <b>88 px</b>
        </div>
      </div>
    </div>
    <label>内边距 <input v-model.number="padding" type="range" min="0" max="30" />{{ padding }} px</label>
    <label>边框 <input v-model.number="border" type="range" min="0" max="10" />{{ border }} px</label>
    <label>外边距 <input v-model.number="margin" type="range" min="0" max="28" />{{ margin }} px</label>
    <output aria-live="polite">水平占用宽度 = 88 + 2 × ({{ padding }} + {{ border }} + {{ margin }}) = {{ outerWidth }} px</output>
    <small>固定内容宽度为 88 px。浅紫色是内边距，实线是边框，斜纹是外边距。</small>
  </div>
  <div v-else-if="kind === 'binding'" class="figure-lab">
    <label class="value">message
      <input v-model="message" type="text" autocomplete="off" maxlength="100" />
    </label>
    <output aria-live="polite">插值结果 · {{ message || '（空字符串）' }}</output>
    <div class="choices"><button type="button" @click="message = 'Hello Vue!'">恢复初始值</button></div>
  </div>
  <div v-else class="figure-lab">
    <div class="choices" role="group" aria-label="遍历方式">
      <button v-for="name in ['for', 'forEach']" :key="name" type="button"
              :aria-pressed="method === name" @click="method = name">{{ name }}</button>
    </div>
    <div class="slots" aria-hidden="true">
      <div v-for="(_, i) in sparse.length" :key="i" :class="{ visited: visited.includes(i) }">
        <small>{{ i }}</small>
        <b>{{ sparse[i] ?? '·' }}</b>
      </div>
    </div>
    <output aria-live="polite">{{ method }} 访问 {{ visited.length }} 次，索引为 {{ visited.join('、') }}</output>
    <small>圆点标记空槽。切换遍历方式，观察 4 至 9 号位置是否被访问。</small>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin-top: 16px; font-size: 14px; }
.figure-lab small { color: var(--vp-c-text-2); font-size: 13px; }
.example { display: grid; place-items: center; min-height: 184px; }
.outside { display: flow-root; outline: 1px dashed var(--vp-c-text-2); background: repeating-linear-gradient(135deg, transparent 0 4px, var(--vp-c-divider) 4px 5px); }
.inside { border: solid var(--vp-c-brand-1); background: var(--vp-c-bg); box-shadow: inset 0 0 0 32px var(--vp-c-brand-soft); }
.inside b { display: block; width: 88px; line-height: 42px; text-align: center; background: var(--vp-c-bg); }
label { display: grid; grid-template-columns: 4em 1fr 3.3em; align-items: center; gap: 10px; font-variant-numeric: tabular-nums; }
input { width: 100%; min-width: 0; height: 32px; accent-color: var(--vp-c-brand-1); }
.value { grid-template-columns: auto 1fr; }
.value input { border: 1px solid var(--vp-c-text-2); padding: 0 9px; border-radius: 6px; height: 38px; }
.choices { display: flex; gap: 8px; }
.slots { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 3px; text-align: center; }
.slots b { display: block; border-radius: 5px; background: var(--vp-c-bg-soft); line-height: 34px; }
.choices button[aria-pressed="true"], .visited b { background: var(--vp-c-brand-3); color: #fff; }
@media (prefers-reduced-motion: no-preference) {
  .slots b { transition: background-color .25s, color .25s; }
}
</style>
