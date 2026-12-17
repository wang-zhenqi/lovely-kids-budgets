---
title: 消费分类
kind: reference
audience: agent
domain: categories
status: active
updated: 2026-12-17
verified: 2026-12-17
source: src/domain/categories.js、src/ui/sheets.js
---

# 消费分类

本领域只包含消费分类。

## 适用任务

改消费分类的数据结构或编辑界面时，只读本文件，以及下面列出的正式文档。

## 代码入口

数据是 `state.cats`，规则在 `src/domain/categories.js`。分类按钮由 `src/ui/render.js` 的 `renderCats` 生成，排布在 `src/ui/layout.js`。分类编辑层 `#catSheet` 在 `src/ui/sheets.js`，长按在 `src/ui/gestures.js`。

## 正式文档

- [消费分类](消费分类.md)

## 不读

其他领域、`docs/inbox/`、`docs/archive/`。一笔花费如何记入账本，读 `ledger`。
