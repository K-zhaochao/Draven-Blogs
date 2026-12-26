<script setup lang="ts">
import { computed, ref } from 'vue'
import { Blocks, FileText } from 'lucide-vue-next'
import { data } from '../../directory.data'
import { data as labGroups } from '../../labs.data'
import { useViewParams } from './useViewParams'
import EfButton from './ui/EfButton.vue'
import EfChoice from './ui/EfChoice.vue'
import EfEmptyState from './ui/EfEmptyState.vue'
import EfListRow from './ui/EfListRow.vue'
import EfMark from './ui/EfMark.vue'
import EfPanel from './ui/EfPanel.vue'
import EfSearch from './ui/EfSearch.vue'
import EfTabs from './ui/EfTabs.vue'

const labs = new Map<string, string>()
for (const group of labGroups) {
  for (const item of group.items) {
    const article = item.url.split('#')[0]
    if (!labs.has(article)) labs.set(article, item.url)
  }
}
const category = ref('')
const query = ref('')
const order = ref('chapter')
const total = data.reduce((sum, group) => sum + group.items.length, 0)
const tabs = [
  { label: '全部', value: '', count: total },
  ...data.map(group => ({ value: group.name, label: group.name, count: group.items.length }))
]
const options = [
  { label: '章节顺序', value: 'chapter' },
  { label: '最近更新', value: 'recent' },
  { label: '含演示', value: 'labs' },
]
useViewParams({
  category: { ref: category, options: tabs.map(tab => tab.value) },
  q: { ref: query },
  sort: { ref: order, options: options.map(item => item.value) }
})
const groups = computed(() => {
  const terms = query.value.trim().toLowerCase().split(/\s+/)
  const matches = data.filter(group => !category.value || group.name === category.value)
    .map(({ name, items }) => ({
      name,
      items: items.filter(item => {
        if (order.value === 'labs' && !labs.has(item.url)) return false
        const label = [name, item.group, item.title].join(' ').toLowerCase()
        return terms.every(term => label.includes(term))
      }).map(item => ({ ...item, category: name }))
    })).filter(group => group.items.length)
  if (order.value === 'recent' && matches.length) {
    const items = matches.flatMap(group => group.items)
    items.sort((a,b) => b.date.localeCompare(a.date))
    return [{ name: '最近更新', items }]
  }
  return matches
})
const count = computed(() => groups.value.reduce((total, group) => total + group.items.length, 0))
const filtering = computed(() => category.value || query.value || order.value !== 'chapter')
function reset() {
  category.value = query.value = ''
  order.value = 'chapter'
}
</script>

<template>
  <div class="directory">
    <div class="toolbar">
      <EfSearch v-model="query" label="按标题或章节筛选" placeholder="按标题或章节筛选" />
      <EfButton href="/labs/" variant="text"><template #icon><Blocks :size="17" /></template>互动演示</EfButton>
    </div>
    <EfTabs :items="tabs" v-model="category" label="笔记分类">
      <div class="results">
        <EfChoice v-model="order" label="显示笔记" :items="options" />
        <p role="status">
          <button v-if="filtering && count" type="button" @click="reset">重置筛选</button>
          共 <strong>{{ count }}</strong> 篇笔记
        </p>
      </div>
      <EfEmptyState v-if="!count" title="没有符合条件的笔记" description="换一个关键词，或查看全部章节。">
        <EfButton size="sm" @click="reset">重置筛选</EfButton>
      </EfEmptyState>
      <EfPanel v-for="group in groups" :key="group.name" :title="group.name" :anchor="group.name.toLowerCase()">
        <template #extra v-if="order !== 'recent' && group.name !== '其他'">
          <a :href="'/notes/' + group.name + '/'" :aria-label="'进入分类 · ' + group.name">
            进入分类 <EfMark name="corner" :size="14" />
          </a>
        </template>
        <ul>
          <EfListRow v-for="item in group.items" :key="item.url" :href="item.url" compact>
            <template #start><FileText :size="15" :stroke-width="1.7" aria-hidden="true" /></template>
            <span v-if="order === 'recent'">{{ item.category }} / </span>
            <span v-if="item.group">{{ item.group }} / </span>{{ item.title }}
            <template #end><time v-if="item.date" :datetime="item.date">{{ item.date }}</time></template>
            <template #action>
              <a v-if="labs.has(item.url)" :href="labs.get(item.url)" class="to-lab" :aria-label="'互动演示 · ' + item.title" title="跳到互动演示">
                <EfMark name="play" :size="14" />
              </a>
            </template>
          </EfListRow>
        </ul>
      </EfPanel>
    </EfTabs>
  </div>
</template>

<style scoped>
.toolbar, .results, .results p { display: flex; align-items: center; flex-wrap: wrap; }
.toolbar, .results { justify-content: space-between; gap: 10px 16px; }
.toolbar { margin-bottom: 18px; }
.ef-search { width: min(100%, 420px); }
.results { margin: 11px 0 15px; }
.results p { gap: 6px; font-size: 14px; color: var(--ef-secondary); }
.results strong { color: var(--ef-ink); font: 700 17px/1 var(--ef-tech); }
.results button { padding: 6px 0; margin-right: 14px; text-decoration: underline; text-underline-offset: 4px; }
.ef-panel { background: var(--ef-paper); }
.ef-panel + .ef-panel { margin-top: 22px; }
.ef-panel ul { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); }
.ef-row:nth-child(odd) { border-right: 1px solid var(--ef-line); }
.ef-row:nth-last-child(2):nth-child(odd) { border-bottom: none; }
.directory .ef-row :deep(.ef-row-link) { padding-inline: 12px; gap: 9px; }
.ef-row span, .ef-row svg, time { color: var(--ef-secondary); }
.to-lab { display: grid; place-items: center; width: 37px; border-left: 1px solid var(--ef-line); background: var(--ef-sunken); }
.to-lab svg { color: var(--ef-ink); }
.to-lab:focus-visible { outline-offset: -3px; }
.to-lab:hover { background: var(--ef-action); }
.to-lab:hover svg { color: var(--ef-on-action); }
@media (max-width: 820px) {
  .ef-panel ul { display: block; }
  .ef-row:nth-child(odd) { border-right: 0; }
  .ef-row:nth-last-child(2):nth-child(odd) { border-bottom: 1px solid var(--ef-line); }
  .ef-row.compact :deep(.ef-row-link) { min-height: 44px; }
  .to-lab { width: 42px; }
}
@media (max-width: 600px) {
  .toolbar { margin-bottom: 12px; gap: 10px; }
  .ef-search { flex: 1; }
  .toolbar .ef-button { font-size: 14px; gap: 6px; }
  .toolbar .ef-button :deep(.ef-button-icon) { display: none; }
  .results { gap: 2px; margin: 9px 0; }
  .results p { font-size: 13px; min-height: 30px; }
  .results strong { font-size: 15px; }
  .results button { order: 1; margin: 0 0 0 10px; }
  .ef-row.compact :deep(.ef-row-link) { padding-inline: 9px; }
  .ef-row time { font-size: 11px; }
}
@media (max-width: 379px) { .ef-row :deep(.start) { display: none; } }
</style>
