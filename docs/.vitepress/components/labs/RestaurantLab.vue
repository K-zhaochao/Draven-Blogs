<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ kind: 'cart' | 'turnover' | 'users' | 'orders' | 'sales' }>()
const cart = ref([
  { name: '人气套餐 A 计划', price: 45, quantity: 1 },
  { name: '鱼 2 斤', price: 72, quantity: 1 }
])
const total = computed(() => cart.value.reduce((sum, item) => sum + item.price * item.quantity, 0))

// 原课件 VO 代码注释里给出了三组逐日示例。只使用确切数值，不从原型图估算。
const reports = {
  turnover: [{ label: '营业额', values: [406, 1520, 75], unit: '元' }],
  users: [
    { label: '用户总量', values: [200, 210, 220], unit: '人' },
    { label: '新增用户', values: [20, 21, 10], unit: '人' }
  ],
  orders: [
    { label: '订单总数', values: [260, 210, 215], unit: '笔' },
    { label: '有效订单', values: [20, 21, 10], unit: '笔' }
  ],
  sales: [{ label: '销量', values: [260, 215, 200], unit: '份' }]
}
const index = ref(0)
const labels = computed(() => props.kind === 'sales' ? ['鱼香肉丝', '宫保鸡丁', '水煮鱼'] : ['10 月 1 日', '10 月 2 日', '10 月 3 日'])
const series = computed(() => reports[props.kind === 'cart' ? 'sales' : props.kind])
const max = computed(() => Math.ceil(Math.max(...series.value.flatMap(s => s.values)) / 100) * 100)
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const orders = sum(reports.orders[0].values)
const completed = sum(reports.orders[1].values)
const x = (i: number) => 50 + i * 100
const y = (value: number) => 130 - value / max.value * 120
const line = (values: number[]) => values.map((v, i) => x(i) + ',' + y(v)).join(' ')
</script>

<template>
  <div v-if="kind === 'cart'" class="figure-lab cart">
    <div v-for="item in cart" :key="item.name" class="product">
      <div><b>{{ item.name }}</b><small>¥{{ item.price }} × {{ item.quantity }} = ¥{{ item.price * item.quantity }}</small></div>
      <div class="amount">
        <button type="button" :aria-label="'减少一份' + item.name" :disabled="!item.quantity" @click="item.quantity--">−</button>
        <span>{{ item.quantity }}</span>
        <button type="button" :aria-label="'增加一份' + item.name" :disabled="item.quantity >= 99" @click="item.quantity++">+</button>
      </div>
    </div>
    <div class="bill">
      <output aria-live="polite">合计 ¥{{ total.toFixed(2) }}</output>
      <button type="button" @click="cart.forEach(i => i.quantity = 0)">清空</button>
      <button type="button" @click="cart.forEach(i => i.quantity = 1)">恢复示例</button>
    </div>
  </div>
  <div v-else class="figure-lab report">
    <div class="legend">
      <span v-for="(s, k) in series" :key="s.label" :class="{ alternative: k }">
        {{ s.label }}（{{ s.unit }}）
      </span>
    </div>
    <div class="graph" aria-hidden="true">
      <small v-for="n in [0, .5, 1]" :key="n" :style="{ top: (10 + n * 120) / 1.4 + '%' }">{{ (1 - n) * max }}</small>
      <svg viewBox="0 0 300 140" preserveAspectRatio="none" focusable="false">
        <path d="M0,10H300M0,70H300M0,130H300" stroke="var(--vp-c-divider)" stroke-dasharray="3 2" />
        <line :x1="x(index)" :x2="x(index)" y1="8" y2="130" stroke="var(--vp-c-text-2)" stroke-dasharray="3 4" />
        <g v-for="(s, k) in series" :key="s.label" :class="{ alternative: k }">
          <template v-if="kind === 'sales'">
            <rect v-for="(value, i) in s.values" :key="i" :x="x(i) - 20" :y="y(value)"
                  width="40" :height="130 - y(value)" rx="3" :opacity="i === index ? 1 : .6" />
          </template>
          <template v-else>
            <polyline :points="line(s.values)" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
          </template>
        </g>
      </svg>
      <template v-if="kind !== 'sales'">
        <div v-for="(s, k) in series" :key="s.label" :class="{ alternative: k }">
          <i v-for="(value, i) in s.values" :key="i" :class="{ current: i === index }"
             :style="{ left: x(i) / 3 + '%', top: y(value) / 1.4 + '%' }"></i>
        </div>
      </template>
      <div class="hit">
        <div v-for="(name, i) in labels" :key="name" @pointerenter="index = i" @click="index = i"></div>
      </div>
    </div>
    <div class="switch" role="group" :aria-label="kind === 'sales' ? '选择商品' : '选择示例日期'">
      <button v-for="(name, i) in labels" :key="name" type="button" :aria-pressed="i === index"
              @click="index = i">{{ name }}</button>
    </div>
    <output aria-live="polite">
      {{ labels[index] }} · {{ series.map(s => s.label + ' ' + s.values[index] + ' ' + s.unit).join('，') }}
    </output>
    <small v-if="kind === 'orders'">三日完成率 = {{ completed }} ÷ {{ orders }} ≈ {{ (completed / orders * 100).toFixed(2) }}%</small>
    <small v-else-if="kind === 'turnover'">三日合计 {{ sum(reports.turnover[0].values).toLocaleString('zh-CN') }} 元</small>
  </div>
