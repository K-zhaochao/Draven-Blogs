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
import EfButton from '../.vitepress/components/ui/EfButton.vue'
import EfPanel from '../.vitepress/components/ui/EfPanel.vue'
import EfSectionTitle from '../.vitepress/components/ui/EfSectionTitle.vue'
import FriendCard from '../.vitepress/components/FriendCard.vue'

const email = 'Draven323@matehub.top'
const body = [
  '你好 Draven，', '', '我想与你交换友链，以下是我的博客信息。', '',
  '名称：', '网址：', '头像地址：', '简介：', '博客主题（选填）：', 'RSS（选填）：'
].join('\r\n')
const mailto = `mailto:${email}?subject=${encodeURIComponent('友链交换申请')}&body=${encodeURIComponent(body)}`
</script>

<main>
  <EfPageHeader title="友链" latin="Friends" description="欢迎来访，也欢迎去朋友们的博客逛逛。" />
  <div class="friend-layout">
    <section v-if="data.length" aria-labelledby="friends">
      <EfSectionTitle latin="Links" anchor="friends">朋友的博客</EfSectionTitle>
      <FriendCard v-for="friend in data" :key="friend.url" :friend="friend" />
    </section>
    <EfPanel title="交换友链">
      <div class="exchange">
        <p>请在邮件中附上博客名称、网址、头像地址和一句话简介。如果有 RSS，也可以一起发来。</p>
        <EfButton class="email-link" :href="mailto" variant="action" size="sm"><template #icon><Mail :size="16" /></template>{{ email }}</EfButton>
      </div>
    </EfPanel>
  </div>
</main>

<style scoped>
.friend-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(310px, 32%); gap: 28px; align-items: start; }
.ef-section { padding-bottom: 14px; border-bottom: 1px solid var(--ef-ink); }
.exchange { padding: 16px; }
.exchange p { font-size: 15px; line-height: 1.75; margin-bottom: 14px; }
@media (max-width: 805px) {
  .friend-layout { display: block; }
  .ef-panel { margin-top: 24px; }
}
</style>
