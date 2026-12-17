const ICONS = ["🍿","🧸","📚","🎮","🥤","🍦","🍪","🎁","👕","🎈","🎨","⚽","🎵","🍕","🍎","🧃","🧩","🚌"];
const DEFAULT_CATS = [
  { id: "snack", name: "零食", icon: "🍿" },
  { id: "toy", name: "玩具", icon: "🧸" },
  { id: "book", name: "书本", icon: "📚" },
  { id: "game", name: "游戏", icon: "🎮" },
  { id: "drink", name: "冷饮", icon: "🥤" }
];
const STORE = "lovely-kids-budget-v1";
const BUDGET = 50;

const state = normalize(load()) || {
  current: "qianqian",
  kids: {
    qianqian: { name: "芊芊", budget: BUDGET, balance: BUDGET },
    wanwan: { name: "万万", budget: BUDGET, balance: BUDGET }
  },
  cats: DEFAULT_CATS.map((c) => Object.assign({}, c)),
  logs: []
};

const app = document.getElementById("app");
const stage = document.getElementById("stage");
const catsEl = document.getElementById("cats");
const jar = document.getElementById("jar");
const fill = document.getElementById("fill");
const jarNum = document.getElementById("jarNum");
const ghost = document.getElementById("ghost");
const overlay = document.getElementById("overlay");
const sheet = document.getElementById("sheet");
const sheetCat = document.getElementById("sheetCat");
const sheetForm = document.getElementById("sheetForm");
const emptyMsg = document.getElementById("emptyMsg");
const amountEl = document.getElementById("amount");
const noteEl = document.getElementById("note");
const toastEl = document.getElementById("toast");
const spendFloat = document.getElementById("spendFloat");
const catOverlay = document.getElementById("catOverlay");
const catSheet = document.getElementById("catSheet");
const catSheetTitle = document.getElementById("catSheetTitle");
const iconPick = document.getElementById("iconPick");
const catNameEl = document.getElementById("catName");
const catDelete = document.getElementById("catDelete");
const catSave = document.getElementById("catSave");
const ledgerBtn = document.getElementById("ledgerBtn");
const ledgerOverlay = document.getElementById("ledgerOverlay");
const ledgerSheet = document.getElementById("ledgerSheet");
const ledgerList = document.getElementById("ledgerList");

let pendingCat = null;
let dragging = false;
let dragMoved = false;
let startX = 0;
let startY = 0;
let pointerId = null;
let toastTimer = 0;
let holdTimer = 0;
let holdCat = null;
let holdStart = null;
let catMode = "add";
let editingId = null;
let pickedIcon = ICONS[0];
let spendAfterAdd = false;

