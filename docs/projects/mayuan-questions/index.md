---
title: 马原题库
category: learning
github: K-zhaochao/MaYuanQuestionBank
websiteUrl: 'https://my.matehub.top/'
techStack:
  - Markdown
  - JavaScript
  - HTML
order: 15
stars: 2
lastPush: '2026-07-07'
language: JavaScript
description: 把分章的 Markdown 题目整理成浏览器题库，保留原有题序，答题后可回看解析和错题。
---

# 马原题库

[马原练习页](https://my.matehub.top/)可以按章节做单选、多选和判断题。每道题都配有解析，选择题可以对照排除项检查思路，判断题可以回头看命题成立或错误的原因。

## 一道多选题怎样进题库

有些多选题把答案分散写在几个括号里。整理时要先确定哪些括号属于同一题，再把它们合成这道题的答案。题干、选项和题序都按[原始 Markdown](https://github.com/K-zhaochao/MaYuanQuestionBank/tree/main/docs)核对。

## 题目和进度分开保存

[题库数据](https://github.com/K-zhaochao/MaYuanQuestionBank/tree/main/Web/js/data)随站点一起发布。[答题逻辑](https://github.com/K-zhaochao/MaYuanQuestionBank/blob/main/Web/js/app.js)负责渲染、判题、记录错题和保存本地进度。下载仓库后，也可以直接打开 `Web/index.html` 离线练习。
