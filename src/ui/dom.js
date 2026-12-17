const byId = (id) => document.getElementById(id);

export const app = byId("app");
export const kidsEl = byId("kids");
export const stage = byId("stage");
export const catsEl = byId("cats");
export const jar = byId("jar");
export const fill = byId("fill");
export const jarNum = byId("jarNum");
export const ghost = byId("ghost");
export const overlay = byId("overlay");
export const sheet = byId("sheet");
export const sheetCat = byId("sheetCat");
export const sheetForm = byId("sheetForm");
export const emptyMsg = byId("emptyMsg");
export const amountEl = byId("amount");
export const noteEl = byId("note");
export const confirmBtn = byId("confirm");
export const toastEl = byId("toast");
export const catOverlay = byId("catOverlay");
export const catSheet = byId("catSheet");
export const catSheetTitle = byId("catSheetTitle");
export const iconPick = byId("iconPick");
export const catNameEl = byId("catName");
export const catDelete = byId("catDelete");
export const catSave = byId("catSave");
export const ledgerBtn = byId("ledgerBtn");
export const ledgerOverlay = byId("ledgerOverlay");
export const ledgerSheet = byId("ledgerSheet");
export const ledgerList = byId("ledgerList");

export function overlayOpen() {
  return overlay.classList.contains("show") || catOverlay.classList.contains("show") || ledgerOverlay.classList.contains("show");
}
