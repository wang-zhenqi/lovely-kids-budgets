import { app, stage, catsEl, jar, ledgerBtn } from "./dom.js";

function placeArc(nodes, cx, yApex, radius, gap, minY, minX, maxX) {
  const m = nodes.length;
  if (!m) return;
  const mid = (m - 1) / 2;
  nodes.forEach((node, i) => {
    const dx = (i - mid) * gap;
    const x = Math.min(maxX, Math.max(minX, cx + dx));
    const drop = radius > Math.abs(dx)
      ? radius - Math.sqrt(radius * radius - dx * dx)
      : 0;
    node.style.setProperty("--x", x + "px");
    node.style.setProperty("--y", Math.max(minY, yApex + drop) + "px");
  });
}

let layoutTries = 0;

export function layoutFan() {
  const nodes = [...catsEl.querySelectorAll(".cat")];
  const n = nodes.length;
  if (!n) return;
  const sr = stage.getBoundingClientRect();
  const w = sr.width;
  const h = sr.height;
  if (w < 8 || h < 8) {
    if (layoutTries > 30) return;
    layoutTries++;
    requestAnimationFrame(layoutFan);
    return;
  }
  layoutTries = 0;

  let size = Math.round(Math.min(52, Math.max(40, w / 7.1)));
  if (n >= 10) size = Math.min(size, 42);
  if (n >= 14) size = Math.min(size, 36);

  const aspect = 1.12;
  const bottomPad = Math.max(6, Math.round(h * 0.012));
  let jarH = h * 0.43;
  let jarW = jarH / aspect;
  if (jarW > w * 0.82) {
    jarW = w * 0.82;
    jarH = jarW * aspect;
  }
  jarH = Math.min(jarH, h * 0.46);

  jar.style.width = Math.round(jarW) + "px";
  jar.style.height = Math.round(jarH) + "px";
  jar.style.bottom = bottomPad + "px";
  stage.style.setProperty("--cat-size", size + "px");
  document.documentElement.style.setProperty("--coin-size", Math.round(Math.min(size * 1.2, 60)) + "px");

  const cx = w / 2;
  const jarTop = h - jarH - bottomPad;
  const rowPitch = size + 44;
  const yInner = jarTop - size * 0.55 - 22;
  const minY = size * 0.7 + 8;
  const gap = size + 36;
  const minX = size * 0.52;
  const maxX = w - size * 0.52;
  const capAt = (half) => Math.max(1, Math.floor((2 * half) / gap) + 1);

  const innerHalf = Math.min(jarW * 0.48, w * 0.36, maxX - cx);
  const outerHalf = Math.min(cx - minX, jarW * 0.7, maxX - cx);
  const innerCap = Math.min(3, capAt(innerHalf));
  const outerCap = capAt(outerHalf);

  const nInner = Math.min(n, innerCap);
  const nOuter = Math.min(Math.max(0, n - nInner), outerCap);
  const nThird = Math.max(0, n - nInner - nOuter);

  const yOuter = nOuter || nThird ? Math.max(minY, yInner - rowPitch) : yInner;
  const yThird = nThird ? Math.max(minY, yOuter - rowPitch) : yOuter;
  const rInner = Math.max(innerHalf * 1.35, gap * 2);
  const rOuter = Math.max(outerHalf * 1.2, gap * 3);
  const rThird = Math.max(outerHalf * 1.35, gap * 3.4);

  let i = 0;
  placeArc(nodes.slice(i, i += nInner), cx, yInner, rInner, gap, minY, minX, maxX);
  placeArc(nodes.slice(i, i += nOuter), cx, yOuter, rOuter, gap, minY, minX, maxX);
  placeArc(nodes.slice(i, i += nThird), cx, yThird, rThird, gap, minY, minX, maxX);

  const btnW = ledgerBtn.offsetWidth || 56;
  const btnH = ledgerBtn.offsetHeight || 62;
  ledgerBtn.style.right = Math.max(4, Math.round((w - jarW) / 2 - btnW + 18)) + "px";
  ledgerBtn.style.bottom = Math.round(bottomPad + jarH * 0.22 - btnH / 2) + "px";
}

let fitTick = 0;

function applyViewport() {
  const vv = window.visualViewport;
  const h = Math.round((vv && vv.height) || window.innerHeight || document.documentElement.clientHeight);
  const top = vv ? Math.round(vv.offsetTop) : 0;
  document.body.style.inset = "auto";
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.top = top + "px";
  document.body.style.height = h + "px";
  app.style.height = h + "px";
  layoutFan();
}

function fitApp() {
  if (fitTick) return;
  fitTick = requestAnimationFrame(() => {
    fitTick = 0;
    applyViewport();
  });
}

export function watchViewport() {
  window.addEventListener("resize", fitApp);
  window.addEventListener("pageshow", fitApp);
  window.visualViewport?.addEventListener("resize", fitApp);
  window.visualViewport?.addEventListener("scroll", fitApp);
  fitApp();
  requestAnimationFrame(fitApp);
  setTimeout(fitApp, 120);
  setTimeout(fitApp, 400);
}
