<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { ExternalLink, Star } from 'lucide-vue-next'
import { PROJECT_CATEGORY_GROUPS, type Project } from '../shared/project'
import EfMark from './ui/EfMark.vue'
import EfSortHeader from './ui/EfSortHeader.vue'
import EfTag from './ui/EfTag.vue'

defineProps<{ projects: Project[] }>()
defineEmits<{ select: [project: Project] }>()
const sort = defineModel<string>('sort', { required: true })
const expanded = defineModel<string[]>('expanded', { required: true })
const category = Object.fromEntries(PROJECT_CATEGORY_GROUPS.map(item => [item.category, item.text]))

// 窄屏会隐藏部分列。展开行若跨过隐藏列，浏览器会为多出的列预留空白。
const header = ref<HTMLTableRowElement>()
const columns = ref(8)
function measureColumns() {
  if (!header.value) return
  const visible = Array.from(header.value.cells).filter(cell => cell.getClientRects().length)
  if (visible.length) columns.value = visible.length
}
onMounted(measureColumns)
useResizeObserver(header, measureColumns)

function toggle(slug: string) {
  expanded.value = expanded.value.includes(slug)
    ? expanded.value.filter(item => item !== slug)
    : [...expanded.value, slug]
}
</script>

<template>
  <table class="project-table">
    <caption class="visually-hidden">GitHub 项目，点项目名预览，展开行查看简介和技术栈。</caption>
    <thead>
      <tr ref="header">
        <th scope="col" class="switch"><span class="visually-hidden">展开简介</span></th>
        <EfSortHeader title="项目名称" ascending="name" descending="name-desc" v-model="sort" class="project-name" />
        <th class="kind" scope="col">分类</th>
        <th class="language" scope="col">主要语言</th>
        <th class="technology" scope="col">技术栈</th>
        <EfSortHeader title="最近推送" ascending="oldest" descending="recent" v-model="sort" newest class="last-push" />
        <EfSortHeader title="收藏" ascending="least" descending="stars" v-model="sort" newest class="stars" />
        <th class="actions" scope="col">操作</th>
      </tr>
    </thead>
    <tbody v-for="(project, index) in projects" :key="project.slug" :class="{ expanded: expanded.includes(project.slug), ruled: !((index+1) % 5) }">
      <tr class="main-row">
        <td class="switch">
          <button type="button" class="expand" :aria-expanded="expanded.includes(project.slug)" :aria-controls="'info-' + project.slug"
                  :aria-label="(expanded.includes(project.slug) ? '收起' : '展开') + '简介 · ' + project.title" @click="toggle(project.slug)">
            <EfMark name="play" :size="13" />
          </button>
        </td>
        <th scope="row" class="project-name">
          <button type="button" aria-haspopup="dialog" :aria-label="project.title + '，预览项目'" @click="$emit('select', project)">{{ project.title }}</button>
          <small>{{ category[project.category] }}<template v-if="project.language"> / {{ project.language }}</template></small>
        </th>
        <td class="kind"><EfTag>{{ category[project.category] }}</EfTag></td>
        <td class="language">{{ project.language || '—' }}</td>
        <td class="technology"><span :title="project.techStack.join(' / ')">{{ project.techStack.join(' / ') || '—' }}</span></td>
        <td class="last-push"><time :datetime="project.lastPush">{{ project.lastPush || '—' }}</time></td>
        <td class="stars"><span><Star :size="13" aria-hidden="true" />{{ project.stars }}</span></td>
        <td class="actions">
          <div>
            <a v-if="project.websiteUrl" class="visit" :href="project.websiteUrl" target="_blank" rel="noopener noreferrer"
               :aria-label="'访问网站 · ' + project.title" title="访问网站"><ExternalLink :size="15" /></a>
            <a v-if="project.githubUrl" class="repo" :href="project.githubUrl" target="_blank" rel="noopener noreferrer"
               :aria-label="'GitHub · ' + project.title" title="GitHub 源码"><span class="vpi-social-github" aria-hidden="true"></span></a>
            <a class="details" :href="project.url" :aria-label="'项目详情 · ' + project.title">详情<EfMark name="corner" :size="14" /></a>
          </div>
        </td>
      </tr>
      <tr class="info" v-show="expanded.includes(project.slug)" :id="'info-' + project.slug">
        <td :colspan="columns">
          <div class="metadata">
            <p>{{ project.description }}</p>
            <div class="tags">
              <EfTag v-if="project.status" variant="inverse">{{ project.status }}</EfTag>
              <EfTag v-for="tag in project.techStack" :key="tag">{{ tag }}</EfTag>
            </div>
            <div class="summary">
              <span v-if="project.lastPush">最近推送 {{ project.lastPush }}</span>
              <span>{{ project.stars }} 个收藏</span>
            </div>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.project-table {
  table-layout: fixed; width: 100%; text-align: left; border-collapse: separate; border-spacing: 0;
  font-size: 14px; font-variant-numeric: tabular-nums;
}
th, td { padding: 0 10px; text-align: left; vertical-align: middle; }
thead { color: var(--ef-paper); background: var(--ef-ink); font-size: 13px; line-height: 1.25; }
thead th { font-weight: 500; }
tbody th { font-weight: 550; }
tbody .main-row > * { height: 48px; border-bottom: 1px solid var(--ef-line); transition: background-color .17s; }
tbody.ruled .main-row > * { border-color: var(--ef-line-strong); }
tbody .main-row:hover > *, tbody.expanded .main-row > * { background: var(--ef-hover); }
tbody.expanded .switch { box-shadow: inset 4px 0 var(--ef-ink); }
.switch { width: 38px; padding: 0; }
.expand { display: grid; place-items: center; color: var(--ef-secondary); width: 100%; min-height: 40px; }
.expand svg { transition: transform .2s; }
.expand[aria-expanded="true"] svg { transform: rotate(90deg); }
.expand:focus-visible { outline-offset: -4px; }
.project-name { width: 18%; padding-left: 3px; }
tbody .project-name button {
  min-height: 32px; font-size: 15px; line-height: 1.38; text-align: left;
  text-underline-offset: 4px; text-decoration: underline; text-decoration-color: var(--ef-line-strong); overflow-wrap: anywhere;
}
tbody .project-name button:hover { text-decoration-color: currentColor; }
.project-name small { display: none; }
.kind { width: 110px; }
.language { width: 108px; }
.technology span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ef-secondary); }
.stars { width: 78px; }
.stars span { display: inline-flex; align-items: center; gap: 6px; font-family: var(--ef-tech); vertical-align: middle; }
.last-push { width: 121px; }
time { font: 500 13px/1 var(--ef-tech); }
.actions { width: 144px; }
th.actions { text-align: end; padding-right: 14px; }
.actions div { display: flex; align-items: center; justify-content: end; }
.actions a { display: inline-flex; align-items: center; justify-content: center; min-width: 32px; height: 35px; }
.actions a:hover, .expand:hover { background: var(--ef-muted); color: var(--ef-ink); }
.actions .repo { font-size: 16px; }
.actions .details { gap: 4px; padding-inline: 6px; margin-left: 4px; font-size: 13px; }
.actions .details:hover { background: var(--ef-action); color: var(--ef-on-action); }
.info td { padding: 0; background: var(--ef-sunken); border-bottom: 1px solid var(--ef-line-strong); }
.metadata { padding: 12px 16px 15px 41px; overflow-wrap: anywhere; }
.metadata p { line-height: 1.65; }
.tags, .summary { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 9px; }
.summary { display: none; color: var(--ef-secondary); font: 500 13px var(--ef-tech); gap: 20px; }
@media (max-width: 1199px) {
  .kind { width: 104px; }
  .last-push { width: 111px; }
  .stars { width: 68px; }
  .language { width: 100px; }
  .project-name { width: 20%; }
}
@media (max-width: 850px) {
  .technology { display: none; }
  .project-name { width: auto; }
}
@media (max-width: 725px) {
  .language, .kind { display: none; }
  tbody .project-name { padding-block: 6px 8px; }
  tbody .project-name button { min-height: 28px; font-weight: 600; text-decoration: none; }
  .project-name small { display: block; font-size: 12px; line-height: 1.5; font-weight: 400; color: var(--ef-secondary); }
  .metadata { padding: 12px; }
}
@media (max-width: 550px) {
  .stars, .last-push { display: none; }
  .summary { display: flex; }
  .actions { width: 132px; padding-inline: 0 4px; }
  .actions a { width: 36px; height: 39px; }
  .actions .details { padding: 0; width: 49px; margin-left: 2px; }
  .actions a:focus-visible { outline-offset: -2px; }
  .switch { width: 34px; }
  .expand { height: 48px; }
}
@media (max-width: 369px) {
  .actions { width: 118px; }
  .actions .details { width: 37px; }
  .actions .details svg { display: none; }
  .project-name { padding-right: 2px; }
}
@media (prefers-reduced-motion: no-preference) {
  .expanded .metadata { animation: ef-fade .2s ease-out; }
}
</style>
