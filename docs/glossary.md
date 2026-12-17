---
title: 术语表
kind: reference
audience: agent
domain: meta
status: active
updated: 2026-12-17
verified: 2026-12-17
source: src/
---

# 术语表

正式文档只用下表中的产品名称，以及技能 `kb-bootstrap` 的 `references/terms.md` 里的知识库名词。对话里的临时代号先在这里登记。

| 正式名称 | 所指 | 代码位置 | 领域 |
| --- | --- | --- | --- |
| 芊芊 | 其中一个孩子 | `state.kids.qianqian`，卡片 `data-kid="qianqian"`，头像和颜色 `kidLook("qianqian")` | kids |
| 万万 | 其中一个孩子 | `state.kids.wanwan`，卡片 `data-kid="wanwan"`，头像和颜色 `kidLook("wanwan")` | kids |
| 预算 | 一个孩子的额度 | 字段 `budget` | kids |
| 余额 | 一个孩子当前剩余的金额 | 字段 `balance` | kids |
| 存钱罐 | 页面上显示当前孩子余额的区域 | 元素 `#jar` | kids |
| 消费分类 | 一笔花费所属的类别 | `state.cats` | categories |
| 账本 | 查看记账列表的界面 | 元素 `#ledgerSheet` | ledger |
| 记账 | 一笔花费记录 | `state.logs` | ledger |
| 金额 | 记账时填写的数字 | 输入 `#amount` | ledger |
| 备注 | 记账时可选的短说明 | 输入 `#note` | ledger |
| 本地保存 | 浏览器里持久化的应用状态 | `localStorage` 键 `lovely-kids-budget-v1`；`src/storage.js` 的 `load`、`save`，`src/domain/state.js` 的 `normalize` | storage |
本表只固定名称和代码位置。行为规则写在对应领域的正式文档里。
