<script setup lang="ts">
import { computed } from 'vue'
import { BookOpenText, CodeXml, Lightbulb } from 'lucide-vue-next'
import EfButton from './ui/EfButton.vue'
import EfEmptyState from './ui/EfEmptyState.vue'
import EfListRow from './ui/EfListRow.vue'
import EfMark from './ui/EfMark.vue'
import EfPanel from './ui/EfPanel.vue'
import EfSectionTitle from './ui/EfSectionTitle.vue'
import { thoughts } from '../shared/sections'
import { data } from '../../thoughts/thoughts.data'

const icons = [CodeXml, Lightbulb, BookOpenText]
const props = defineProps<{ category?: string }>()
const articles = computed(() => data.filter(article => !props.category || article.category === props.category))
</script>

<template>
  <div class="thoughts" :class="{ single: category }">
    <section :aria-label="category || '文章列表'">
      <EfSectionTitle v-if="!category" latin="Articles" anchor="articles">文章列表</EfSectionTitle>
      <EfEmptyState v-if="!articles.length" title="这里还没有文章" description="可以先看看我的学习笔记。">
        <EfButton href="/notes/" variant="action" size="sm">浏览笔记</EfButton>
      </EfEmptyState>
      <ul v-else class="articles">
        <EfListRow v-for="article in articles" :key="article.url" :href="article.url">
          <template #start v-if="article.date"><time :datetime="article.date">{{ article.date }}</time></template>
          {{ article.title }}
          <template #description v-if="!category || article.tags.length">
            <span v-if="!category">{{ article.category }}</span>
            <span v-for="tag in article.tags" :key="tag"> #{{ tag }}</span>
          </template>
          <template #end><EfMark name="corner" /></template>
        </EfListRow>
      </ul>
    </section>
    <EfPanel v-if="!category" title="博客分类">
      <ul>
        <EfListRow v-for="(topic, index) in thoughts" :key="topic.name" :href="'/thoughts/' + topic.name + '/'">
          <template #start><component :is="icons[index]" :size="18" /></template>
          <strong>{{ topic.name }}</strong>
          <template #description>{{ topic.description }}</template>
          <template #end><EfMark name="next" :size="13" /></template>
        </EfListRow>
      </ul>
    </EfPanel>
  </div>
</template>

<style scoped>
.thoughts:not(.single) { display: grid; grid-template-columns: minmax(0, 1fr) minmax(310px, 32%); gap: 28px; align-items: start; }
.ef-section { margin-bottom: 14px; }
.ef-panel :deep(.ef-row-link) { min-height: 66px; }
.articles { margin: 0; padding-left: 0; border-top: 1px solid var(--ef-ink); }
.articles .ef-row { margin: 0; }
.articles :deep(.ef-row-link) { color: var(--ef-ink); text-decoration: none; }
time { background: var(--ef-ink); color: var(--ef-paper); padding: 4px 9px; font: 600 13px var(--ef-tech); }
@media (max-width: 805px) { .thoughts:not(.single) { display: flex; flex-direction: column-reverse; gap: 22px; align-items: stretch; } }
</style>
