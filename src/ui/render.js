import { state, currentKid as kid } from "../store.js";
import { fillRatio, jarMood } from "../domain/kids.js";
import { catsEl, jar, fill, jarNum, ledgerList } from "./dom.js";
import { cancelEffects } from "./effects.js";
import { layoutFan } from "./layout.js";
import { kidLook } from "./looks.js";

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

export function fitBudgetInput(el) {
  const n = Math.max(1, String(el.value || "0").length);
  el.style.width = (n + 0.4) + "ch";
}

export function renderLedger() {
  const logs = Array.isArray(state.logs) ? state.logs : [];
  if (!logs.length) {
    ledgerList.innerHTML = '<p class="ledger-empty">还没有记账</p>';
    return;
  }
  ledgerList.innerHTML = logs.map((log) => {
    const owner = Object.hasOwn(state.kids, log.kid) ? state.kids[log.kid] : null;
    const kidName = owner ? owner.name : "";
    const icon = log.icon || "📦";
    const catName = escapeHtml(log.name || "分类");
    const note = log.note
      ? '<div class="sub">' + escapeHtml(log.note) + "</div>"
      : "";
    const who = kidName
      ? '<span class="kid-name">' + escapeHtml(kidName) + "</span>" +
        '<span class="cat-name">' + catName + "</span>"
      : '<span class="cat-name">' + catName + "</span>";
    const row = owner
      ? '<div class="ledger-row is-' + escapeHtml(log.kid) + '" style="--kid: ' + kidLook(log.kid).color + '">'
      : '<div class="ledger-row">';
    return '<div class="ledger-item" data-log="' + escapeHtml(log.id) + '">' +
      row +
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

export function render(opts) {
  const keepJar = opts && opts.keepJar;
  if (!keepJar) cancelEffects();
  document.documentElement.style.setProperty("--accent", kidLook(state.current).color);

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
    const ratio = fillRatio(kid().balance, kid().budget);
    const mood = jarMood(ratio);
    fill.style.transition = "";
    fill.style.height = (ratio * 100) + "%";
    fill.style.opacity = ratio === 0 ? "0" : "1";
    jarNum.textContent = "¥" + kid().balance;
    jar.classList.toggle("is-sad", mood.sad);
    jar.classList.toggle("is-empty", mood.empty);
  }
  renderLedger();
}

export function renderCats() {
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
