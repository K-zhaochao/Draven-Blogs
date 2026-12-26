<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, BookOpen, MousePointerClick, Search } from 'lucide-vue-next'
import { data } from '../../labs.data'
import FigureLab from './FigureLab.vue'

const demos = data.flatMap(group => group.items)
const examples = [
  { lab: 'bits', name: '补码换算', prompt: '拖动滑块，把 −6 调到 6。看一看符号位和后七位分别怎样变化。' },
  { lab: 'join', name: 'SQL 连接', prompt: '没有分配部门的员工会出现在结果里吗？换一种连接方式，再看看没有员工的部门。' },
  { lab: 'cache', name: '缓存命中', prompt: '先连续查两次商铺，再模拟 30 秒过去。第三次访问会查数据库吗？' },
  { lab: 'cart', name: '购物车', prompt: '在原型里的两件商品上增减份数，观察单项小计和结算金额如何联动。' },
  { lab: 'slice', name: 'Python 切片', prompt: '把步长改成负数。试试留空终点，再填入 −1，比较两次选中的字符。' },
].flatMap(example => {
  const item = demos.find(item => item.lab === example.lab)
  return item ? [{ ...example, ...item }] : []
})
const active = ref(0)
const chosen = computed(() => examples[active.value])
const query = ref('')
const visible = computed(() => {
  const terms = query.value.toLowerCase().trim().split(/\s+/)
  return data.map(group => ({
    name: group.name,
    items: group.items.filter(item => {
      const label = [item.category, item.note, item.lab, item.title].join(' ').toLowerCase()
      return terms.every(term => label.includes(term))
    })
  })).filter(g => g.items.length)
})
const count = computed(() => visible.value.reduce((total, group) => total + group.items.length, 0))
</script>

<template>
  <main class="lab-directory">
    <header>
      <h1 class="section-title">互动演示</h1>
      <a href="/notes/"><BookOpen :size="16" />全部笔记</a>
    </header>
    <div v-if="chosen" class="featured">
      <div class="intro">
        <div class="options" role="group" aria-label="选择演示">
          <button type="button" v-for="(example, index) in examples" :key="example.lab"
                  :aria-pressed="index === active" @click="active = index">{{ example.name }}</button>
        </div>
        <h2>{{ chosen.title }}</h2>
        <p>{{ chosen.prompt }}</p>
        <a :href="chosen.url">阅读笔记 · {{ chosen.note }}<ArrowRight :size="16" /></a>
      </div>
      <div class="vp-doc demo">
        <div class="note-figure"><FigureLab :key="chosen.lab" :kind="chosen.lab" /></div>
      </div>
    </div>
    <div class="toolbar">
      <h2>按章节找演示 <span role="status">{{ count }} 个</span></h2>
      <label>
        <Search :size="17" />
        <input type="search" v-model="query" placeholder="搜演示或章节" aria-label="搜演示或章节" />
      </label>
    </div>
    <p v-if="!count" class="empty-hint">没有匹配的演示。<button type="button" @click="query = ''">清除搜索</button></p>
    <section v-for="group in visible" :key="group.name" :aria-label="group.name">
      <h3><a :href="'/notes/' + group.name + '/'">{{ group.name }}<ArrowRight :size="15" /></a></h3>
      <ul>
        <li v-for="item in group.items" :key="item.url">
          <a :href="item.url">
            <MousePointerClick :size="17" />
            <span><small>{{ item.note }}</small>{{ item.title }}</span>
          </a>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
header, .toolbar, .options, a, label { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
header, .toolbar { justify-content: space-between; }
header a, .intro a, .empty-hint button { font-size: 14px; color: var(--vp-c-brand-1); }
h2 { font-weight: 700; font-size: 21px; line-height: 1.5; }
a:hover, .empty-hint button:hover { text-decoration: underline; }
.featured {
  margin: 26px 0 36px;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  align-items: center;
  gap: 32px;
  padding: clamp(20px, 3vw, 34px);
  border-radius: 22px;
  background: linear-gradient(115deg, var(--vp-c-brand-soft), var(--vp-c-bg-soft));
}
.options button { padding: 6px 10px; font-size: 13px; border-radius: 8px; color: var(--vp-c-text-1); background: var(--vp-c-bg); }
.options button[aria-pressed="true"] { color: white; background: var(--vp-c-brand-3); }
.options button:hover { box-shadow: 0 0 0 1px var(--vp-c-brand-1); }
.intro h2 { margin-top: 24px; }
.intro p { color: var(--vp-c-text-2); margin: 9px 0 17px; line-height: 1.8; font-size: 15px; }
.demo { font-family: var(--vp-font-family-base); }
.demo .note-figure { background: var(--vp-c-bg); margin: 0; }
.demo :deep(.figure-lab) { margin-top: 0; }
.toolbar span { font-weight: 500; font-size: 14px; margin-left: 6px; color: var(--vp-c-text-2); }
label { border: 1px solid var(--vp-c-divider); border-radius: 10px; padding: 0 14px; gap: 10px; color: var(--vp-c-text-2); }
label:focus-within { outline: 2px solid var(--vp-c-brand-1); }
input { min-width: 0; padding-block: 8px; flex: 1; color: var(--vp-c-text-1); outline: none; }
section { display: grid; grid-template-columns: 130px minmax(0, 1fr); gap: 18px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--vp-c-divider); }
h3 { font-size: 18px; font-weight: 650; padding-top: 9px; }
ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 26px; }
li a { padding: 10px; border-radius: 9px; flex-wrap: nowrap; font-size: 15px; gap: 10px; overflow-wrap: anywhere; }
li a:hover { text-decoration: none; background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
li svg { color: var(--vp-c-brand-1); flex: none; }
li small { color: var(--vp-c-text-2); display: block; font-size: 13px; }
@media (max-width: 860px) {
  .featured, section { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  h3 { padding-top: 0; }
}
@media (max-width: 600px) {
  .featured { padding: 14px; border-radius: 16px; margin: 20px -8px 28px; }
  .options button { padding: 5px 9px; }
  .intro h2 { margin-top: 15px; font-size: 18px; }
  .intro p { margin-bottom: 10px; }
  label { width: 100%; margin-top: 5px; }
  ul { grid-template-columns: minmax(0, 1fr); }
  li a { padding-inline: 0; }
}
</style>
