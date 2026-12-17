import { state } from "../store.js";
import { findCat } from "../domain/categories.js";
import { app, catsEl, jar, ghost, ledgerBtn, ledgerList, overlayOpen } from "./dom.js";
import { openSheet, openCatSheet, openLedger } from "./sheets.js";

const LEDGER_DEL_W = 64;

const drag = { active: false, moved: false, startX: 0, startY: 0, pointerId: null };
const hold = { timer: 0, cat: null, start: null };
let swipe = null;

function hitCat(x, y) {
  const el = document.elementFromPoint(x, y);
  return el ? el.closest("[data-cat]") : null;
}

function clearTargets() {
  document.querySelectorAll(".cat.is-target").forEach((c) => c.classList.remove("is-target"));
}

function endDrag() {
  if (drag.pointerId != null && jar.hasPointerCapture(drag.pointerId)) {
    jar.releasePointerCapture(drag.pointerId);
  }
  drag.pointerId = null;
  drag.active = false;
  drag.moved = false;
  jar.classList.remove("is-held");
  ghost.classList.remove("show");
  ghost.style.display = "none";
  app.classList.remove("is-dragging");
  clearTargets();
}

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

function bindJarDrag() {
  jar.addEventListener("pointerdown", (e) => {
    if (overlayOpen()) return;
    if (e.button) return;
    e.preventDefault();
    drag.active = true;
    drag.moved = false;
    drag.startX = e.clientX;
    drag.startY = e.clientY;
    drag.pointerId = e.pointerId;
    jar.classList.add("is-held");
    jar.setPointerCapture(e.pointerId);
  });

  jar.addEventListener("pointermove", (e) => {
    if (!drag.active) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 12) return;
    drag.moved = true;
    app.classList.add("is-dragging");
    ghost.classList.add("show");
    ghost.style.display = "block";
    ghost.style.left = e.clientX + "px";
    ghost.style.top = e.clientY + "px";
    clearTargets();
    const cat = hitCat(e.clientX, e.clientY);
    if (cat) cat.classList.add("is-target");
  });

  jar.addEventListener("pointerup", (e) => {
    if (!drag.active) return;
    if (!drag.moved) {
      endDrag();
      return;
    }
    dropAt(e.clientX, e.clientY);
  });

  jar.addEventListener("pointercancel", () => {
    if (drag.active) endDrag();
  });
}

function clearHold() {
  clearTimeout(hold.timer);
  hold.timer = 0;
  hold.cat = null;
  hold.start = null;
}

function bindCatHold() {
  catsEl.addEventListener("pointerdown", (e) => {
    if (overlayOpen() || drag.active) return;
    const cat = e.target.closest("[data-cat]");
    if (!cat) return;
    hold.cat = cat;
    hold.start = { x: e.clientX, y: e.clientY };
    if (cat.dataset.cat === "add") return;
    hold.timer = setTimeout(() => {
      const c = findCat(state, cat.dataset.cat);
      hold.timer = 0;
      if (c) openCatSheet("edit", c);
    }, 480);
  });

  catsEl.addEventListener("pointermove", (e) => {
    if (!hold.start) return;
    if (Math.hypot(e.clientX - hold.start.x, e.clientY - hold.start.y) > 12) {
      clearHold();
    }
  });

  catsEl.addEventListener("pointerup", (e) => {
    const cat = hold.cat;
    const start = hold.start;
    clearHold();
    if (!cat || overlayOpen() || drag.active) return;
    if (cat.dataset.cat === "add" && start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 12) {
      openCatSheet("add");
    }
  });

  catsEl.addEventListener("pointercancel", clearHold);
  catsEl.addEventListener("lostpointercapture", clearHold);
}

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

function finishLedgerSwipe(e) {
  if (!swipe || (e && e.pointerId !== swipe.pid)) return;
  const item = swipe.item;
  const axis = swipe.axis;
  const moved = e
    ? Math.hypot(e.clientX - swipe.startX, e.clientY - swipe.startY)
    : 0;
  const x = ledgerRowTx(item);
  if (!axis && moved < 8 && item.classList.contains("is-open")) {
    setLedgerRowTx(item, 0, true);
  } else if (axis === "h") {
    setLedgerRowTx(item, x <= -LEDGER_DEL_W * 0.4 ? -LEDGER_DEL_W : 0, true);
  }
  swipe = null;
}

function bindLedgerSwipe() {
  ledgerBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (drag.active) return;
    openLedger();
  });

  ledgerList.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".ledger-del")) return;
    const item = e.target.closest(".ledger-item");
    if (!item) return;
    closeLedgerSwipes(item);
    swipe = {
      item,
      startX: e.clientX,
      startY: e.clientY,
      base: ledgerRowTx(item),
      axis: null,
      pid: e.pointerId
    };
  });

  ledgerList.addEventListener("pointermove", (e) => {
    if (!swipe || e.pointerId !== swipe.pid) return;
    const dx = e.clientX - swipe.startX;
    const dy = e.clientY - swipe.startY;
    if (!swipe.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      swipe.axis = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
      if (swipe.axis === "h") {
        try { ledgerList.setPointerCapture(e.pointerId); } catch {}
      }
    }
    if (swipe.axis !== "h") return;
    e.preventDefault();
    setLedgerRowTx(swipe.item, swipe.base + dx, false);
  });

  ledgerList.addEventListener("pointerup", finishLedgerSwipe);
  ledgerList.addEventListener("pointercancel", finishLedgerSwipe);
}

export function bindGestures() {
  bindJarDrag();
  bindCatHold();
  bindLedgerSwipe();
  document.addEventListener("touchmove", (e) => {
    if (drag.active || hold.timer || (swipe && swipe.axis === "h")) e.preventDefault();
  }, { passive: false });
}
