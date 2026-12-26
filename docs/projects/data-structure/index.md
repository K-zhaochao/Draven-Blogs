---
title: 数据结构可视化
category: learning
github: K-zhaochao/DataStructure
techStack:
  - React
  - TypeScript
  - Vite
  - Tailwind CSS
order: 3
stars: 0
lastPush: '2026-01-06'
language: TypeScript
description: 把链表、树和图的操作拆成动画，暂停后逐步执行，对照高亮的伪代码看每一步改了什么。
---

# 数据结构可视化

读树的遍历代码时，最容易跟丢的是递归返回后接着访问谁。DS Visualizer 把结构变化、访问顺序和伪代码放在同一屏，能暂停、单步执行，也能在 0.5 到 4 倍速之间调整播放节奏。

## 同一棵树走三遍

先用同一棵二叉树，分别选前序、中序和后序。每次播放前先在纸上写下预计的访问顺序。动画走到根节点时暂停，比较左右子树此时的访问状态。三次遍历的区别，就在于根节点相对两个子树何时被访问。

接着试试 AVL 树的四种旋转。除了观察哪一个节点移到了上面，还可以检查旋转前后中序遍历的结果是否一致。

## 从步骤到画面

从[执行器](https://github.com/K-zhaochao/DataStructure/blob/main/src/algorithms/AlgorithmExecutor.ts)看每一步怎样被推进，再对照[树的绘制组件](https://github.com/K-zhaochao/DataStructure/blob/main/src/components/TreeVisualizer.tsx)看状态怎样变成节点和连线。[仓库说明](https://github.com/K-zhaochao/DataStructure#readme)列出了本地启动方法和可用算法。也可以回到[集合进阶笔记](/notes/Java/15.集合/2.集合进阶.html#lab-traversal)动手试试树的遍历。
