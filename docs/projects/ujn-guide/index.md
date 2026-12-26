---
title: 济南大学校园通
category: sites
github: K-zhaochao/ujn-guide
websiteUrl: 'https://ujn.matehub.top/'
techStack:
  - MkDocs
  - Material
  - Pagefind
order: 1
stars: 2
lastPush: '2026-12-15'
language: HTML
description: 把两个校区的楼宇、办事电话、规章和生活指南放在一起，输入宿舍号就能找路。
---

# 济南大学校园通

刚到济大，分到宿舍只知道楼号，怎么走？在[校园通](https://ujn.matehub.top/)的「地点通」里搜楼名或宿舍号，先看地图确认校区，再对照实拍找入口。要办手续时，电话和校规也能在同一个站里查。

## 校园里的几种查法

- **找地方**。按楼名、宿舍号或设施查地点，地图之外还有主校区的 3D 漫游入口。
- **办事情**。先看绿皮书里的经验，再查学籍、考试、住宿相关的原文，遇到特殊情况就找对应部门的电话。
- **逛校园**。宠物图鉴记录了另一种校园生活。投稿后台已归档，仍可浏览已有内容。

## 静态站怎样做搜索

内容用 Markdown 维护，MkDocs Material 负责页面和导航。Pagefind 在构建后为静态页面建立索引，读者可以直接在浏览器里搜。想了解目录和搜索各自管哪部分，可以从 [MkDocs 配置](https://github.com/K-zhaochao/ujn-guide/blob/main/mkdocs.yml) 和[构建说明](https://github.com/K-zhaochao/ujn-guide#readme)看起。
