---
title: 文档路由
kind: reference
audience: agent
domain: meta
status: active
updated: 2026-12-17
verified: 2026-09-26
source: docs/SCHEMA.md
---

# 文档路由

先判断问题属于意图、行为、取舍还是理论，再只打开那一个归属。规则见技能 `kb-bootstrap`。

| 问题 | 先读 | 再读 | 不读 |
| --- | --- | --- | --- |
| 孩子、预算、余额或存钱罐现在怎样 | [kids](domains/kids/README.md) | [预算与余额](domains/kids/预算与余额.md) | 收件箱、`docs/superpowers/`、其他领域 |
| 消费分类现在怎样 | [categories](domains/categories/README.md) | [消费分类](domains/categories/消费分类.md) | 收件箱、`docs/superpowers/`、其他领域 |
| 记账、账本、金额或备注现在怎样 | [ledger](domains/ledger/README.md) | [记账](domains/ledger/记账.md) | 收件箱、`docs/superpowers/`、其他领域 |
| 本地保存现在怎样 | [storage](domains/storage/README.md) | [本地保存](domains/storage/本地保存.md) | 收件箱、`docs/superpowers/`、其他领域 |
| 产品决定做成什么样 | [需求](requirements/README.md) | 被点名的那一篇 `active` 正式需求；尚无 | `draft` 正式需求、收件箱、设计说明、实现计划 |
| 为什么这样选 | [decisions](decisions/README.md) | 已接受的那一篇 ADR | 已取代的 ADR，除非问题是「曾经为什么」 |
| 代码为什么这样分层、怎样跑 | [decisions](decisions/README.md) | [0001 拆成 ES module](decisions/0001-拆成-ES-module.md) | 领域文档，除非问题是某条规则 |
| 改代码前后怎样确认行为没变 | [decisions](decisions/README.md) | [0002 以自动化测试守住行为](decisions/0002-以自动化测试守住行为.md) | 领域文档 |
| 记下或整理儿童金钱经验 | [理论](theory/README.md) | 技能 `kb-bootstrap` 的 `references/theory.md`；已有文章时再加那一篇 | 碎片，除非正在把这一条收进文章 |
| 设计正式需求时对照儿童金钱经验 | [理论](theory/README.md) | 被点名的那一篇文章 | `theory/fragments/`、已取代的 ADR |
| 查名称 | [术语表](glossary.md) | 不需要 | 原料 |
| 记下尚未决定的想法、会议或探查 | [收件箱](inbox/README.md) | `now.md`、`todos.md` 或新建一篇原料 | 不要把原料写成第二个正式文档 |
| 执行手头这份设计说明或实现计划 | [superpowers](superpowers/README.md) | 正在执行的那一篇 | 其他计划 |
| 收束或修正文档 | [SCHEMA](SCHEMA.md) | 技能 `kb-bootstrap` 的收束段 | 与这次事实无关的领域 |