function load() {
  try {
    const raw = localStorage.getItem(STORE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalize(data) {
  if (!data) return null;
  if (!Array.isArray(data.cats) || !data.cats.length) {
    data.cats = DEFAULT_CATS.map((c) => Object.assign({}, c));
  }
  if (!Array.isArray(data.logs)) data.logs = [];
  return data;
}

function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {}
}

function kid() {
  return state.kids[state.current];
}

function findCat(id) {
  return state.cats.find((c) => c.id === id);
}

function overlayOpen() {
  return overlay.classList.contains("show") || catOverlay.classList.contains("show") || ledgerOverlay.classList.contains("show");
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtWhen(ts) {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return m + "-" + day + " " + h + ":" + min;
}

function renderLedger() {
  const logs = Array.isArray(state.logs) ? state.logs : [];
  if (!logs.length) {
    ledgerList.innerHTML = '<p class="ledger-empty">还没有记账</p>';
    return;
  }
  ledgerList.innerHTML = logs.map((log) => {
    const kidId = log.kid === "wanwan" ? "wanwan" : log.kid === "qianqian" ? "qianqian" : "";
    const kidName = kidId && state.kids[kidId] ? state.kids[kidId].name : "";
    const icon = log.icon || "📦";
    const catName = escapeHtml(log.name || "分类");
    const note = log.note
      ? '<div class="sub">' + escapeHtml(log.note) + "</div>"
      : "";
    const who = kidName
      ? '<span class="kid-name">' + escapeHtml(kidName) + "</span>" +
        '<span class="cat-name">' + catName + "</span>"
      : '<span class="cat-name">' + catName + "</span>";
    const rowClass = "ledger-row" + (kidId ? " is-" + kidId : "");
    return '<div class="ledger-item" data-log="' + escapeHtml(log.id) + '">' +
      '<div class="' + rowClass + '">' +
        '<div class="ico">' + icon + "</div>" +
        '<div class="meta">' +
          '<div class="who">' + who + "</div>" +
          note +
          '<div class="sub">' + fmtWhen(log.at) + "</div>" +
        "</div>" +
        '<div class="amt">−¥' + Number(log.amount).toFixed(0) + "</div>" +
      "</div>" +
      '<button class="ledger-del" type="button" aria-label="删除">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
          '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
        "</svg>" +
      "</button>" +
    "</div>";
  }).join("");
}

const LEDGER_DEL_W = 64;

function ledgerRowTx(item) {
  const row = item && item.querySelector(".ledger-row");
  if (!row) return 0;
  const m = /translateX\((-?\d+(?:\.\d+)?)px\)/.exec(row.style.transform || "");
  if (m) return parseFloat(m[1]);
  return item.classList.contains("is-open") ? -LEDGER_DEL_W : 0;
}

function setLedgerRowTx(item, x, animate) {
  const row = item && item.querySelector(".ledger-row");
  if (!row) return;
  const px = Math.max(-LEDGER_DEL_W, Math.min(0, x));
  row.style.transition = animate ? "transform 0.2s ease" : "none";
  row.style.transform = px ? "translateX(" + px + "px)" : "";
  item.classList.toggle("is-open", px <= -LEDGER_DEL_W + 0.5);
}

function closeLedgerSwipes(except) {
  ledgerList.querySelectorAll(".ledger-item.is-open").forEach((el) => {
    if (el !== except) setLedgerRowTx(el, 0, true);
  });
}

function deleteLog(id) {
  if (!id || !Array.isArray(state.logs)) return;
  const i = state.logs.findIndex((l) => l.id === id);
  if (i < 0) return;
  const log = state.logs[i];
  const amt = Math.round(Number(log.amount) || 0);
  const owner = log.kid ? state.kids[log.kid] : null;
  if (owner && amt > 0) owner.balance += amt;
  state.logs.splice(i, 1);
  save();
  render();
}

function openLedger() {
  renderLedger();
  ledgerOverlay.classList.add("show");
}

function closeLedger() {
  ledgerOverlay.classList.remove("show");
}

function fitBudgetInput(el) {
  const n = Math.max(1, String(el.value || "0").length);
  el.style.width = (n + 0.4) + "ch";
}

function applyBudget(kidId, raw) {
  const k = state.kids[kidId];
  const n = parseInt(String(raw).replace(/\D/g, ""), 10);
  if (!Number.isFinite(n) || n < 0) return k.budget;
  const spent = Math.max(0, k.budget - k.balance);
  k.budget = n;
  k.balance = Math.max(0, n - spent);
  save();
  return n;
}

let fxToken = 0;

function clearCoins() {
  document.querySelectorAll(".fly-coin").forEach((n) => n.remove());
}

function displayedAmount() {
  const n = parseInt(String(jarNum.textContent).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : kid().balance;
}

function displayedRatio() {
  const h = parseFloat(fill.style.height);
  if (Number.isFinite(h)) return Math.max(0, Math.min(1, h / 100));
  const total = kid().budget;
  return total > 0 ? Math.max(0, Math.min(1, kid().balance / total)) : 0;
}

function pointOf(el) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 2 && r.height < 2) return null;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function catButton(catId) {
  const nodes = catsEl.querySelectorAll("[data-cat]");
  for (const n of nodes) if (n.dataset.cat === catId) return n;
  return null;
}

function coinCount(amount) {
  if (amount <= 0) return 0;
  return Math.max(3, Math.min(8, Math.ceil(amount / 10)));
}

function quad(t, a, b, c) {
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}

function arcControl(sx, sy, ex, ey, mode) {
  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  if (mode === "in") {
    const side = sx < window.innerWidth / 2 ? -1 : 1;
    return { x: mx + side * 86, y: my - 16 };
  }
  const lift = Math.max(64, Math.min(150, Math.hypot(ex - sx, ey - sy) * 0.42));
  return { x: mx, y: Math.min(sy, ey) - lift };
}

let coinSeq = 0;

function makeCoinSvg() {
  const src = ghost.querySelector("svg");
  if (!src) return null;
  const n = ++coinSeq;
  const wrap = document.createElement("div");
  wrap.innerHTML = src.outerHTML
    .replaceAll("coinFace", "coinFace" + n)
    .replaceAll("coinRim", "coinRim" + n);
  return wrap.firstElementChild;
}

function flyCoin(sx, sy, ex, ey, delay, mode, flight) {
  const svg = makeCoinSvg();
  if (!svg) return;
  const el = document.createElement("div");
  el.className = "fly-coin";
  el.appendChild(svg);
  document.body.appendChild(el);
  const c = arcControl(sx, sy, ex, ey, mode);
  const frames = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = quad(t, sx, c.x, ex);
    const y = quad(t, sy, c.y, ey);
    let opacity = 1;
    let scale = 1;
    if (mode === "out") {
      opacity = t < 0.08 ? t / 0.08 : t > 0.88 ? (1 - t) / 0.12 : 1;
      scale = t < 0.12 ? 0.4 + (t / 0.12) * 0.6 : 1 - (t - 0.12) * 0.42;
    } else {
      opacity = t < 0.06 ? t / 0.06 : t > 0.84 ? (1 - t) / 0.16 : 1;
      scale = t < 0.12 ? 0.62 : 1.08 - t * 0.72;
    }
    frames.push({
      transform: "translate(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px) translate(-50%, -50%) scale(" + scale.toFixed(3) + ") rotate(" + (t * (mode === "out" ? 48 : -36)).toFixed(1) + "deg)",
      opacity: Math.max(0, opacity)
    });
  }
  const anim = el.animate(frames, {
    duration: flight,
    delay: delay,
    easing: "linear",
    fill: "forwards"
  });
  anim.onfinish = () => el.remove();
}

function animateJar(fromRatio, toRatio, fromAmt, toAmt, ms, token) {
  const t0 = performance.now();
  fill.style.transition = "none";
  function frame(now) {
    if (token !== fxToken) return;
    const p = Math.min(1, (now - t0) / ms);
    const s = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const ratio = fromRatio + (toRatio - fromRatio) * s;
    const amt = Math.round(fromAmt + (toAmt - fromAmt) * s);
    fill.style.height = (Math.max(0, Math.min(1, ratio)) * 100) + "%";
    fill.style.opacity = ratio <= 0.001 ? "0" : "1";
    jarNum.textContent = "¥" + amt;
    if (p < 1) {
      requestAnimationFrame(frame);
      return;
    }
    fill.style.transition = "";
    fill.style.height = (Math.max(0, Math.min(1, toRatio)) * 100) + "%";
    fill.style.opacity = toRatio <= 0 ? "0" : "1";
    jarNum.textContent = "¥" + toAmt;
    jar.classList.toggle("is-sad", toRatio > 0 && toRatio < 0.18);
    jar.classList.toggle("is-empty", toRatio === 0);
    jar.classList.remove("is-filling");
  }
  requestAnimationFrame(frame);
}

function playStream(spec) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || spec.amount <= 0) {
    render();
    return;
  }
  const mouth = pointOf(jar.querySelector(".slot"));
  let other = null;
  if (spec.mode === "in") {
    const chip = pointOf(document.querySelector('.kid[data-kid="' + spec.kidId + '"] .budget'));
    if (chip) {
      const side = chip.x < window.innerWidth / 2 ? -1 : 1;
      other = { x: chip.x + side * 36, y: Math.max(8, chip.y - 8) };
    }
  } else {
    const btn = catButton(spec.catId);
    other = pointOf(btn ? btn.querySelector(".cat-icon") : null);
  }
  if (!mouth || !other) {
    render();
    return;
  }
  const token = ++fxToken;
  clearCoins();
  const count = coinCount(spec.amount);
  const flight = spec.mode === "in" ? 760 : 680;
  const stagger = 110;
  const stream = stagger * (count - 1) + flight;
  const waterDelay = spec.mode === "in" ? 260 : 50;
  const waterMs = Math.max(420, stream - waterDelay);
  const start = spec.mode === "in" ? other : mouth;
  const end = spec.mode === "in" ? mouth : other;
  if (spec.mode === "in") jar.classList.add("is-filling");
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) / 2) * 10;
    flyCoin(start.x + spread, start.y, end.x, end.y, i * stagger, spec.mode, flight);
  }
  setTimeout(() => {
    if (token !== fxToken) return;
    animateJar(spec.fromRatio, spec.toRatio, spec.fromAmt, spec.toAmt, waterMs, token);
  }, waterDelay);
  if (spec.mode === "out" && spec.catId) {
    setTimeout(() => {
      if (token !== fxToken) return;
      const btn = catButton(spec.catId);
      if (!btn) return;
      btn.classList.remove("is-catch");
      void btn.offsetWidth;
      btn.classList.add("is-catch");
    }, Math.round(flight * 0.84));
  }
}

