import { parseDigits } from "./digits.js";

export const BUDGET = 50;

export function rebudget(kid, raw) {
  const n = parseDigits(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  const spent = Math.max(0, kid.budget - kid.balance);
  return { budget: n, balance: Math.max(0, n - spent) };
}

export function fillRatio(balance, budget) {
  return budget > 0 ? Math.max(0, Math.min(1, balance / budget)) : 0;
}

export function jarMood(ratio) {
  return { sad: ratio > 0 && ratio < 0.18, empty: ratio === 0 };
}
