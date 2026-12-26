---
layout: page
title: 友链
description: 发现 Draven 常看的个人博客，阅读朋友们的技术分享与生活记录。
sidebar: false
aside: false
---

<script setup>
import { Mail } from 'lucide-vue-next'
import { data } from './friends.data'
import FriendCard from '../.vitepress/components/FriendCard.vue'

const email = 'Draven323@matehub.top'
const body = [
  '你好 Draven，', '', '我想与你交换友链，以下是我的博客信息。', '',
  '名称：', '网址：', '头像地址：', '简介：', '博客主题（选填）：', 'RSS（选填）：'
].join('\r\n')
const mailto = `mailto:${email}?subject=${encodeURIComponent('友链交换申请')}&body=${encodeURIComponent(body)}`
</script>

<main>
  <h1 class="section-title">友链</h1>
  <p class="section-lead">欢迎来访，也欢迎去朋友们的博客逛逛。</p>
  <div v-if="data.length" class="friend-grid">
    <FriendCard v-for="friend in data" :key="friend.url" :friend="friend" />
  </div>
  <h2 class="section-heading">交换友链</h2>
  <p class="section-lead">请在邮件中附上博客名称、网址、头像地址和一句话简介。如果有 RSS，也可以一起发来。</p>
  <a class="email-link" :href="mailto"><Mail :size="18" />{{ email }}</a>
</main>
