export function coinCount(amount) {
  if (amount <= 0) return 0;
  return Math.max(3, Math.min(8, Math.ceil(amount / 10)));
}

export function quad(t, a, b, c) {
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}

export function arcControl(sx, sy, ex, ey, mode, viewWidth) {
  const mx = (sx + ex) / 2;
  const my = (sy + ey) / 2;
  if (mode === "in") {
    const side = sx < viewWidth / 2 ? -1 : 1;
    return { x: mx + side * 86, y: my - 16 };
  }
  const lift = Math.max(64, Math.min(150, Math.hypot(ex - sx, ey - sy) * 0.42));
  return { x: mx, y: Math.min(sy, ey) - lift };
}
