---
title: NoteTrailDesk
category: tools
github: K-zhaochao/NoteTrailDesk
techStack:
  - Python
  - FastAPI
  - SQLite
  - JSONL
order: 10
stars: 0
lastPush: '2026-11-29'
language: Python
description: 本机运行的笔记线索工作台。把原文、阅读记录和调研判断放在一起，随时回到原句核对。
---

# NoteTrailDesk

做调研时，看到一句「想要」和看到一笔成交，能支持的判断不一样。NoteTrailDesk 把笔记、原文位置和自己的判断放在同一处，方便隔天回来看清依据。

## 用一份离线记录走一遍

1. 按[输入格式](https://github.com/K-zhaochao/NoteTrailDesk/blob/main/docs/inputs.md)准备 JSON 或 JSONL，导入本机工作台。
2. 在三栏阅读界面里选一条记录，回到对应原文或楼层，核对摘录前后的语境。
3. 对照已读数和样本总数看覆盖情况，再决定哪些线索值得继续验证。保留的文件还可以用于回放。

## 原句怎样留下来

对照[本地表结构](https://github.com/K-zhaochao/NoteTrailDesk/blob/main/notetraildesk/schema.sql)和[证据处理代码](https://github.com/K-zhaochao/NoteTrailDesk/blob/main/notetraildesk/evidence.py)阅读，重点看一条判断怎样关联回原始记录。需要复现实验时，仓库还附有[验收步骤](https://github.com/K-zhaochao/NoteTrailDesk/blob/main/docs/acceptance.md)。