function render(opts) {
  const keepJar = opts && opts.keepJar;
  if (!keepJar) {
    fxToken++;
    clearCoins();
    jar.classList.remove("is-filling");
  }
  const accent = state.current === "qianqian" ? "var(--qian)" : "var(--wan)";
  document.documentElement.style.setProperty("--accent", accent);

  document.querySelectorAll(".kid").forEach((btn) => {
    const on = btn.dataset.kid === state.current;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
    const k = state.kids[btn.dataset.kid];
    const input = btn.querySelector("[data-budget]");
    if (document.activeElement !== input) {
      input.value = String(k.budget);
    }
    fitBudgetInput(input);
  });

  if (!keepJar) {
    const total = kid().budget;
    const ratio = total > 0 ? Math.max(0, Math.min(1, kid().balance / total)) : 0;
    fill.style.transition = "";
    fill.style.height = (ratio * 100) + "%";
    fill.style.opacity = ratio === 0 ? "0" : "1";
    jarNum.textContent = "¥" + kid().balance;
    jar.classList.toggle("is-sad", ratio > 0 && ratio < 0.18);
    jar.classList.toggle("is-empty", ratio === 0);
  }
  renderLedger();
}

function renderCats() {
  catsEl.innerHTML = "";
  state.cats.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "cat";
    btn.type = "button";
    btn.dataset.cat = c.id;
    btn.innerHTML = '<span class="cat-icon"></span><span class="label"></span>';
    btn.querySelector(".cat-icon").textContent = c.icon;
    btn.querySelector(".label").textContent = c.name;
    catsEl.appendChild(btn);
  });
  const add = document.createElement("button");
  add.className = "cat is-add";
  add.type = "button";
  add.dataset.cat = "add";
  add.innerHTML = '<span class="cat-icon">➕</span><span class="label">添加</span>';
  catsEl.appendChild(add);
  layoutFan();
}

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

