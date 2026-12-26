---
title: 闲者杂谈
category: sites
github: K-zhaochao/draven
techStack:
  - HTML
  - Bootstrap
  - jQuery
order: 19
stars: 0
lastPush: '2026-01-01'
language: HTML
description: 早期个人网站，把文章、学习资料和常用工具分成几个入口，用独立脚本管理资源展示与筛选。
---

# 闲者杂谈

「闲敲棋子落灯花，漫谈江湖与尘沙。」这是我的早期个人网站。除了文章列表，还为学习资料和实用工具分别做了页面，从首页就能沿着不同入口找内容。

## 一页资源列表怎样工作

先看[文章列表](https://github.com/K-zhaochao/draven/blob/main/articles.html)和[学习资料页](https://github.com/K-zhaochao/draven/blob/main/study.html)的页面结构，再读[资源渲染](https://github.com/K-zhaochao/draven/blob/main/js/resource-render.js)和[筛选脚本](https://github.com/K-zhaochao/draven/blob/main/js/resource-filter.js)。可以顺着一次筛选操作，观察页面怎样从完整列表得到当前可见的条目。

## 回看两版博客

这里每个栏目都有自己的 HTML 入口。现在的 [Draven's Blog](/projects/draven-blogs/) 用 Markdown 写文章，构建时生成列表和目录。对照两个仓库，最容易看出差别的地方就是新增一篇文章时需要维护哪些文件。
