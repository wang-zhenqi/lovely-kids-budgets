# lovely-kids-budgets

给孩子记录日常花费的单页应用。用浏览器打开仓库根目录的 `index.html`。数据在浏览器 `localStorage`，键名是 `lovely-kids-budget-v1`。

## 文档

先读 `docs/INDEX.md`，再只打开该问题的那一个归属。编写、查阅、捕获或收束文档时，遵循技能 `kb-bootstrap`。本项目特有的约定在 `docs/SCHEMA.md`。

## 代码入口

领域规则以 `docs/domains/` 为准。下面只标文件入口：

- 预算、余额与存钱罐：`index.html` 的 `state.kids`
- 消费分类：`index.html` 的 `state.cats`
- 记账：`index.html` 的 `state.logs`
- 本地保存：`index.html` 的 `load`、`save`、`normalize`
