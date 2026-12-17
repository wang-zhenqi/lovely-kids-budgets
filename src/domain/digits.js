export function parseDigits(raw) {
  return parseInt(String(raw).replace(/\D/g, ""), 10);
}