function layoutFan() {
  const nodes = [...catsEl.querySelectorAll(".cat")];
  const n = nodes.length;
  if (!n) return;
  const sr = stage.getBoundingClientRect();
  const w = sr.width;
  const h = sr.height;
  if (w < 8 || h < 8) {
    if (layoutFan.tries > 30) return;
    layoutFan.tries = (layoutFan.tries || 0) + 1;
    requestAnimationFrame(layoutFan);
    return;
  }
  layoutFan.tries = 0;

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

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function paintIcons() {
  iconPick.innerHTML = "";
  ICONS.forEach((icon) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = icon;
    if (icon === pickedIcon) b.classList.add("is-on");
    b.addEventListener("click", () => {
      pickedIcon = icon;
      paintIcons();
    });
    iconPick.appendChild(b);
  });
}

function openCatSheet(mode, cat, opts) {
  catMode = mode;
  editingId = cat ? cat.id : null;
  pickedIcon = cat ? cat.icon : ICONS[0];
  catSheetTitle.textContent = mode === "add" ? "新建分类" : "修改分类";
  catNameEl.value = cat ? cat.name : "";
  catDelete.hidden = mode !== "edit";
  spendAfterAdd = !!(opts && opts.spendAfter);
  paintIcons();
  catOverlay.classList.add("show");
  setTimeout(() => catNameEl.focus(), 40);
}

