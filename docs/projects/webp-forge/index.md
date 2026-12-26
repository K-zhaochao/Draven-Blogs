---
title: WebPForge
category: tools
github: K-zhaochao/WebPForge
techStack:
  - Python
  - WebP
  - JavaScript
  - PWA
order: 2
stars: 0
lastPush: '2026-12-26'
language: Python
description: 批量把照片和截图转成 WebP，比较画质和体积。桌面版和网页版都能在本地处理图片。
---

# WebPForge

一篇图文笔记常常混着照片、截屏和小图标。照片可以多压一点，截图上细小的字却很容易糊。WebPForge 可以批量转换，也可以先拿一张样图试参数，再决定整批图片的导出方式。

## 先拿一张截图试试

1. 从 [Releases](https://github.com/K-zhaochao/WebPForge/releases) 选对应的 Windows 或 macOS 桌面包。macOS 区分 Intel 和 Apple 芯片。
2. 放进一张有小字、细线和色块的截图，调整导出质量。对比转换前后的文件大小，再以原始尺寸观察文字边缘。
3. 确认效果后，按同样的设置处理这一组图片。照片和文字截图可以分开转。

## 两种运行方式

桌面版的处理流程在 [Python 入口](https://github.com/K-zhaochao/WebPForge/blob/main/webp_converter.py) 里。Web 版用浏览器在本机处理图片，[编解码模块](https://github.com/K-zhaochao/WebPForge/blob/main/site/image-codec.js) 和[导出设置](https://github.com/K-zhaochao/WebPForge/blob/main/site/export-settings.js) 分开，方便单独检查格式选择和质量参数。
