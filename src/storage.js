export const STORE = "lovely-kids-budget-v1";

export function load(storage) {
  try {
    const raw = storage.getItem(STORE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function save(storage, state) {
  try { storage.setItem(STORE, JSON.stringify(state)); } catch {}
}
