---
title: TidingsPro
category: tools
github: K-zhaochao/TidingsPro
techStack:
  - Electron
  - JavaScript
  - RSS
  - OPML
order: 5
stars: 0
lastPush: '2026-12-26'
language: JavaScript
description: 桌面 RSS 阅读器。把订阅、文章、划线和笔记放在本机，支持 OPML 迁移和可选的 AI 辅助阅读。
---

# TidingsPro

TidingsPro 是基于 [Tidings 2.0.0](https://github.com/fuxiaoai/tidings) 的二次开发版本。原项目和授权信息见 [NOTICE](https://github.com/K-zhaochao/TidingsPro/blob/main/NOTICE) 与 [Apache-2.0 许可证](https://github.com/K-zhaochao/TidingsPro/blob/main/LICENSE)。

## 把长文读完，再找回那句话

可以从已有阅读器导出 OPML，导入订阅后在三栏界面里挑一篇长文，划出想保留的句子，再写下自己的理解。订阅、正文和笔记默认存在本机。需要跨设备同步时，可连接自建的 FreshRSS。AI 摘要等功能按需配置。

## Windows 版的改动

2.1.0 调整了大阅读库的启动体验和窗口恢复逻辑。比如外接屏幕断开后，再次启动时窗口会回到可见区域。具体改动和升级前的备份方法见 [2.1.0 发布说明](https://github.com/K-zhaochao/TidingsPro/blob/main/docs/releases/2.1.0.md)。想看划线和笔记在阅读界面里怎样组织，可以读[笔记模块](https://github.com/K-zhaochao/TidingsPro/blob/main/renderer/notes.js)。
