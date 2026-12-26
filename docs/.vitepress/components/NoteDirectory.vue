<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, FileText, MousePointerClick, Search } from 'lucide-vue-next'
import { data } from '../../directory.data'

const category = ref('')
const query = ref('')
const groups = computed(() => {
  const terms = query.value.trim().toLowerCase().split(/\s+/)
  return data.filter(group => !category.value || group.name === category.value)
    .map(({ name, items }) => ({
      name,
      items: items.filter(item => {
        const label = [name, item.group, item.title].join(' ').toLowerCase()
        return terms.every(term => label.includes(term))
      })
    })).filter(group => group.items.length)
})
const count = computed(() => groups.value.reduce((total, group) => total + group.items.length, 0))
</script>

<template>
  <div class="directory">
    <div class="toolbar">
      <div class="filters" role="group" aria-label="笔记分类">
        <button :aria-pressed="!category" @click="category = ''">全部</button>
        <button v-for="group in data" :key="group.name"
                :aria-pressed="category === group.name" @click="category = group.name">
          {{ group.name }}
        </button>
      </div>
      <label class="filter-query">
        <Search :size="17" />
        <input v-model="query" type="search" placeholder="按标题或章节筛选" aria-label="按标题或章节筛选" />
      </label>
    </div>
    <div class="results">
      <p role="status">
        {{ count ? `共 ${count} 篇笔记` : '没有符合条件的笔记。' }}
        <button v-if="category || query" class="reset" @click="category = ''; query = ''">重置筛选</button>
      </p>
      <a href="/labs/"><MousePointerClick :size="17" />互动演示<ArrowRight :size="15" /></a>
    </div>
    <section v-for="group in groups" :key="group.name" :aria-labelledby="group.name.toLowerCase()">
      <div class="group-head">
        <h2 :id="group.name.toLowerCase()">{{ group.name }}</h2>
        <a v-if="group.name !== '其他'" :href="`/notes/${group.name}/`" :aria-label="`进入分类 · ${group.name}`">
          进入分类<ArrowRight :size="15" />
        </a>
      </div>
      <ul>
        <li v-for="item in group.items" :key="item.url">
          <a :href="item.url">
            <FileText :size="17" />
            <span><small v-if="item.group">{{ item.group }} / </small>{{ item.title }}</span>
            <time v-if="item.date" :datetime="item.date">{{ item.date }}</time>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.toolbar, .filter-query, .group-head, a {
  display: flex;
  align-items: center;
}
.toolbar { flex-wrap: wrap; justify-content: space-between; gap: 16px; margin: 28px 0 14px; }
.filter-query { border: 1px solid var(--vp-c-divider); border-radius: 10px; padding: 0 14px; gap: 10px; color: var(--vp-c-text-2); }
.filter-query:focus-within { outline: 2px solid var(--vp-c-brand-1); }
.filter-query input { min-width: 0; padding-block: 8px; flex: 1; background: transparent; color: var(--vp-c-text-1); outline: none; }
.results { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--vp-c-text-2); font-size: 14px; }
.results a { margin-left: auto; gap: 5px; color: var(--vp-c-brand-1); padding: 5px 0; }
.results a:hover { text-decoration: underline; }
.reset { color: var(--vp-c-brand-1); padding-inline: 12px; }
section { margin-top: 26px; }
.group-head { justify-content: space-between; padding-bottom: 14px; border-bottom: 1px solid var(--vp-c-divider); }
.group-head h2 { font-size: 22px; line-height: 1.5; font-weight: 700; }
.group-head a { font-size: 14px; gap: 6px; color: var(--vp-c-brand-1); }
ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 44px; margin-top: 6px; }
li a { padding: 13px 4px; gap: 10px; font-size: 15px; overflow-wrap: anywhere; border-bottom: 1px solid var(--vp-c-divider); }
li svg { color: var(--vp-c-brand-1); flex: none; }
time { margin-left: auto; font-size: 13px; white-space: nowrap; }
time, small { color: var(--vp-c-text-2); }
li a:hover { color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
@media (max-width: 820px) {
  .filter-query { width: 100%; }
  .filters button { font-size: 14px; padding-inline: 11px; }
  ul { grid-template-columns: minmax(0, 1fr); }
  time { font-size: 12px; }
}
</style>
