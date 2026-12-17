---
title: 架构决策记录
kind: reference
audience: agent
domain: decisions
status: active
updated: 2026-12-17
source: docs/SCHEMA.md
---

# 架构决策记录

本目录放 ADR，文件名 `NNNN-标题.md`。规则和模板见技能 `kb-bootstrap`。

| 编号 | 决定 | 状态 |
| --- | --- | --- |
| [0001](0001-拆成-ES-module.md) | 把单文件页面拆成浏览器原生 ES module | Accepted |
| [0002](0002-以自动化测试守住行为.md) | 用 Playwright 守住界面流程，用 node --test 守住领域规则 | Accepted |
