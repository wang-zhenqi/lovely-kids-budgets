---
title: 本地保存
kind: reference
audience: agent
domain: storage
status: active
updated: 2026-12-17
verified: 2026-12-17
source: src/storage.js、src/store.js
---

# 本地保存

本领域只包含本地保存。

## 适用任务

改状态如何读出、校验和写回浏览器时，只读本文件，以及下面列出的正式文档。

## 代码入口

`src/storage.js` 的 `load`、`save`，`src/domain/state.js` 的 `normalize`、`initialState`，`src/store.js` 的 `commit`、`persist`。键名是 `lovely-kids-budget-v1`。

## 正式文档

- [本地保存](本地保存.md)

## 不读

其他领域、`docs/inbox/`、`docs/archive/`。字段各自的含义看对应领域，不在这里展开。
