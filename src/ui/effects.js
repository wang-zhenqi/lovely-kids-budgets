import { currentKid as kid } from "../store.js";
import { fillRatio, jarMood } from "../domain/kids.js";
import { coinCount, quad, arcControl } from "./geometry.js";
import { catsEl, jar, fill, jarNum, ghost } from "./dom.js";

let fxToken = 0;
let coinSeq = 0;

export function cancelEffects() {
  fxToken++;
  document.querySelectorAll(".fly-coin").forEach((n) => n.remove());
  jar.classList.remove("is-filling");
}

export function displayedAmount() {
  const n = parseInt(String(jarNum.textContent).replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : kid().balance;
}

export function displayedRatio() {
  const h = parseFloat(fill.style.height);
  if (Number.isFinite(h)) return Math.max(0, Math.min(1, h / 100));
  return fillRatio(kid().balance, kid().budget);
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
  const c = arcControl(sx, sy, ex, ey, mode, window.innerWidth);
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
    const mood = jarMood(toRatio);
    jar.classList.toggle("is-sad", mood.sad);
    jar.classList.toggle("is-empty", mood.empty);
    jar.classList.remove("is-filling");
  }
  requestAnimationFrame(frame);
}

export function playStream(spec) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || spec.amount <= 0) return false;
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
  if (!mouth || !other) return false;
  const token = ++fxToken;
  document.querySelectorAll(".fly-coin").forEach((n) => n.remove());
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
  return true;
}