function closeCatSheet() {
  catOverlay.classList.remove("show");
  editingId = null;
  spendAfterAdd = false;
  catNameEl.blur();
}

function saveCatSheet() {
  const name = catNameEl.value.trim();
  if (!name) {
    catNameEl.classList.remove("shake");
    void catNameEl.offsetWidth;
    catNameEl.classList.add("shake");
    return;
  }
  const chainSpend = spendAfterAdd && catMode === "add";
  let newId = null;
  if (catMode === "add") {
    newId = "c" + Date.now();
    state.cats.push({
      id: newId,
      name: name.slice(0, 6),
      icon: pickedIcon
    });
  } else {
    const c = findCat(editingId);
    if (c) {
      c.name = name.slice(0, 6);
      c.icon = pickedIcon;
    }
  }
  save();
  closeCatSheet();
  renderCats();
  if (chainSpend && newId) openSheet(newId);
}

function deleteEditingCat() {
  if (!editingId) return;
  state.cats = state.cats.filter((c) => c.id !== editingId);
  save();
  closeCatSheet();
  renderCats();
}

function hitCat(x, y) {
  const el = document.elementFromPoint(x, y);
  return el ? el.closest("[data-cat]") : null;
}

function clearTargets() {
  document.querySelectorAll(".cat.is-target").forEach((c) => c.classList.remove("is-target"));
}

function endDrag() {
  if (pointerId != null && jar.hasPointerCapture(pointerId)) {
    jar.releasePointerCapture(pointerId);
  }
  pointerId = null;
  dragging = false;
  dragMoved = false;
  jar.classList.remove("is-held");
  ghost.classList.remove("show");
  ghost.style.display = "none";
  app.classList.remove("is-dragging");
  clearTargets();
}

function openSheet(catKey) {
  const cat = findCat(catKey);
  if (!cat) return;
  pendingCat = catKey;
  overlay.classList.add("show");
  if (kid().balance <= 0) {
    sheetCat.textContent = cat.icon + " " + cat.name;
    sheetForm.hidden = true;
    emptyMsg.hidden = false;
    return;
  }
  sheetForm.hidden = false;
  emptyMsg.hidden = true;
  sheetCat.textContent = cat.icon + " " + cat.name;
  amountEl.value = "";
  noteEl.value = "";
  setTimeout(() => amountEl.focus(), 50);
}

function closeSheet() {
  overlay.classList.remove("show");
  pendingCat = null;
  amountEl.blur();
  noteEl.blur();
}

function confirmSpend() {
  if (kid().balance <= 0) {
    closeSheet();
    return;
  }
  const n = parseInt(String(amountEl.value).replace(/\D/g, ""), 10);
  if (!n || n <= 0) {
    amountEl.classList.remove("shake");
    void amountEl.offsetWidth;
    amountEl.classList.add("shake");
    return;
  }
  if (n > kid().balance) {
    amountEl.classList.remove("shake");
    void amountEl.offsetWidth;
    amountEl.classList.add("shake");
    toast("只剩 ¥" + kid().balance);
    return;
  }
  const catId = pendingCat;
  const cat = findCat(catId);
  const fromAmt = displayedAmount();
  const fromRatio = displayedRatio();
  kid().balance -= n;
  if (!Array.isArray(state.logs)) state.logs = [];
  state.logs.unshift({
    id: "l" + Date.now(),
    kid: state.current,
    catId: catId,
    name: cat ? cat.name : "",
    icon: cat ? cat.icon : "📦",
    amount: n,
    note: noteEl.value.trim(),
    at: Date.now()
  });
  save();
  closeSheet();
  const after = kid().balance;
  const budget = kid().budget;
  const toRatio = budget > 0 ? Math.max(0, Math.min(1, after / budget)) : 0;
  render({ keepJar: true });
  playStream({
    mode: "out",
    catId: catId,
    amount: n,
    fromRatio: fromRatio,
    toRatio: toRatio,
    fromAmt: fromAmt,
    toAmt: after
  });
  if (navigator.vibrate) navigator.vibrate(12);
}

