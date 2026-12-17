import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));

function outputRoot() {
  const config = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  return resolve(root, config.outputDirectory);
}

test("Vercel 从仓库根目录静态发布，不安装依赖、不构建", () => {
  const config = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  assert.equal(config.framework, null);
  assert.equal(config.installCommand, "");
  assert.equal(config.buildCommand, null);
  assert.equal(config.outputDirectory, ".");
  assert.equal(outputRoot(), root);
});

test("页面、样式和入口模块都在静态输出目录里", () => {
  const out = outputRoot();
  const html = readFileSync(join(out, "index.html"), "utf8");
  const refs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((href) => !href.startsWith("#") && !/^[a-z]+:/i.test(href));
  assert.deepEqual(refs.sort(), ["src/main.js", "styles.css"]);
  for (const href of refs) {
    const file = normalize(join(out, href));
    assert.equal(file.startsWith(out), true);
    assert.equal(existsSync(file), true, href);
  }
});

test("入口模块引用的本地文件都在静态输出目录里", () => {
  const out = outputRoot();
  const pending = [join(out, "src/main.js")];
  const seen = new Set();
  while (pending.length) {
    const file = pending.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    assert.equal(file.startsWith(out), true);
    assert.equal(existsSync(file), true, file);
    const source = readFileSync(file, "utf8");
    const specs = [
      ...source.matchAll(/from\s+["'](\.[^"']+)["']/g),
      ...source.matchAll(/import\s*\(\s*["'](\.[^"']+)["']\s*\)/g)
    ].map((match) => match[1]);
    for (const spec of specs) {
      pending.push(normalize(join(dirname(file), spec)));
    }
  }
  const modules = readdirSync(join(out, "src"), { recursive: true })
    .filter((name) => String(name).endsWith(".js"))
    .map((name) => join(out, "src", String(name)));
  assert.deepEqual(modules.sort(), [...seen].sort());
});

test("本地 npm 脚本保持不变", () => {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.deepEqual(pkg.scripts, {
    serve: "node scripts/serve.mjs",
    "test:unit": "node --test tests/unit/",
    "test:e2e": "playwright test",
    test: "npm run test:unit && npm run test:e2e"
  });
});
