<script setup lang="ts">
import {
  ArrowRight, ArrowUpRight, BookOpen, Bookmark, Braces, CalendarDays,
  ChevronRight, Clock3, Coffee, Database, FolderGit2, FolderOpen, Globe,
  Layers, Utensils, type LucideIcon
} from 'lucide-vue-next'
import { data } from '../../home.data'
import { resources } from '../shared/resources'

const icons: Record<string, LucideIcon> = {
  Java: Coffee,
  JavaWeb: Globe,
  Redis: Database,
  苍穹外卖: Utensils,
  Python: Braces
}

function coverFor(title: string, category: string) {
  if (category === 'Redis') return 'database'
  if (/综合练习/.test(title)) return 'computer'
  if (/网络/.test(title)) return 'network'
  if (/协议/.test(title)) return 'chip'
  if (category === 'Java') return 'coffee'
  if (category === 'JavaWeb') return 'books'
  return 'books'
}
</script>

<template>
  <main class="homepage">
    <header class="hero">
      <div class="home-width">
        <h1>Hi, I'm <span>Draven</span><svg class="twinkle" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">
          <path fill="#9f543a" d="M11 5h4v6h2v3h3v2h4v4h-5v2h-2v3h-2v6h-4v-6H9v-3H7v-2H2v-4h4v-2h3v-3h2z"/>
          <path fill="#ffb02e" d="M12 7h2v5h2v3h3v2h4v2h-5v2h-2v3h-2v5h-2v-5h-2v-3H8v-2H3v-2h4v-2h3v-3h2z"/>
          <path fill="#fff7ae" d="M12 12h2v4h2v2h-2v5h-2v-4H9v-2h3z"/>
          <path fill="#ae6537" d="M24 0h3v4h4v3h-4v4h-3V7h-4V4h4z"/>
          <path fill="#ffe478" d="M25 1h1v4h4v1h-4v4h-1V6h-4V5h4z"/>
        </svg></h1>
        <p>写代码，记笔记，偶尔想点有的没的。</p>
        <div class="actions">
          <a href="/notes/" class="button primary"><BookOpen :size="19" />浏览笔记</a>
          <a href="https://github.com/K-zhaochao/Draven-Blogs" target="_blank" rel="noopener noreferrer" class="button secondary">
            <span class="vpi-social-github" aria-hidden="true"></span>GitHub<ArrowUpRight :size="16" />
          </a>
        </div>
      </div>
    </header>

    <div class="home-width home-content">
      <section class="updates" aria-labelledby="recent">
        <div class="section-head">
          <h2 id="recent"><Clock3 />最近更新</h2>
          <a href="/notes/" class="all">全部笔记<ArrowRight :size="16" /></a>
        </div>
        <ul class="recent-list">
          <li v-for="post in data.recent" :key="post.url">
            <a class="recent-link" :href="post.url">
              <div class="cover" :class="coverFor(post.title, post.category)" aria-hidden="true"></div>
              <div class="entry">
                <h3>{{ post.group ? post.group + ' · ' : '' }}{{ post.title }}</h3>
                <div class="post-meta">
                  <span><FolderOpen :size="15" />{{ post.category }}</span>
                  <time v-if="post.date" :datetime="post.date"><CalendarDays :size="14" />{{ post.date }}</time>
                </div>
              </div>
              <ChevronRight class="chevron" :size="19" />
            </a>
          </li>
        </ul>
      </section>

      <aside class="collections">
        <section class="panel" aria-labelledby="categories">
          <h2 id="categories"><Layers />笔记分类</h2>
          <ul class="categories">
            <li v-for="category in data.categories" :key="category.name">
              <a :href="`/notes/${category.name}/`" :title="category.description">
                <span class="category-icon" :data-category="category.name">
                  <component :is="icons[category.name] || BookOpen" :size="18" />
                </span>
                {{ category.name }}
                <span class="count">{{ category.count }}<span class="visually-hidden"> 篇</span></span>
                <ChevronRight :size="16" class="chevron" />
              </a>
            </li>
          </ul>
        </section>

        <section v-if="data.projects.length" class="panel work" aria-labelledby="work">
          <div class="section-head">
            <h2 id="work"><FolderGit2 />项目实战</h2>
            <a class="all" href="/projects/">全部 {{ data.projectCount }} 个<ArrowRight :size="16" /></a>
          </div>
          <ul>
            <li v-for="project in data.projects" :key="project.url">
              <a :href="project.url">
                <span class="dot" :data-language="project.language"></span>
                {{ project.title }}
                <span class="status">{{ project.status || project.language }}</span>
              </a>
            </li>
          </ul>
        </section>
      </aside>

      <section class="resources panel" aria-labelledby="links">
        <h2 id="links"><Bookmark />学习资源</h2>
        <div v-for="section in resources" :key="section.title" class="resource-group">
          <h3>{{ section.title }}</h3>
          <ul>
            <li v-for="link in section.links" :key="link.href">
              <a :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.name }}<ArrowUpRight :size="13" /></a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.home-width {
  width: min(var(--blog-width), calc(100% - 96px));
  margin-inline: auto;
}

