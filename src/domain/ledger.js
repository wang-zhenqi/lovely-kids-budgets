import { parseDigits } from "./digits.js";

export const parseAmount = parseDigits;

export function checkSpend(balance, raw) {
  if (balance <= 0) return { error: "empty" };
  const n = parseAmount(raw);
  if (!n || n <= 0) return { error: "invalid" };
  if (n > balance) return { error: "over" };
  return { ok: true, amount: n };
}

export function recordSpend(state, { kidId, catId, cat, amount, note, now }) {
  state.kids[kidId].balance -= amount;
  if (!Array.isArray(state.logs)) state.logs = [];
  const log = {
    id: "l" + now,
    kid: kidId,
    catId: catId,
    name: cat ? cat.name : "",
    icon: cat ? cat.icon : "📦",
    amount: amount,
    note: note.trim(),
    at: now
  };
  state.logs.unshift(log);
  return log;
}

export function removeLog(state, id) {
  if (!id || !Array.isArray(state.logs)) return false;
  const i = state.logs.findIndex((l) => l.id === id);
  if (i < 0) return false;
  const log = state.logs[i];
  const amt = Math.round(Number(log.amount) || 0);
  const owner = log.kid ? state.kids[log.kid] : null;
  if (owner && amt > 0) owner.balance += amt;
  state.logs.splice(i, 1);
  return true;
}