</template>

<style scoped>
.figure-lab { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin-top: 15px; font-size: 14px; font-variant-numeric: tabular-nums; }
small { display: block; color: var(--vp-c-text-2); font-size: 13px; }
.product, .bill, .amount, .legend { display: flex; align-items: center; gap: 6px; }
.product { justify-content: space-between; border-bottom: 1px solid var(--vp-c-divider); padding: 4px 0 12px; }
.amount button { font-size: 18px; width: 34px; }
.amount span { min-width: 2em; text-align: center; }
.bill, .legend { flex-wrap: wrap; }
.bill output { margin-right: auto; font-weight: 650; color: var(--vp-c-brand-1); font-size: 16px; }
.report { --report-accent: #137767; }
:global(.dark) .report { --report-accent: #64dcc7; }
.legend { gap: 4px 12px; }
.legend span { font-size: 13px; }
.legend span::before { content: ''; display: inline-block; background: var(--vp-c-brand-1); border-radius: 50%; width: 9px; height: 9px; margin-right: 6px; }
.legend .alternative::before { background: var(--report-accent); border-radius: 1px; }
.graph { position: relative; height: clamp(145px, 27vw, 210px); margin-left: 40px; }
.graph small { position: absolute; right: calc(100% + 8px); transform: translateY(-50%); font-size: 12px; white-space: nowrap; }
.graph svg { width: 100%; height: 100%; overflow: visible; }
.graph g { color: var(--vp-c-brand-1); fill: currentColor; }
.graph .alternative { color: var(--report-accent); }
.graph .alternative polyline { stroke-dasharray: 6 3; }
.graph i { position: absolute; border-radius: 50%; width: 8px; height: 8px; background: var(--vp-c-brand-1); transform: translate(-50%, -50%); }
.graph .alternative i { border-radius: 1px; background: var(--report-accent); }
.graph i.current { transform: translate(-50%, -50%) scale(1.5); outline: 1px solid var(--vp-c-bg); }
.hit, .switch { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.hit { position: absolute; inset: 0; cursor: crosshair; }
.switch { margin-left: 40px; gap: 4px; }
.switch button { padding: 4px 1px; white-space: normal; border-color: transparent; }
.switch button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
@media (max-width: 380px) { .switch button { font-size: 12px; } }
@media (prefers-reduced-motion: no-preference) {
  .graph rect { transform-origin: 0 130px; animation: grow .5s ease-out; transition: opacity .25s; }
  .graph i { transition: transform .18s; }
  @keyframes grow { from { transform: scaleY(0); } }
}
</style>
