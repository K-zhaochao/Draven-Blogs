<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { ArrowUpRight, ArrowDownWideNarrow, ChevronDown, Search } from 'lucide-vue-next'
import { data } from '../../projects/projects.data'
import { PROJECT_CATEGORY_GROUPS, type Project } from '../shared/project'
import ProjectCard from './ProjectCard.vue'
import ProjectModal from './ProjectModal.vue'

const groups = PROJECT_CATEGORY_GROUPS.map(group => ({
  ...group, count: data.filter(p => p.category === group.category).length
})).filter(g => g.count)
const selected = shallowRef<Project>()
const category = ref('')
const query = ref('')
const sort = ref('recommended')
const ordering = [
  { key: 'recommended', text: '推荐顺序' },
  { key: 'recent', text: '最近推送' },
  { key: 'stars', text: '收藏最多' },
]

const normalize = (text: string) => text.toLowerCase().replace(/[\s_-]+/g, '')
const projects = data.map(project => ({
  project,
  text: normalize([
    project.title, project.description, project.githubUrl?.split('/').pop(), project.language,
    groups.find(g => g.category === project.category)?.text, ...project.techStack
  ].join('·'))
}))

const visible = computed(() => {
  const terms = query.value.trim().split(/\s+/).map(normalize)
  const result = projects
    .filter(({ project, text }) => (!category.value || category.value === project.category) && terms.every(t => text.includes(t)))
    .map(entry => entry.project)
  if (sort.value === 'recent') result.sort((a, b) => (b.lastPush || '').localeCompare(a.lastPush || ''))
  if (sort.value === 'stars') result.sort((a, b) => b.stars - a.stars)
  return result
})

// 详情页返回列表时恢复筛选，也可以直接分享当前视图。
onMounted(() => {
  const params = new URLSearchParams(location.search)
  category.value = groups.find(g => g.category === params.get('category'))?.category || ''
  query.value = params.get('q') || ''
  sort.value = ordering.find(o => o.key === params.get('sort'))?.key || 'recommended'
})
watch([category, query, sort], () => {
  const url = new URL(location.href)
  const filters = { category: category.value, q: query.value.trim(), sort: sort.value === 'recommended' ? '' : sort.value }
  for (const [key, value] of Object.entries(filters)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  if (url.href !== location.href) history.replaceState(history.state, '', url)
})

function reset() {
  category.value = ''
  query.value = ''
  sort.value = 'recommended'
}
</script>

<template>
  <main>
    <header>
      <h1 class="section-title">项目实战</h1>
      <a href="https://github.com/K-zhaochao?tab=repositories" target="_blank" rel="noopener noreferrer">
        <span class="vpi-social-github" aria-hidden="true"></span>GitHub 仓库<ArrowUpRight :size="15" />
      </a>
    </header>
    <p class="section-lead">从课上的后端练习，到我给自己和同学做的工具。点开项目，可以找到源码、使用方法和相关笔记。</p>
    <p v-if="!data.length" class="empty-hint">暂时还没有公开的项目。</p>
    <template v-else>
      <div class="toolbar">
        <div class="filters" role="group" aria-label="项目分类">
          <button type="button" :aria-pressed="!category" @click="category = ''">
            全部<small>{{ data.length }}</small>
          </button>
          <button v-for="group in groups" :key="group.category" type="button"
                  :aria-pressed="category === group.category" @click="category = group.category">
            {{ group.text }}<small>{{ group.count }}</small>
          </button>
        </div>
        <label class="search">
          <Search :size="17" />
          <input v-model="query" type="search" maxlength="120" placeholder="搜项目名或技术栈" aria-label="搜项目名或技术栈" />
        </label>
      </div>
      <div class="results">
        <p role="status">{{ visible.length ? `共 ${visible.length} 个项目` : '没有符合条件的项目' }}</p>
        <button v-if="category || query || sort !== 'recommended'" type="button" @click="reset">重置筛选</button>
        <label class="sort">
          <ArrowDownWideNarrow :size="16" />
          <select v-model="sort" aria-label="项目排序">
            <option v-for="option in ordering" :key="option.key" :value="option.key">{{ option.text }}</option>
          </select>
          <ChevronDown :size="14" />
        </label>
      </div>
      <div class="project-grid">
        <ProjectCard v-for="project in visible" :key="project.slug" :project="project" @select="selected = $event" />
      </div>
      <ProjectModal v-if="selected" :project="selected" @close="selected = undefined" />
    </template>
  </main>
</template>

<style scoped>
header, header a, .toolbar, .search, .results, .sort {
  display: flex;
  align-items: center;
  gap: 8px;
}
header, .toolbar { justify-content: space-between; flex-wrap: wrap; }
header a { font-size: 14px; color: var(--vp-c-brand-1); }
header a:hover, .results button:hover { text-decoration: underline; }
.toolbar { margin: 30px 0 10px; gap: 14px; }
.filters button { padding: 8px 13px; }
.filters small { font-size: 12px; margin-left: 6px; font-variant-numeric: tabular-nums; }
.search { color: var(--vp-c-text-2); border: 1px solid var(--vp-c-divider); border-radius: 10px; padding: 0 13px; }
.search:focus-within { outline: 2px solid var(--vp-c-brand-1); }
.search input { width: 174px; min-width: 0; flex: 1; padding: 8px 0; outline: none; background: transparent; color: var(--vp-c-text-1); }
.results { margin: 8px 0 15px; color: var(--vp-c-text-2); font-size: 14px; flex-wrap: wrap; }
.results button { padding: 6px; color: var(--vp-c-brand-1); }
.sort { position: relative; margin-left: auto; }
.sort svg { position: absolute; pointer-events: none; }
.sort svg:last-child { right: 0; }
.sort select { padding: 6px 19px 6px 21px; cursor: pointer; appearance: none; background: var(--vp-c-bg); }
@media (max-width: 1060px) {
  .search { width: 100%; }
}
@media (max-width: 748px) {
  .filters { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); }
  .filters button { padding-inline: 0; }
  .filters small { margin-left: 4px; }
}
@media (max-width: 370px) {
  .filters small { display: none; }
  .filters button, .results { font-size: 13px; }
}
</style>
