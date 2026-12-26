<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ArrowUpRight, Braces, Coffee, Database, FolderGit2, Globe, Utensils, type LucideIcon
} from 'lucide-vue-next'
import { data } from '../../home.data'
import { data as labGroups } from '../../labs.data'
import { resources } from '../shared/resources'
import EfButton from './ui/EfButton.vue'
import EfListRow from './ui/EfListRow.vue'
import EfMark from './ui/EfMark.vue'
import EfPagination from './ui/EfPagination.vue'
import EfPanel from './ui/EfPanel.vue'
import EfSectionTitle from './ui/EfSectionTitle.vue'
import EfStat from './ui/EfStat.vue'
import EfTabs from './ui/EfTabs.vue'

const icons: Record<string, LucideIcon> = { Java: Coffee, JavaWeb: Globe, Redis: Database, 苍穹外卖: Utensils, Python: Braces }
const tabs = [
  { label: '学习笔记', value: 'notes' },
  { label: '互动演示', value: 'labs' }
]
const labs = labGroups.flatMap(group => group.items)
const active = ref('notes')
const page = ref(1)
const pageSize = 8
const pages = computed(() => Math.ceil((active.value === 'notes' ? data.recent.length : labs.length) / pageSize))
const start = computed(() => (page.value - 1) * pageSize)
const max = Math.max(1, ...data.categories.map(c => c.count))
watch(active, () => { page.value = 1 })
</script>

<template>
  <main class="home-page">
    <header class="cover">
      <div class="scene" aria-hidden="true"></div>
      <div class="identity">
        <h1>Draven's Blog</h1>
        <p>写代码，记笔记，偶尔想点有的没的。</p>
      </div>
      <nav aria-label="内容概览" class="stats">
        <EfStat href="/notes/" label="学习笔记" :value="data.noteCount" unit="篇" />
        <EfStat href="/labs/" label="互动演示" :value="labs.length" unit="个" />
        <EfStat href="/projects/" label="项目实战" :value="data.projectCount" unit="个" />
      </nav>
    </header>

    <div class="columns">
      <section class="bulletin" aria-labelledby="recent">
        <EfSectionTitle latin="Bulletin" anchor="recent">
          {{ active === 'notes' ? '最近更新' : '互动演示' }}
          <template #action>
            <EfButton variant="text" :href="'/' + active + '/'">{{ active === 'notes' ? '全部笔记' : '全部演示' }}</EfButton>
          </template>
        </EfSectionTitle>
        <EfTabs v-model="active" :items="tabs" variant="block" label="首页内容">
          <ul class="updates" v-if="active === 'notes'">
            <EfListRow v-for="post in data.recent.slice(start, start + pageSize)" :key="post.url" :href="post.url">
              <template #start>
                <time v-if="post.date" :datetime="post.date" :title="post.date">
                  <span class="visually-hidden">{{ post.date }}</span>
                  <span aria-hidden="true">{{ post.date.slice(5).replace('-', '.') }}</span>
                </time>
              </template>
              <span v-if="post.group && post.group !== post.category" class="group">{{ post.group }} · </span>{{ post.title }}
              <template #end>
                <span class="category" :class="{ context: !post.group || post.category === post.group }">{{ post.category }}</span>
                <EfMark name="corner" :size="15" />
              </template>
            </EfListRow>
          </ul>
          <ul class="updates" v-else>
            <EfListRow v-for="(item,index) in labs.slice(start, start + pageSize)" :key="item.url" :href="item.url">
              <template #start><span class="play"><EfMark name="play" :size="13" />{{ String(start + index + 1).padStart(2, '0') }}</span></template>
              {{ item.title }}
              <template #end><span class="category">{{ item.category }}</span><EfMark name="corner" :size="15" /></template>
            </EfListRow>
          </ul>
        </EfTabs>
        <div class="pager">
          <EfPagination v-model="page" :pages="pages" :label="active === 'notes' ? '最近更新分页' : '演示分页'" />
          <EfButton :href="'/' + active + '/'" variant="action" size="sm">
            <template #icon><EfMark name="play" :size="12" /></template>
            {{ active === 'notes' ? '浏览笔记' : '动手试试' }}
          </EfButton>
        </div>
      </section>

      <div class="side">
        <EfPanel title="笔记分类" anchor="categories">
          <template #extra><a href="/notes/">全部分类 <EfMark name="corner" :size="13" /></a></template>
          <ul>
            <EfListRow v-for="group in data.categories" :key="group.name" :href="'/notes/' + group.name + '/'" compact>
              <template #start><component :is="icons[group.name]" :size="17" aria-hidden="true" /></template>
              <span :title="group.description">{{ group.name }}</span>
              <template #end>
                <span class="meter" aria-hidden="true"><span :style="{ width: group.count / max * 100 + '%' }"></span></span>
                <span class="quantity">{{ group.count }} 篇</span>
                <EfMark name="next" :size="12" />
              </template>
            </EfListRow>
          </ul>
        </EfPanel>
        <EfPanel v-if="data.projects.length" title="项目实战" anchor="work">
          <template #extra><a href="/projects/">全部 {{ data.projectCount }} 个 <EfMark name="corner" :size="13" /></a></template>
          <ul>
            <EfListRow v-for="project in data.projects" :key="project.url" :href="project.url" compact>
              <template #start><FolderGit2 :size="17" aria-hidden="true" /></template>
              {{ project.title }}
              <template #end>{{ project.language || project.status }} <EfMark name="next" :size="12" /></template>
            </EfListRow>
          </ul>
        </EfPanel>
      </div>
    </div>
    <section class="resources" aria-labelledby="links">
      <EfSectionTitle variant="side" latin="Resources" anchor="links">学习资源</EfSectionTitle>
      <div class="group-list">
        <div v-for="section in resources" :key="section.title" class="resource-group">
          <h3>{{ section.title }}</h3>
          <ul>
            <li v-for="link in section.links" :key="link.href">
              <a :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.name }}<ArrowUpRight :size="13" /></a>
            </li>
          </ul>
        </div>
      </div>
    </section>
    <div class="source">
      <a href="https://github.com/K-zhaochao/Draven-Blogs" target="_blank" rel="noopener noreferrer">
        <span class="vpi-social-github"></span>博客源码<ArrowUpRight :size="13" />
      </a>
    </div>
  </main>
