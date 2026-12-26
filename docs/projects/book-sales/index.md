---
title: 图书销售管理系统
category: sites
github: K-zhaochao/BookSalesManagementSystem
techStack:
  - Spring Boot
  - Vue 3
  - MySQL
  - Redis
  - Docker Compose
order: 6
stars: 0
lastPush: '2026-06-26'
language: Java
description: 数据库课程设计。会员可以按分类和关键词找书、加入购物车并下单，后台负责库存、权限和销售统计。
---

# 图书销售管理系统

这个数据库课程设计把书店分成会员商城和管理后台。用同一本书做例子，可以从搜索和下单一直追到后台统计，看看一个操作会涉及哪些表、缓存和页面。

## 买一本书的过程

1. 在商城按分类浏览，或者用中文关键词查书。MySQL 的全文索引用 ngram 分词，分类树、列表和详情等数据用 Redis 缓存。
2. 在购物车里确定数量，结算时选配送和支付方式。它们作为数据维护，新增选项时能从数据库查到。
3. 回到管理后台查订单和库存。角色权限决定能做哪些操作，日志里可以查看操作对象和变更内容。

## 对照数据库看代码

从[建表脚本](https://github.com/K-zhaochao/BookSalesManagementSystem/blob/main/sql/init_schema.sql)找出图书、订单和明细的关系，再读[订单服务](https://github.com/K-zhaochao/BookSalesManagementSystem/blob/main/backend/src/main/java/com/example/bsm/service/impl/OrderServiceImpl.java)。最后打开[后台看板](https://github.com/K-zhaochao/BookSalesManagementSystem/blob/main/frontend/src/views/admin/Dashboard.vue)，看看同一批数据怎样按统计维度展示。仓库还提供 [Docker Compose 配置](https://github.com/K-zhaochao/BookSalesManagementSystem/blob/main/docker-compose.yml)用于本地运行。
