import { state, currentKid as kid, commit, persist } from "../store.js";
import { fillRatio } from "../domain/kids.js";
import { checkSpend, recordSpend, removeLog } from "../domain/ledger.js";
import { ICONS, cleanCatName, addCat, editCat, removeCat, findCat } from "../domain/categories.js";
import {
  overlay, sheet, sheetCat, sheetForm, emptyMsg, amountEl, noteEl, confirmBtn, toastEl,
  catOverlay, catSheet, catSheetTitle, iconPick, catNameEl, catDelete, catSave,
  ledgerOverlay, ledgerSheet, ledgerList
} from "./dom.js";
import { render, renderCats, renderLedger } from "./render.js";
import { displayedAmount, displayedRatio, playStream } from "./effects.js";

let pendingCat = null;
let toastTimer = 0;
const catForm = { mode: "add", editingId: null, icon: ICONS[0], spendAfter: false };

export function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function shake(el) {
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

export function openSheet(catKey) {
  const cat = findCat(state, catKey);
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
  const check = checkSpend(kid().balance, amountEl.value);
  if (check.error === "empty") {
    closeSheet();
    return;
  }
  if (check.error) {
    shake(amountEl);
    if (check.error === "over") toast("只剩 ¥" + kid().balance);
    return;
  }
  const n = check.amount;
  const catId = pendingCat;
  const fromAmt = displayedAmount();
  const fromRatio = displayedRatio();
  commit((s) => recordSpend(s, {
    kidId: s.current,
    catId: catId,
    cat: findCat(s, catId),
    amount: n,
    note: noteEl.value,
    now: Date.now()
  }));
  closeSheet();
  const after = kid().balance;
  const toRatio = fillRatio(after, kid().budget);
  render({ keepJar: true });
  const played = playStream({
    mode: "out",
    catId: catId,
    amount: n,
    fromRatio: fromRatio,
    toRatio: toRatio,
    fromAmt: fromAmt,
    toAmt: after
  });
  if (!played) render();
  if (navigator.vibrate) navigator.vibrate(12);
}

function paintIcons() {
  iconPick.innerHTML = "";
  ICONS.forEach((icon) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = icon;
    if (icon === catForm.icon) b.classList.add("is-on");
    b.addEventListener("click", () => {
      catForm.icon = icon;
      paintIcons();
    });
    iconPick.appendChild(b);
  });
}

export function openCatSheet(mode, cat, opts) {
  catForm.mode = mode;
  catForm.editingId = cat ? cat.id : null;
  catForm.icon = cat ? cat.icon : ICONS[0];
  catSheetTitle.textContent = mode === "add" ? "新建分类" : "修改分类";
  catNameEl.value = cat ? cat.name : "";
  catDelete.hidden = mode !== "edit";
  catForm.spendAfter = !!(opts && opts.spendAfter);
  paintIcons();
  catOverlay.classList.add("show");
  setTimeout(() => catNameEl.focus(), 40);
}

function closeCatSheet() {
  catOverlay.classList.remove("show");
  catForm.editingId = null;
  catForm.spendAfter = false;
  catNameEl.blur();
}

function saveCatSheet() {
  const name = cleanCatName(catNameEl.value);
  if (!name) {
    shake(catNameEl);
    return;
  }
  const chainSpend = catForm.spendAfter && catForm.mode === "add";
  const fields = { name: name, icon: catForm.icon };
  const newId = commit((s) => {
    if (catForm.mode === "add") return addCat(s, Object.assign({ now: Date.now() }, fields));
    editCat(s, catForm.editingId, fields);
    return null;
  });
  closeCatSheet();
  renderCats();
  if (chainSpend && newId) openSheet(newId);
}

function deleteEditingCat() {
  if (!catForm.editingId) return;
  commit((s) => removeCat(s, catForm.editingId));
  closeCatSheet();
  renderCats();
}

export function openLedger() {
  renderLedger();
  ledgerOverlay.classList.add("show");
}

function closeLedger() {
  ledgerOverlay.classList.remove("show");
}

function deleteLog(id) {
  if (!removeLog(state, id)) return;
  persist();
  render();
}

export function bindSheets() {
  overlay.addEventListener("pointerdown", (e) => {
    if (!sheet.contains(e.target)) closeSheet();
  });
  confirmBtn.addEventListener("click", confirmSpend);
  amountEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") confirmSpend();
  });
  amountEl.addEventListener("input", () => {
    amountEl.value = amountEl.value.replace(/\D/g, "");
  });

  catOverlay.addEventListener("pointerdown", (e) => {
    if (!catSheet.contains(e.target)) closeCatSheet();
  });
  catSave.addEventListener("click", saveCatSheet);
  catDelete.addEventListener("click", deleteEditingCat);
  catNameEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") saveCatSheet();
  });

  ledgerOverlay.addEventListener("pointerdown", (e) => {
    if (!ledgerSheet.contains(e.target)) closeLedger();
  });
  ledgerList.addEventListener("click", (e) => {
    const btn = e.target.closest(".ledger-del");
    if (!btn) return;
    const item = btn.closest(".ledger-item");
    if (item) deleteLog(item.dataset.log);
  });
}
