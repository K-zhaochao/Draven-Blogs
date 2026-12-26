<script setup lang="ts">
import { computed, ref } from 'vue'
import { data } from '../../labs.data'
import { useViewParams } from './useViewParams'
import FigureLab from './FigureLab.vue'
import EfButton from './ui/EfButton.vue'
import EfEmptyState from './ui/EfEmptyState.vue'
import EfListRow from './ui/EfListRow.vue'
import EfMark from './ui/EfMark.vue'
import EfPageHeader from './ui/EfPageHeader.vue'
import EfPanel from './ui/EfPanel.vue'
import EfSearch from './ui/EfSearch.vue'
import EfSectionTitle from './ui/EfSectionTitle.vue'
import EfTabs from './ui/EfTabs.vue'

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
const tabs = examples.map(example => ({ label: example.name, value: example.lab }))
const active = ref<string>(tabs[0]?.value || '')
const chosen = computed(() => examples.find(example => example.lab === active.value))
const query = ref('')
useViewParams({ demo: { ref: active, options: tabs.map(item => item.value) }, q: { ref: query } })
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
    <EfPageHeader title="互动演示" latin="Labs" />
    <EfTabs v-if="chosen" v-model="active" label="选择演示" :items="tabs">
      <div class="featured">
        <div class="intro">
          <div class="location"><span aria-hidden="true">//</span> {{ chosen.category }} / {{ chosen.note }}</div>
          <h2>{{ chosen.title }}</h2>
          <p>{{ chosen.prompt }}</p>
          <EfButton :href="chosen.url" variant="text">阅读笔记</EfButton>
        </div>
        <div class="vp-doc demo">
          <div class="note-figure"><FigureLab :key="chosen.lab" :kind="chosen.lab" /></div>
        </div>
      </div>
    </EfTabs>
    <EfSectionTitle latin="Index" anchor="demos">
      按章节找演示
      <template #action>
        <span role="status">{{ count }} 个</span>
        <EfSearch v-model="query" label="搜演示或章节" placeholder="搜演示或章节" outline />
      </template>
    </EfSectionTitle>
    <EfEmptyState v-if="!count" title="没有匹配的演示">
      <EfButton size="sm" @click="query = ''">清除搜索</EfButton>
    </EfEmptyState>
    <EfPanel v-for="group in visible" :key="group.name" :title="group.name" :level="3" :anchor="group.name.toLowerCase()">
      <template #extra>
        <a :href="'/notes/' + group.name + '/'">{{ group.name }} 笔记<EfMark name="corner" :size="13" /></a>
      </template>
      <ul>
        <EfListRow v-for="item in group.items" :key="item.url" :href="item.url" compact>
          <template #start><span class="play"><EfMark name="play" :size="15" /></span></template>
          {{ item.title }}
          <template #description>{{ item.note }}</template>
          <template #end><EfMark name="corner" /></template>
        </EfListRow>
      </ul>
    </EfPanel>
    <div class="back">
      <EfButton href="/notes/" variant="back" size="sm">全部笔记</EfButton>
    </div>
  </main>
</template>

<style scoped>
.featured {
  display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: 28px; align-items: center; padding: 24px; background: var(--ef-sunken);
}
.intro { padding: 0 12px 0 2px; }
.location { font: 500 13px/1.45 var(--ef-tech); color: var(--ef-secondary); }
.intro h2 { font-size: clamp(21px, 2vw, 29px); line-height: 1.3; font-weight: 700; margin: 7px 0 12px; }
.intro p { max-width: 26em; font-size: 15px; line-height: 1.75; }
.intro .ef-button { margin-top: 21px; }
.demo { min-width: 0; background: var(--ef-paper); padding: 18px; border-inline: 1px solid var(--ef-line); position: relative; }
.demo::before, .demo::after {
  content: ''; position: absolute; left: -1px; right: -1px; height: 13px;
  border-inline: 2px solid var(--ef-ink); pointer-events: none;
  background: linear-gradient(currentColor,currentColor) left var(--y) / 14px 2px no-repeat,
              linear-gradient(currentColor,currentColor) right var(--y) / 14px 2px no-repeat;
}
.demo::before { --y: top; top: 0; }
.demo::after { --y: bottom; bottom: 0; }
.demo .note-figure { padding: 0; margin: 0; border: 0; }
.demo :deep(.figure-lab) { margin: 0; }
.ef-section { margin-block: 27px 15px; }
.ef-section [role="status"] { font-size: 14px; color: var(--ef-secondary); }
.ef-search { width: clamp(180px, 23vw, 280px); }
.ef-panel { background: var(--ef-paper); }
.ef-panel + .ef-panel { margin-top: 20px; }
ul { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); }
.ef-row:nth-child(odd) { border-right: 1px solid var(--ef-line); }
.ef-row:nth-last-child(2):nth-child(odd) { border-bottom: 0; }
.ef-row.compact :deep(.ef-row-link) { min-height: 55px; font-size: 15px; }
.play { display: inline-grid; place-items: center; width: 24px; height: 24px; background: var(--ef-muted); }
.ef-row:hover .play { color: var(--ef-on-action); background: var(--ef-action); }
.back { display: flex; justify-content: end; margin-top: 18px; }
@media (min-width: 1600px) {
  ul { grid-template-columns: repeat(3, minmax(0,1fr)); }
  .ef-row:nth-child(n) { border-right: 1px solid var(--ef-line); border-bottom: 1px solid var(--ef-line); }
  .ef-row:nth-child(3n) { border-right: 0; }
}
@media (max-width: 850px) {
  .featured { grid-template-columns: minmax(0,1fr); gap: 16px; padding: 16px; }
  .intro { padding: 0; }
  .intro h2 { margin-block: 5px 7px; }
  .intro p { display: inline; margin-right: 12px; font-size: 14px; }
  .intro .ef-button { margin-top: 0; font-size: 14px; }
  .demo { padding: 12px; }
  ul { display: block; }
  .ef-row:nth-child(odd) { border-right: 0; }
  .ef-row:nth-last-child(2):nth-child(odd) { border-bottom: 1px solid var(--ef-line); }
}
@media (max-width: 550px) {
  .featured { padding: 13px; }
  .demo { padding-inline: 9px; }
  .ef-section { margin-block: 20px 10px; }
  .ef-section :deep(.extra) { width: 100%; flex-direction: row-reverse; justify-content: space-between; }
  .ef-search { flex: 1; max-width: 300px; }
  .ef-row.compact :deep(.ef-row-link) { font-size: 14px; }
}
</style>
