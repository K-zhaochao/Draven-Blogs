<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { ArrowUpRight, ArrowDownWideNarrow, ChevronDown, LayoutGrid, List, ListCollapse, UnfoldVertical } from 'lucide-vue-next'
import { data } from '../../projects/projects.data'
import { PROJECT_CATEGORY_GROUPS, type Project } from '../shared/project'
import ProjectCard from './ProjectCard.vue'
import ProjectModal from './ProjectModal.vue'
import ProjectTable from './ProjectTable.vue'
import { useViewParams } from './useViewParams'
import EfButton from './ui/EfButton.vue'
import EfEmptyState from './ui/EfEmptyState.vue'
import EfPageHeader from './ui/EfPageHeader.vue'
import EfSearch from './ui/EfSearch.vue'
import EfSegmented from './ui/EfSegmented.vue'
import EfTabs from './ui/EfTabs.vue'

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
  { key: 'name', text: '名称升序' },
  { key: 'name-desc', text: '名称降序' },
  { key: 'oldest', text: '最早推送' },
  { key: 'least', text: '收藏最少' },
]
const tabs = [
  { value: '', label: '全部', count: data.length },
  ...groups.map(group => ({ value: group.category, label: group.text, count: group.count }))
]
const view = ref('table')
const views = [
  { label: '表格视图', value: 'table', icon: List },
  { label: '卡片视图', value: 'grid', icon: LayoutGrid }
]
const expanded = ref<string[]>([])
useViewParams({
  category: { ref: category, options: tabs.map(item => item.value) },
  q: { ref: query },
  sort: { ref: sort, options: ordering.map(option => option.key) },
  view: { ref: view, options: views.map(item => item.value) }
})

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
  switch (sort.value) {
    case 'recent': return result.sort((a,b) => (b.lastPush || '').localeCompare(a.lastPush || ''))
    case 'oldest': return result.sort((a,b) => (a.lastPush || '').localeCompare(b.lastPush || ''))
    case 'stars': return result.sort((a,b) => b.stars - a.stars)
    case 'least': return result.sort((a,b) => a.stars - b.stars)
    case 'name': return result.sort((a,b) => a.title.localeCompare(b.title, 'zh-CN'))
    case 'name-desc': return result.sort((a,b) => b.title.localeCompare(a.title, 'zh-CN'))
    default: return result
  }
})
const allOpen = computed(() => visible.value.length > 0 && visible.value.every(item => expanded.value.includes(item.slug)))
function toggleAll() {
  expanded.value = allOpen.value ? [] : visible.value.map(project => project.slug)
}
function reset() {
  category.value = query.value = ''
  sort.value = 'recommended'
  expanded.value = []
}
</script>

<template>
  <main class="project-browser">
    <EfPageHeader title="项目实战" latin="Projects" />
    <div class="toolbar">
      <EfSearch v-model="query" label="搜项目名或技术栈" placeholder="搜项目名或技术栈" />
      <EfButton variant="text" href="https://github.com/K-zhaochao?tab=repositories" target="_blank" rel="noopener noreferrer">
        <template #icon><span class="vpi-social-github" aria-hidden="true"></span></template>
        GitHub 仓库<template #end><ArrowUpRight :size="15" /></template>
      </EfButton>
    </div>
    <EfEmptyState v-if="!data.length" title="暂时还没有公开的项目" />
    <EfTabs v-else :items="tabs" label="项目分类" v-model="category">
      <div class="results">
        <div class="count">
          <span role="status">共 <strong>{{ visible.length }}</strong> 个项目</span>
          <button v-if="visible.length && (category || query || sort !== 'recommended')" type="button" @click="reset">重置筛选</button>
        </div>
        <div class="controls">
          <label class="sort">
            <ArrowDownWideNarrow :size="16" />
            <select v-model="sort" aria-label="项目排序">
              <option v-for="option in ordering" :key="option.key" :value="option.key">{{ option.text }}</option>
            </select>
            <ChevronDown :size="14" />
          </label>
          <button v-if="view === 'table'" type="button" class="expand" :disabled="!visible.length" @click="toggleAll">
            <component :is="allOpen ? ListCollapse : UnfoldVertical" :size="15" />
            {{ allOpen ? '全部收起' : '全部展开' }}
          </button>
          <EfSegmented v-model="view" label="项目视图" :items="views" />
        </div>
      </div>
      <EfEmptyState v-if="!visible.length" title="没有符合条件的项目" description="可以尝试语言、框架或 GitHub 仓库名。">
        <EfButton @click="reset" size="sm">重置筛选</EfButton>
      </EfEmptyState>
      <ProjectTable v-else-if="view === 'table'" :projects="visible" v-model:sort="sort" v-model:expanded="expanded"
                    @select="selected = $event" />
      <div v-else class="project-grid">
        <ProjectCard v-for="project in visible" :key="project.slug" :project="project" @select="selected = $event" />
      </div>
    </EfTabs>
    <ProjectModal v-if="selected" :project="selected" @close="selected = undefined" />
  </main>
</template>

<style scoped>
.toolbar, .results, .count, .controls, .sort, .expand { display: flex; align-items: center; }
.toolbar, .results { justify-content: space-between; gap: 12px; }
.toolbar { margin-bottom: 18px; }
.ef-search { width: min(100%, 420px); }
.toolbar .ef-button { font-size: 14px; }
.results { margin: 13px 0; flex-wrap: wrap; font-size: 14px; }
.count { gap: 20px; color: var(--ef-secondary); }
.count strong { font: 700 17px/1 var(--ef-tech); color: var(--ef-ink); }
.count button { text-decoration: underline; text-underline-offset: 4px; min-height: 28px; }
.controls { gap: 9px; }
.sort { position: relative; }
.sort svg { position: absolute; pointer-events: none; }
.sort svg:first-child { left: 11px; }
.sort svg:last-child { right: 10px; }
.sort select { appearance: none; border: none; border-radius: 0; padding: 0 32px 0 36px; }
.expand, .sort select { background: var(--ef-sunken); color: inherit; height: 36px; cursor: pointer; }
.expand { gap: 7px; padding: 0 14px; }
.sort select:hover, .expand:enabled:hover { background: var(--ef-muted); }
.expand:disabled { opacity: .45; cursor: default; }
.project-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(380px,100%),1fr)); gap: 16px; }
@media (max-width: 660px) {
  .results { gap: 5px; margin: 7px 0 11px; }
  .count { min-height: 27px; font-size: 13px; }
  .controls { width: 100%; justify-content: space-between; gap: 4px; }
  .toolbar { gap: 11px; margin-bottom: 12px; }
  .toolbar .ef-button { gap: 3px; }
  .toolbar :deep(.ef-button-icon) { display: none; }
  .ef-search { flex: 1; }
}
@media (max-width: 410px) {
  .sort select { padding: 0 25px 0 9px; }
  .sort svg:first-child { display: none; }
  .sort svg:last-child { right: 6px; }
  .expand { padding: 0 9px; gap: 4px; }
}
@media (max-width: 355px) {
  .expand svg { display: none; }
  .toolbar .ef-button { font-size: 13px; }
}
</style>