</template>

<style scoped>
.home-page { padding-block: clamp(18px, 1.9vw, 34px) 18px; }
.cover {
  --cover: #f2f3f4;
  display: flex; flex-direction: column; justify-content: center; isolation: isolate;
  min-height: clamp(216px, 16.6vw, 255px); padding: 24px clamp(22px, 2.6vw, 42px);
  position: relative; background: var(--cover);
}
.dark .cover { --cover: #191b1c; }
.scene {
  position: absolute; z-index: -1; inset: 0 0 0 18%;
  background: url('/ridge-day.webp') 52% 64% / cover no-repeat;
  mask-image: linear-gradient(90deg, transparent, #000 37%);
}
.dark .scene { background-image: url('/ridge-night.webp'); }
.cover h1 {
  font: 840 clamp(36px, 3.25vw, 52px)/1.1 var(--ef-display);
  font-variation-settings: 'wdth' 119; text-transform: uppercase; letter-spacing: -.045em;
}
.identity p { font-size: 15px; font-weight: 500; margin-top: 7px; }
.stats { display: flex; gap: clamp(24px, 2.9vw, 54px); margin-top: 28px; }
.columns {
  display: grid; grid-template-columns: minmax(0, 1.8fr) minmax(290px, 1fr);
  gap: clamp(22px, 2.4vw, 40px); margin-top: 26px;
}
.bulletin { min-width: 0; }
.bulletin .ef-tabs { margin-top: 14px; }
.updates { border-bottom: 1px solid var(--ef-line); }
.updates :deep(.ef-row-link) { padding-inline: 0 6px; gap: 15px; font-size: 16px; }
.updates :deep(.ef-row) { position: relative; }
.updates :deep(.ef-row-link:hover) { background: var(--ef-sunken); }
.updates :deep(.end svg) { transition: transform .2s; }
.updates :deep(a:hover .end svg) { transform: translate(2px, 2px); }
.updates time, .play {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  min-height: 25px; width: 55px; color: var(--ef-paper); background: var(--ef-ink);
  font: 700 13px/1 var(--ef-tech); font-variant-numeric: tabular-nums;
}
.play { color: var(--ef-on-action); background: var(--ef-action); }
.group { color: var(--ef-secondary); }
.pager { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; }
.side { min-width: 0; display: flex; flex-direction: column; gap: 20px; }
.side .ef-panel { display: flex; flex-direction: column; }
.side ul { flex: 1; display: grid; grid-auto-rows: 1fr; }
.side .ef-panel:first-child { flex-grow: 5; }
.side .ef-panel:last-child { flex-grow: 4; }
.side :deep(.ef-row-link) { font-size: 15px; }
.meter {
  width: clamp(60px, 6vw, 100px); height: 8px; background: var(--ef-line);
  mask-image: repeating-linear-gradient(90deg, #000 0 6px, transparent 6px 8px);
}
.meter > span { display: block; height: 100%; background: var(--ef-ink); }
.quantity { min-width: 38px; text-align: right; }
.resources { display: flex; gap: 20px; margin-top: 28px; background: var(--ef-sunken); }
.group-list { flex: 1; padding-right: 18px; display: grid; align-content: center; }
.resource-group { display: flex; gap: 22px; padding-block: 10px; }
.resource-group + .resource-group { border-top: 1px solid var(--ef-line); }
.resource-group h3 { font-size: 14px; min-width: 100px; font-weight: 650; line-height: 26px; }
.resource-group ul { display: flex; flex-wrap: wrap; gap: 4px 20px; }
.resource-group a, .source a { display: inline-flex; align-items: center; gap: 3px; font-size: 14px; line-height: 26px; }
.resource-group a:hover, .source a:hover { text-decoration: underline; text-underline-offset: 3px; }
.resource-group svg, .source { color: var(--ef-secondary); }
.source { display: flex; justify-content: end; margin-top: 14px; }
.source a { font-size: 13px; gap: 7px; }
@media (max-width: 1024px) {
  .scene { background-image: url('/ridge-day-small.webp'); }
  .dark .scene { background-image: url('/ridge-night-small.webp'); }
}
@media (max-width: 940px) {
  .columns { grid-template-columns: minmax(0,1.6fr) minmax(278px,1fr); }
  .updates :deep(.ef-row-link) { font-size: 15px; gap: 10px; }
  .category { display: none; }
  .category.context { display: inline; }
  .stats { gap: 20px; }
}
@media (max-width: 760px) {
  .columns { display: flex; flex-direction: column; margin-top: 21px; }
  .side { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(285px,100%),1fr)); }
  .cover { min-height: 188px; padding: 16px; }
  .cover h1 { font-size: clamp(25px,5.8vw,35px); }
  .identity p { font-size: 14px; }
  .scene { left: 24%; background-position: 46% 60%; }
  .stats { margin-top: 20px; }
  .resources { display: block; }
  .group-list { padding: 0 14px; }
  .resource-group { flex-direction: column; gap: 2px; }
  .resource-group ul { gap: 2px 16px; }
}
@media (max-width: 600px) {
  .home-page { padding-top: 12px; }
  .cover { min-height: 0; padding: 0; background: none; }
  .identity { padding: 14px; min-height: 134px; display: flex; flex-direction: column; justify-content: center; }
  .cover h1 { font-size: clamp(22px, 6.4vw, 28px); }
  .identity p { max-width: 11em; font-size: 13px; line-height: 1.6; text-wrap: balance; }
  .scene {
    inset: 0 0 auto; height: 134px; mask-image: none;
    background-position: 21% 56%; background-size: max(100%,490px) auto;
  }
  .scene::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(90deg, var(--cover) 2%, color-mix(in srgb, var(--cover) 80%, transparent) 33%, transparent 66%);
  }
  .stats { justify-content: space-between; margin-top: 15px; padding-right: 14px; }
  .updates :deep(.ef-row-link) { font-size: 14px; min-height: 43px; gap: 9px; }
  .updates .context + svg { display: none; }
  .updates time, .play { width: 48px; min-height: 23px; font-size: 12px; }
  .bulletin .ef-tabs { margin-top: 11px; }
  .pager { margin-top: 12px; }
  .side :deep(.ef-row-link) { min-height: 44px; }
}
</style>
