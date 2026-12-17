---
title: 记账
kind: reference
audience: agent
domain: ledger
status: active
updated: 2026-12-17
verified: 2026-12-17
source: src/domain/ledger.js、src/ui/sheets.js
---

# 记账

本领域包含记账、账本、金额、备注。

## 适用任务

改记账记录、账本界面、金额或备注时，只读本文件，以及下面列出的正式文档。

## 代码入口

数据是 `state.logs`，规则在 `src/domain/ledger.js`。记账层和账本在 `src/ui/sheets.js`，账本列表由 `src/ui/render.js` 的 `renderLedger` 生成，拖硬币和左滑在 `src/ui/gestures.js`。账本是元素 `#ledgerSheet`。金额是输入 `#amount`，备注是输入 `#note`。

## 正式文档

- [记账](记账.md)

## 不读

其他领域、`docs/inbox/`、`docs/archive/`。消费分类的定义在 `categories`。余额的归属在 `kids`。
