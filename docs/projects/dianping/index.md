---
title: 黑马点评
category: backend
github: K-zhaochao/dianping
status: 进行中
techStack:
  - Spring Boot
  - MyBatis-Plus
  - Redis
  - MySQL
order: 8
stars: 0
lastPush: '2026-06-09'
language: Java
description: 把 Redis 放进短信登录和商铺查询流程，比较互斥锁与逻辑过期两种缓存重建方法。
---

# 黑马点评

同一间热门商铺的缓存刚过期，突然来了许多查询，哪些请求该去查数据库？这是我在黑马点评里练习 Redis 时重点看的问题。

## 两条代码路线

- **登录和会话**。读[用户服务](https://github.com/K-zhaochao/dianping/blob/main/src/main/java/com/hmdp/service/impl/UserServiceImpl.java)里的 `sendCode` 和 `login`，跟着手机号、验证码和登录令牌，看它们各自用在什么地方。
- **商铺查询**。从[商铺服务](https://github.com/K-zhaochao/dianping/blob/main/src/main/java/com/hmdp/service/impl/ShopServiceImpl.java)的 `queryById` 开始，对照 `queryWithMutex` 和 `queryWithLogicalExpire`。前者要处理没抢到锁的请求，后者要考虑旧数据还能提供多久。

## 先观察现象，再回头读实现

在[缓存基础](/notes/Redis/黑马点评/2.缓存基础.html#lab-race)里调整两个线程的执行顺序，看看读线程稍晚一步回填时，数据库和缓存里的值是否还一致。再到[热点缓存重建演示](/notes/Redis/黑马点评/3.缓存常见问题.html#lab-rebuild)调整请求数，看看哪些请求会等待、哪些会读到旧值。优惠券秒杀等后续练习按章节收在[黑马点评实战笔记](/notes/Redis/黑马点评/)里。