jar.addEventListener("pointerdown", (e) => {
  if (overlayOpen()) return;
  if (e.button) return;
  e.preventDefault();
  dragging = true;
  dragMoved = false;
  startX = e.clientX;
  startY = e.clientY;
  pointerId = e.pointerId;
  jar.classList.add("is-held");
  jar.setPointerCapture(e.pointerId);
});

jar.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;
  if (!dragMoved && Math.hypot(dx, dy) < 12) return;
  dragMoved = true;
  app.classList.add("is-dragging");
  ghost.classList.add("show");
  ghost.style.display = "block";
  ghost.style.left = e.clientX + "px";
  ghost.style.top = e.clientY + "px";
  clearTargets();
  const cat = hitCat(e.clientX, e.clientY);
  if (cat) cat.classList.add("is-target");
});

function dropAt(x, y) {
  const cat = hitCat(x, y);
  endDrag();
  if (!cat) return;
  const key = cat.dataset.cat;
  if (key === "add") {
    openCatSheet("add", null, { spendAfter: true });
    return;
  }
  openSheet(key);
}

jar.addEventListener("pointerup", (e) => {
  if (!dragging) return;
  if (!dragMoved) {
    endDrag();
    return;
  }
  dropAt(e.clientX, e.clientY);
});

jar.addEventListener("pointercancel", () => {
  if (dragging) endDrag();
});

document.querySelectorAll(".kid").forEach((card) => {
  const input = card.querySelector("[data-budget]");

  card.addEventListener("click", (e) => {
    if (overlayOpen()) return;
    if (e.target.closest(".budget")) return;
    state.current = card.dataset.kid;
    save();
    render();
  });

  card.addEventListener("keydown", (e) => {
    if (e.target === input) return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    state.current = card.dataset.kid;
    save();
    render();
  });

  input.addEventListener("pointerdown", (e) => e.stopPropagation());

  input.addEventListener("focus", () => {
    if (state.current !== card.dataset.kid) {
      state.current = card.dataset.kid;
      save();
      render();
    }
    requestAnimationFrame(() => input.select());
  });

  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "");
    fitBudgetInput(input);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      input.blur();
    }
    if (e.key === "Escape") {
      input.value = String(state.kids[card.dataset.kid].budget);
      input.blur();
    }
  });

  input.addEventListener("blur", () => {
    const id = card.dataset.kid;
    const before = state.kids[id].balance;
    const fromAmt = state.current === id ? displayedAmount() : before;
    const fromRatio = state.current === id ? displayedRatio() : 0;
    const n = applyBudget(id, input.value);
    input.value = String(n);
    fitBudgetInput(input);
    const after = state.kids[id].balance;
    if (state.current === id && after > before) {
      const toRatio = n > 0 ? Math.max(0, Math.min(1, after / n)) : 0;
      render({ keepJar: true });
      playStream({
        mode: "in",
        kidId: id,
        amount: after - before,
        fromRatio: fromRatio,
        toRatio: toRatio,
        fromAmt: fromAmt,
        toAmt: after
      });
      return;
    }
    render();
  });
});

function clearHold() {
  clearTimeout(holdTimer);
  holdTimer = 0;
  holdCat = null;
  holdStart = null;
}

catsEl.addEventListener("pointerdown", (e) => {
  if (overlayOpen() || dragging) return;
  const cat = e.target.closest("[data-cat]");
  if (!cat) return;
  holdCat = cat;
  holdStart = { x: e.clientX, y: e.clientY };
  if (cat.dataset.cat === "add") return;
  holdTimer = setTimeout(() => {
    const c = findCat(cat.dataset.cat);
    holdTimer = 0;
    if (c) openCatSheet("edit", c);
  }, 480);
});

catsEl.addEventListener("pointermove", (e) => {
  if (!holdStart) return;
  if (Math.hypot(e.clientX - holdStart.x, e.clientY - holdStart.y) > 12) {
    clearHold();
  }
});

