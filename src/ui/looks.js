const LOOKS = {
  qianqian: { avatar: "🐯", color: "var(--qian)" },
  wanwan: { avatar: "🐰", color: "var(--wan)" }
};

const FALLBACK = { avatar: "🙂", color: "var(--qian)" };

export function kidLook(id) {
  return LOOKS[id] || FALLBACK;
}
