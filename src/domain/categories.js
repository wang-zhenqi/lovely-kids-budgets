export const ICONS = ["🍿","🧸","📚","🎮","🥤","🍦","🍪","🎁","👕","🎈","🎨","⚽","🎵","🍕","🍎","🧃","🧩","🚌"];

export const DEFAULT_CATS = [
  { id: "snack", name: "零食", icon: "🍿" },
  { id: "toy", name: "玩具", icon: "🧸" },
  { id: "book", name: "书本", icon: "📚" },
  { id: "game", name: "游戏", icon: "🎮" },
  { id: "drink", name: "冷饮", icon: "🥤" }
];

export const NAME_MAX = 6;

export function defaultCats() {
  return DEFAULT_CATS.map((c) => Object.assign({}, c));
}

export function cleanCatName(raw) {
  return String(raw).trim().slice(0, NAME_MAX);
}

export function findCat(state, id) {
  return state.cats.find((c) => c.id === id);
}

export function addCat(state, { name, icon, now }) {
  const id = "c" + now;
  state.cats.push({ id: id, name: cleanCatName(name), icon: icon });
  return id;
}

export function editCat(state, id, { name, icon }) {
  const c = findCat(state, id);
  if (!c) return;
  c.name = cleanCatName(name);
  c.icon = icon;
}

export function removeCat(state, id) {
  state.cats = state.cats.filter((c) => c.id !== id);
}
