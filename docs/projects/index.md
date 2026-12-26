---
title: 项目实战
description: Draven 的开源项目和实战记录，包括苍穹外卖、黑马点评、智题坊和这个博客的开发实践。
layout: page
sidebar: false
aside: false
---

<script setup>
import { computed, ref } from 'vue'
import { data } from './projects.data'
import { PROJECT_CATEGORY_GROUPS } from '../.vitepress/shared/project'
import ProjectCard from '../.vitepress/components/ProjectCard.vue'
import ProjectModal from '../.vitepress/components/ProjectModal.vue'

const groups = PROJECT_CATEGORY_GROUPS.filter(group => data.some(p => p.category === group.category))
const filter = ref('')
const visible = computed(() => data.filter(p => !filter.value || filter.value === p.category))
const inProgress = computed(() => visible.value.filter(p => p.status === '进行中').length)
const selected = ref(null)
</script>

<main>
  <h1 class="section-title">项目实战</h1>
  <p class="section-lead">纸上得来终觉浅，绝知此事要躬行。这里记录我参与的项目，从技术选型到踩过的坑。</p>
  <div v-if="data.length" class="project-filters">
    <div v-if="groups.length > 1" class="filters" role="group" aria-label="项目分类">
      <button :aria-pressed="!filter" @click="filter = ''">全部项目</button>
      <button v-for="group in groups" :key="group.category" :aria-pressed="filter === group.category"
              @click="filter = group.category">{{ group.text }}</button>
    </div>
    <p role="status">共 {{ visible.length }} 个项目<span v-if="inProgress"> · {{ inProgress }} 个进行中</span></p>
  </div>
  <p v-if="!data.length" class="empty-hint">暂时还没有公开的项目。</p>
  <div v-else class="project-grid">
    <ProjectCard v-for="project in visible" :key="project.slug" :project="project" @select="selected = project" />
  </div>
  <ProjectModal v-if="selected" :project="selected" @close="selected = null" />
</main>
