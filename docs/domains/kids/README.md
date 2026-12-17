---
title: 预算、余额与存钱罐
kind: reference
audience: agent
domain: kids
status: active
updated: 2026-12-17
verified: 2026-12-17
source: src/domain/kids.js、src/ui/kids.js
---

# 预算、余额与存钱罐

本领域包含芊芊、万万、预算、余额、存钱罐。

## 适用任务

改孩子、预算、余额或存钱罐的显示与数据时，只读本文件，以及下面列出的正式文档。

## 代码入口

数据是 `state.kids`，当前孩子由 `state.current` 指出。预算规则在 `src/domain/kids.js`。孩子卡片、切换和改预算在 `src/ui/kids.js`，头像和颜色在 `src/ui/looks.js`。存钱罐是元素 `#jar`，水位和硬币动画在 `src/ui/render.js`、`src/ui/effects.js`。

## 正式文档

- [预算与余额](预算与余额.md)

## 不读

`docs/domains/categories/`、`docs/domains/ledger/`、`docs/domains/storage/`、`docs/inbox/`、`docs/archive/`。本地保存的读写方式在 `storage`。
