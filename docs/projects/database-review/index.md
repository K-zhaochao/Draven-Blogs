---
title: 数据库速查笔记
category: learning
github: K-zhaochao/DatabaseQuickReviewNotes
websiteUrl: 'https://db.matehub.top/'
techStack:
  - Obsidian
  - Markdown
  - Python
  - HTML
order: 12
stars: 0
lastPush: '2026-07-03'
language: HTML
description: 把九个课时的数据库笔记生成手机可读的速查页，覆盖 SQL、关系理论、数据库恢复和并发控制。
---

# 数据库速查笔记

临近考试，常常只想确认一个概念。打开[数据库知识速查](https://db.matehub.top/)，可以按课时找到关系模型、SQL、安全性、完整性、关系理论、设计、恢复和并发控制等内容。

## 以一条查询为线索

先看关系模型里表和键的定义，再到 SQL 一节找连接查询。回到[博客的 MySQL 笔记](/notes/JavaWeb/MySQL.html#lab-join)切换连接方式，观察没有匹配上的行去了哪里。最后再想想，同时有事务改写这张表时会发生什么。

## 从笔记生成网页

源文件沿用 Obsidian 的 Markdown 格式。[Python 构建脚本](https://github.com/K-zhaochao/DatabaseQuickReviewNotes/blob/main/Web/build.py)把各课时整理成静态入口，编辑源笔记后重新生成，电脑和手机就能读同一份内容。