catsEl.addEventListener("pointerup", (e) => {
  const cat = holdCat;
  const wasHold = holdTimer;
  const start = holdStart;
  clearTimeout(holdTimer);
  holdTimer = 0;
  holdCat = null;
  holdStart = null;
  if (!cat || overlayOpen() || dragging) return;
  if (cat.dataset.cat === "add" && start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 12) {
    openCatSheet("add");
  }
  if (wasHold) {
    /* short tap on existing cat does nothing */
  }
});

catsEl.addEventListener("pointercancel", clearHold);
catsEl.addEventListener("lostpointercapture", clearHold);

overlay.addEventListener("pointerdown", (e) => {
  if (!sheet.contains(e.target)) closeSheet();
});

catOverlay.addEventListener("pointerdown", (e) => {
  if (!catSheet.contains(e.target)) closeCatSheet();
});

ledgerBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (dragging) return;
  openLedger();
});

let ledgerSwipe = null;

ledgerList.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".ledger-del")) return;
  const item = e.target.closest(".ledger-item");
  if (!item) return;
  closeLedgerSwipes(item);
  ledgerSwipe = {
    item,
    startX: e.clientX,
    startY: e.clientY,
    base: ledgerRowTx(item),
    axis: null,
    pid: e.pointerId
  };
});

ledgerList.addEventListener("pointermove", (e) => {
  if (!ledgerSwipe || e.pointerId !== ledgerSwipe.pid) return;
  const dx = e.clientX - ledgerSwipe.startX;
  const dy = e.clientY - ledgerSwipe.startY;
  if (!ledgerSwipe.axis) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    ledgerSwipe.axis = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
    if (ledgerSwipe.axis === "h") {
      try { ledgerList.setPointerCapture(e.pointerId); } catch {}
    }
  }
  if (ledgerSwipe.axis !== "h") return;
  e.preventDefault();
  setLedgerRowTx(ledgerSwipe.item, ledgerSwipe.base + dx, false);
});

function finishLedgerSwipe(e) {
  if (!ledgerSwipe || (e && e.pointerId !== ledgerSwipe.pid)) return;
  const item = ledgerSwipe.item;
  const axis = ledgerSwipe.axis;
  const moved = e
    ? Math.hypot(e.clientX - ledgerSwipe.startX, e.clientY - ledgerSwipe.startY)
    : 0;
  const x = ledgerRowTx(item);
  if (!axis && moved < 8 && item.classList.contains("is-open")) {
    setLedgerRowTx(item, 0, true);
  } else if (axis === "h") {
    setLedgerRowTx(item, x <= -LEDGER_DEL_W * 0.4 ? -LEDGER_DEL_W : 0, true);
  }
  ledgerSwipe = null;
}

ledgerList.addEventListener("pointerup", finishLedgerSwipe);
ledgerList.addEventListener("pointercancel", finishLedgerSwipe);

ledgerList.addEventListener("click", (e) => {
  const btn = e.target.closest(".ledger-del");
  if (!btn) return;
  const item = btn.closest(".ledger-item");
  if (item) deleteLog(item.dataset.log);
});

ledgerOverlay.addEventListener("pointerdown", (e) => {
  if (!ledgerSheet.contains(e.target)) closeLedger();
});

document.getElementById("confirm").addEventListener("click", confirmSpend);
catSave.addEventListener("click", saveCatSheet);
catDelete.addEventListener("click", deleteEditingCat);

amountEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") confirmSpend();
});

amountEl.addEventListener("input", () => {
  amountEl.value = amountEl.value.replace(/\D/g, "");
});

catNameEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveCatSheet();
});

window.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("touchmove", (e) => {
  if (dragging || holdTimer || (ledgerSwipe && ledgerSwipe.axis === "h")) e.preventDefault();
}, { passive: false });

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

window.addEventListener("resize", fitApp);
window.addEventListener("pageshow", fitApp);
window.visualViewport?.addEventListener("resize", fitApp);
window.visualViewport?.addEventListener("scroll", fitApp);

render();
renderCats();
fitApp();
requestAnimationFrame(fitApp);
setTimeout(fitApp, 120);
setTimeout(fitApp, 400);
