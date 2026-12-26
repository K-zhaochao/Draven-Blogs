<script setup lang="ts">
import { computed, ref } from 'vue'
import { RotateCcw } from 'lucide-vue-next'

const props = defineProps<{ rotation: boolean }>()
type Tree = number | [number, Tree | null, Tree | null]
type Point = { id: number, x: number, y: number }
type State = [string, Tree]
const rotations: State[][] = [
  [
    ['7 的左子树偏高，路径从 7 到 4 再到 2。', [7, [4, [2, 1, null], 5], 10]],
    ['以 7 为支点右旋，4 上升，5 移到 7 的左边。', [4, [2, 1, null], [7, 5, 10]]]
  ],
  [
    ['6 在 4 的右子树中，7 失衡。', [7, [4, 2, [5, null, 6]], 10]],
    ['先对 4 左旋，5 接替 4 的位置。', [7, [5, [4, 2, null], 6], 10]],
    ['再对 7 右旋，5 成为根，6 移到 7 的左边。', [5, [4, 2, null], [7, 6, 10]]]
  ],
  [
    ['7 的右子树偏高，路径从 7 到 10 再到 11。', [7, 4, [10, 9, [11, null, 12]]]],
    ['以 7 为支点左旋，10 上升，9 移到 7 的右边。', [10, [7, 4, 9], [11, null, 12]]]
  ],
  [
    ['8 在 10 的左子树中，7 失衡。', [7, 4, [10, [9, 8, null], 11]]],
    ['先对 10 右旋，让 9 接替 10 的位置。', [7, 4, [9, 8, [10, null, 11]]]],
    ['再对 7 左旋，9 成为根，8 移到 7 的右边。', [9, [7, 4, 8], [10, null, 11]]]
  ]
]
const example: Tree = [7, [4, [2, 1, 3], [5, null, 6]], [10, null, [11, null, 12]]]
const names = props.rotation ? ['左左', '左右', '右右', '右左'] : ['前序', '中序', '后序', '层序']
const mode = ref(0)
const frame = ref(0)
const states = computed(() => rotations[mode.value])

// 中序遍历用于布局，节点的 key 保持不变，让旋转前后的同一个数移动到新位置。
const graph = computed(() => {
  const tree = props.rotation ? states.value[frame.value][1] : example
  const points: Point[] = []
  const edges: [Point, Point][] = []
  const order: number[] = []
  function draw(node: Tree, depth: number): Point {
    const [id, left, right] = typeof node === 'number' ? [node, null, null] : node
    const point = { id, x: 0, y: depth * 64 + 25 }
    if (mode.value === 0) order.push(id)
    if (left !== null) edges.push([point, draw(left, depth + 1)])
    if (mode.value === 1) order.push(id)
    points.push(point)
    if (right !== null) edges.push([point, draw(right, depth + 1)])
    if (mode.value === 2) order.push(id)
    return point
  }
  const root = draw(tree, 0)
  if (mode.value === 3) order.push(...points.slice().sort((a, b) => a.y - b.y).map(p => p.id))
  points.forEach((p, i) => { p.x = 30 + i * 360 / (points.length - 1) })
  return { points, edges, order, root }
})
const end = computed(() => props.rotation ? states.value.length - 1 : graph.value.order.length)
const visited = computed(() => props.rotation ? [] : graph.value.order.slice(0, frame.value))
const current = computed(() => props.rotation ? graph.value.root.id : visited.value.at(-1))
const summary = computed(() => props.rotation ? states.value[frame.value][0]
  : visited.value.length ? visited.value.join(' → ') : '点击下一步，按选中的次序访问节点。')
</script>

<template>
  <div class="figure-lab tree">
    <div class="modes" role="group" :aria-label="rotation ? '失衡类型' : '遍历顺序'">
      <button v-for="(name, i) in names" :key="name" type="button" :aria-pressed="mode === i"
              @click="mode = i; frame = 0">{{ name }}</button>
    </div>
    <svg viewBox="0 0 420 242" role="img" :aria-label="names[mode] + '，根节点 ' + graph.root.id + '，' + summary">
      <g :key="rotation ? mode + '-' + frame : 'fixed'" class="edges">
        <line v-for="([a, b]) in graph.edges" :key="b.id" :x1="a.x" :y1="a.y" :x2="b.x" :y2="b.y" />
      </g>
      <g v-for="p in graph.points" :key="p.id" :style="{ transform: 'translate(' + p.x + 'px,' + p.y + 'px)' }"
         class="node" :class="{ visited: visited.includes(p.id), active: current === p.id }">
        <circle r="19" />
        <text text-anchor="middle" dy=".34em">{{ p.id }}</text>
      </g>
    </svg>
    <output aria-live="polite">{{ summary }}</output>
    <div class="tree-controls">
      <button type="button" :disabled="!frame" @click="frame--">上一步</button>
      <span>{{ frame }} / {{ end }}</span>
      <button type="button" :disabled="frame === end" @click="frame++">下一步</button>
      <button type="button" @click="frame = 0"><RotateCcw :size="14" />重置</button>
    </div>
  </div>
</template>

<style scoped>
.tree { display: grid; gap: 12px; margin-top: 16px; font-size: 14px; }
.tree svg { width: 100%; max-width: 420px; justify-self: center; }
.edges { stroke: var(--vp-c-text-2); stroke-width: 1.5; }
.node circle { fill: var(--vp-c-bg); stroke: var(--vp-c-text-2); stroke-width: 1.5; }
.node text { font: 600 17px var(--vp-font-family-mono); fill: var(--vp-c-text-1); }
.node.visited circle { fill: var(--vp-c-bg-soft); stroke: var(--vp-c-brand-1); stroke-width: 2.5; }
.node.active circle { fill: var(--ef-ink); stroke: var(--ef-ink); }
.node.active text { fill: var(--ef-paper); }
.modes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.modes [aria-pressed="true"] { color: var(--ef-paper); background: var(--ef-ink); }
.tree output { color: var(--vp-c-text-1); font-variant-numeric: tabular-nums; }
.tree-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.tree-controls span { color: var(--vp-c-text-2); font-size: 13px; min-width: 3em; text-align: center; }
.tree-controls button:last-child { margin-left: auto; }
@media (prefers-reduced-motion: no-preference) {
  .node { transition: transform .5s ease-in-out; }
  .node circle { transition: fill .24s; }
  .edges { animation: connect .58s ease; }
  @keyframes connect { 0%, 55% { opacity: 0; } to { opacity: 1; } }
}
</style>
