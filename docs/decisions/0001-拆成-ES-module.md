---
title: 把单文件页面拆成浏览器原生 ES module
kind: explanation
audience: developer
domain: decisions
status: active
updated: 2026-12-17
verified: 2026-12-17
source: docs/decisions/0001-拆成-ES-module.md
---

# 0001 把单文件页面拆成浏览器原生 ES module

- Status: Accepted

## 背景

整个应用原来是一个约 1900 行的 `index.html`：样式、标记和脚本写在一起，状态是一个全局 `state`，规则、DOM 操作、动画和本地保存交织在同一批函数里。双击这个文件就能用，但规则没法单独测试，改一处容易碰坏另一处。接下来还想让别的家庭使用，孩子的数量和颜色不能再写死在标记里。

## 决定

我们把代码拆成浏览器原生 ES module，不引入构建工具：

- `styles.css` 放全部样式，`index.html` 只留骨架。
- `src/domain/` 放纯规则：预算重算、记账检查、分类、初始状态和 `normalize`。这一层不碰 DOM、`localStorage` 和时间，时间由调用方传入。
- `src/storage.js` 读写 `localStorage`。`src/store.js` 持有唯一的 `state`，界面只经 `commit` 改状态并写回。
- `src/ui/` 按职责分成 `dom`、`render`、`layout`、`effects`、`geometry`、`sheets`、`gestures`、`kids`、`looks`。`src/main.js` 只组装并启动。
- 孩子卡片按 `state.kids` 生成，头像和颜色按 id 查 `looks.js` 的表。

本地开发用 `npm run serve` 起一个零依赖的静态服务器。

## 后果

- 领域规则可以在 Node 里直接测试。
- 每个模块的依赖写在 `import` 里，模块之间没有环。
- 不能再双击 `index.html` 使用：浏览器不允许从 `file://` 加载 module。本地要经 HTTP 打开，部署方式不变。
- 文件数从 1 个变成约 20 个。

## 被拒绝的方案

- 拆成多个普通 `<script>`：仍能双击打开，但所有函数共享全局作用域，依赖关系看不见，领域规则也无法在 Node 里导入测试。
- 保留单文件，只在文件内部整理函数：改动最小，但规则仍然没法单独测试，文件仍会继续变长。
- 引入 Vite 等构建工具：能打包回单文件，但为一个无依赖的小应用增加了构建步骤和依赖。需要时可以再加。

## 落地

按 Martin Fowler 的重构方式分阶段完成，每一阶段先让测试全绿再提交：先补 Playwright 和 `node --test` 安全网（见 [0002](0002-以自动化测试守住行为.md)），再原样搬出样式和脚本，再提炼领域层，再拆界面模块，最后把孩子卡片和颜色改为按数据生成。
