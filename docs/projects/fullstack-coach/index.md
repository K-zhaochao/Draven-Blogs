---
title: 全栈教练
category: tools
github: K-zhaochao/fullstack-coach
techStack:
  - VS Code
  - GitHub Copilot
  - PowerShell
order: 11
stars: 0
lastPush: '2026-08-06'
language: PowerShell
description: 把需求梳理、数据库设计、测试和代码审查整理成 VS Code 里的智能体，适合边写项目边练习。
---

# 全栈教练

做课程设计时，我想自己写业务逻辑，又希望有人帮忙挑出需求里的遗漏。FullStack Coach 把这两件事分开。设计阶段可以一起写需求、比较技术方案、梳理数据表。进入开发阶段，教练负责测试、审查和建议，业务代码留给自己动手。

## 可以用购物车练一遍

先说清楚「同一道菜选不同口味，购物车里应该有几行」，再让教练检查表设计能否表达这个规则。自己实现后，把测试结果和代码一起交给它审查，看看有没有漏掉清空购物车、重复添加或数量归零的情况。

## 只在当前项目试用

仓库支持用户级和工作区级配置。只想在一个项目里试时，选择工作区级，配置放在该项目的 `.github/` 下。可以先读[安装脚本](https://github.com/K-zhaochao/fullstack-coach/blob/main/install.ps1)确认写入位置，再用[检查脚本](https://github.com/K-zhaochao/fullstack-coach/blob/main/verify-install.ps1)核对结果。