.hero {
  display: flex;
  align-items: center;
  min-height: clamp(342px, 28vw, 464px);
  background: #e5d1fa url('/sunset.webp') center 61% / cover no-repeat;
  color: #20193e;
}

.dark .hero {
  background-color: #17163d;
  background-image: url('/moonlight.webp');
  color: #f9f8ff;
}

.hero h1 {
  font-size: clamp(56px, 5.1vw, 82px);
  font-weight: 770;
  line-height: 1.16;
  letter-spacing: -.033em;
  word-spacing: .045em;
}

.hero h1 span { color: #6434c9; }
.dark .hero h1 span { color: #bfabff; }

.twinkle {
  display: inline-block;
  width: .58em;
  height: .58em;
  margin-left: .16em;
  vertical-align: .26em;
}

.hero p {
  font-size: clamp(18px, 1.45vw, 22px);
  font-weight: 500;
  letter-spacing: .025em;
  line-height: 1.7;
  margin-top: 16px;
}

.actions {
  display: flex;
  gap: 15px;
  margin-top: 30px;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  border-radius: 11px;
  min-height: 46px;
  padding: 0 23px;
  font-size: 16px;
  font-weight: 600;
  transition: transform .2s, background .2s;
}

.primary {
  background: #6b41dc;
  color: #fff;
  box-shadow: 0 5px 14px #51279826;
}
.primary:hover { background: #582cc4; }
.secondary { background: #ffffffdc; color: #252337; }
.secondary:hover { background: #fff; }
.secondary span { width: 19px; height: 19px; }
.secondary svg { margin-left: -4px; }
.button:hover { transform: translateY(-2px); }

.home-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 31%;
  gap: 40px 6%;
  align-items: start;
  padding-block: 44px 72px;
}

.section-head, h2, .all, .recent-link, .post-meta, .post-meta > *, .collections a, .resources a {
  display: flex;
  align-items: center;
}
.section-head { justify-content: space-between; }
h2 {
  gap: 11px;
  font-size: 23px;
  font-weight: 700;
  line-height: 34px;
  letter-spacing: -.02em;
}
h2 svg { color: var(--vp-c-brand-1); width: 24px; height: 24px; }

.all {
  gap: 6px;
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 500;
  min-height: 36px;
}
.all:hover { text-decoration: underline; text-underline-offset: 4px; }
.recent-list { margin-top: 8px; }
.recent-list li { border-bottom: 1px solid var(--vp-c-divider); }
.recent-link { gap: 20px; padding-block: 19px; }
.recent-link h3 { font-size: 18px; font-weight: 650; line-height: 1.48; }
.entry { overflow-wrap: anywhere; }
.recent-link h3, .collections a, .chevron { transition: color .2s; }
.recent-link:hover h3, .collections a:hover, a:hover .chevron { color: var(--vp-c-brand-1); }
.recent-link .chevron { margin-left: auto; }
.chevron { flex: none; color: var(--vp-c-text-3); }

.cover {
  flex: none;
  width: 68px;
  aspect-ratio: 1;
  border-radius: 13px;
  background: var(--vp-c-bg-soft) url('/topics.webp') 0 0 / 300% 200% no-repeat;
}
.database { background-position: 50% 0; }
.coffee { background-position: 100% 0; }
.network { background-position: 0 100%; }
.chip { background-position: 50% 100%; }
.books { background-position: 100% 100%; }

.post-meta {
  margin-top: 8px;
  gap: 18px;
  font-size: 13px;
  line-height: 20px;
  color: var(--vp-c-text-2);
}
.post-meta > * { gap: 6px; }

.collections { display: grid; gap: 24px; }
.panel {
  padding: 23px 26px;
  border-radius: 18px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  box-shadow: 0 3px 14px #29204905;
}

.panel h2 { font-size: 20px; gap: 10px; }
.panel h2 svg { width: 21px; height: 21px; }
.collections ul { margin-top: 13px; }
.collections li a { gap: 12px; min-height: 51px; font-size: 15px; font-weight: 550; }
.category-icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  color: var(--topic, var(--vp-c-brand-1));
  background: color-mix(in srgb, currentColor 10%, transparent);
}
[data-category="Java"] { --topic: #d36715; }
[data-category="JavaWeb"] { --topic: #347cea; }
[data-category="Redis"] { --topic: #dc4444; }
[data-category="苍穹外卖"] { --topic: #129268; }
[data-category="Python"] { --topic: #7951d9; }
.dark .category-icon { color: color-mix(in srgb, var(--topic) 65%, white); }

.count, .status {
  margin-left: auto;
  min-width: 28px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  text-align: right;
  font-weight: 500;
}
.collections .work li a { min-height: 40px; }
.dot { width: 9px; height: 9px; border-radius: 50%; background: #ec8540; }
[data-language="HTML"] { background: #e35d36; }
[data-language="TypeScript"] { background: #3273c1; }
[data-language="Python"] { background: #458cdc; }
[data-language="JavaScript"] { background: #dfad1b; }
.resources { grid-column: 1 / -1; }
.resource-group { display: flex; gap: 16px; margin-top: 18px; font-size: 14px; line-height: 1.85; }
.resource-group h3 { font-weight: 600; width: 115px; flex: none; }
.resources ul { display: flex; flex-wrap: wrap; gap: 8px 22px; }
.resources a { color: var(--vp-c-text-2); gap: 3px; }
.resources a:hover { color: var(--vp-c-brand-1); }

@media (max-width: 1024px) {
  .home-width { width: calc(100% - 64px); }
  .home-content { grid-template-columns: minmax(0, 1fr) 280px; gap: 30px; }
  .panel { padding: 20px; }
  .hero { background-image: url('/sunset-small.webp'); background-position-x: 64%; }
  .dark .hero { background-image: url('/moonlight-small.webp'); }
  .recent-link { gap: 15px; }
}

@media (max-width: 800px) {
  .home-content { grid-template-columns: minmax(0, 1fr); }
  .collections { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hero { min-height: 300px; }
  .hero h1 { font-size: 48px; }
  .hero p { font-size: 17px; }
}

@media (max-width: 640px) {
  .home-width { width: calc(100% - 40px); }
  .hero {
    align-items: flex-start;
    min-height: 382px;
    padding-top: 31px;
    background-size: auto 100%;
    background-position: 85% center;
  }
  .hero h1 { font-size: clamp(35px, 10vw, 48px); }
  .hero p { margin-top: 11px; font-size: clamp(14px, 3.8vw, 17px); }
  .actions { margin-top: 19px; gap: 10px; }
  .button { font-size: 14px; min-height: 42px; padding: 0 17px; gap: 7px; border-radius: 9px; }
  .home-content { padding-block: 28px 44px; gap: 20px; }
  h2 { font-size: 20px; gap: 8px; }
  h2 svg { width: 21px; height: 21px; }
  .all { font-size: 13px; }
  .recent-list { margin-top: 1px; }
  .recent-list li:last-child { border-bottom: none; }
  .recent-link { padding-block: 16px; gap: 13px; }
  .recent-link h3 { font-size: 16px; }
  .post-meta { gap: 12px; font-size: 12px; margin-top: 6px; }
  .post-meta > * { gap: 4px; }
  .cover { width: 56px; border-radius: 10px; }
  .collections { grid-template-columns: 1fr; gap: 20px; }
  .resource-group { display: block; }
  .resources ul { margin-top: 6px; }
}
@media (max-width: 370px) {
  .recent-link .chevron { display: none; }
  .actions { gap: 8px; }
  .button { padding-inline: 12px; }
}
</style>
