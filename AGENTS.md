# lovely-kids-budgets

给孩子记录日常花费的单页应用。代码是浏览器原生 ES module，不用构建，但要经 HTTP 打开：运行 `npm run serve`，再访问它打印的地址。数据在浏览器 `localStorage`，键名是 `lovely-kids-budget-v1`。

## 文档

先读 `docs/INDEX.md`，再只打开该问题的那一个归属。编写、查阅、捕获或收束文档时，遵循技能 `kb-bootstrap`。本项目特有的约定在 `docs/SCHEMA.md`。

## Cursor Cloud specific instructions

没有包管理器、lint、测试或构建。安装阶段只确认仓库根目录的 `index.html` 可读：

`python3 -c 'import pathlib; p=pathlib.Path("index.html"); assert p.is_file() and p.stat().st_size>0'`

环境启动时在 8765 端口提供页面。该端口已在监听时，启动命令立刻退出：

`bash -c 'if (echo >/dev/tcp/127.0.0.1/8765) >/dev/null 2>&1; then exit 0; fi; exec python3 -m http.server 8765 --bind 0.0.0.0'`

用浏览器打开 `http://127.0.0.1:8765/`。记一笔账时，把存钱罐拖到消费分类上，再填写金额。

## 代码入口

领域规则以 `docs/domains/` 为准。下面只标文件入口：

- 预算、余额与存钱罐：`src/domain/kids.js`，界面在 `src/ui/kids.js`、`src/ui/looks.js`
- 消费分类：`src/domain/categories.js`，界面在 `src/ui/sheets.js`、`src/ui/gestures.js`
- 记账：`src/domain/ledger.js`，界面在 `src/ui/sheets.js`、`src/ui/gestures.js`
- 本地保存：`src/storage.js` 的 `load`、`save`，`src/domain/state.js` 的 `normalize`，`src/store.js` 的 `commit`

`src/domain/` 不碰 DOM 和 `localStorage`。界面只经 `src/store.js` 的 `commit` 改状态并写回。分层和取舍见 `docs/decisions/`。

## 测试

改代码前后都跑 `npm test`。它先跑 `tests/unit/` 的 `node --test`，再跑 `tests/e2e/` 的 Playwright。只改领域层时可以只跑 `npm run test:unit`。首次运行 Playwright 前执行 `npx playwright install chromium`。
