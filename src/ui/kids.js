import { state, commit } from "../store.js";
import { rebudget, fillRatio } from "../domain/kids.js";
import { kidsEl, overlayOpen } from "./dom.js";
import { kidLook } from "./looks.js";
import { render, fitBudgetInput } from "./render.js";
import { displayedAmount, displayedRatio, playStream } from "./effects.js";

function selectKid(id) {
  commit((s) => { s.current = id; });
  render();
}

function applyBudget(kidId, raw) {
  const k = state.kids[kidId];
  const next = rebudget(k, raw);
  if (!next) return k.budget;
  commit(() => Object.assign(k, next));
  return next.budget;
}

function bindKidCard(card) {
  const input = card.querySelector("[data-budget]");

  card.addEventListener("click", (e) => {
    if (overlayOpen()) return;
    if (e.target.closest(".budget")) return;
    selectKid(card.dataset.kid);
  });

  card.addEventListener("keydown", (e) => {
    if (e.target === input) return;
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    selectKid(card.dataset.kid);
  });

  input.addEventListener("pointerdown", (e) => e.stopPropagation());

  input.addEventListener("focus", () => {
    if (state.current !== card.dataset.kid) selectKid(card.dataset.kid);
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
      render({ keepJar: true });
      const played = playStream({
        mode: "in",
        kidId: id,
        amount: after - before,
        fromRatio: fromRatio,
        toRatio: fillRatio(after, n),
        fromAmt: fromAmt,
        toAmt: after
      });
      if (played) return;
    }
    render();
  });
}

function kidCard(id, k) {
  const look = kidLook(id);
  const card = document.createElement("div");
  card.className = "kid";
  card.dataset.kid = id;
  card.setAttribute("role", "button");
  card.tabIndex = 0;
  card.setAttribute("aria-pressed", "false");
  card.style.setProperty("--kid", look.color);
  card.innerHTML =
    '<span class="avatar"></span><span class="name"></span>' +
    '<label class="budget"><span class="yen">¥</span>' +
    '<input data-budget inputmode="numeric" maxlength="5" /></label>';
  card.querySelector(".avatar").textContent = look.avatar;
  card.querySelector(".name").textContent = k.name;
  card.querySelector("[data-budget]").setAttribute("aria-label", k.name + "的预算");
  return card;
}

export function mountKids() {
  kidsEl.innerHTML = "";
  Object.entries(state.kids).forEach(([id, k]) => {
    const card = kidCard(id, k);
    kidsEl.appendChild(card);
    bindKidCard(card);
  });
}
