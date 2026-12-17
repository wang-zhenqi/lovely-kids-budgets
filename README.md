# 芊芊和万万的存钱罐

给芊芊和万万记日常花费的单页工具。每个孩子有自己的预算和存钱罐。从存钱罐拖一枚硬币到消费分类上，就记下一笔花费。

页面按手机尺寸设计，也可以加到主屏幕。数据只保存在当前浏览器里。

## 本地运行

不需要构建，但浏览器不允许从 `file://` 加载 ES module，所以要经 HTTP 打开：

```sh
npm run serve
```

然后在浏览器里打开它打印的地址。端口默认 5173，可用环境变量 `PORT` 改。

## 测试

```sh
npm install
npx playwright install chromium
npm test
```

`npm test` 先跑领域层的单元测试（`node --test`），再用 Playwright 在手机尺寸的 Chromium 里跑界面流程。

各项规则和代码现在的行为见 [docs/INDEX.md](docs/INDEX.md)。
