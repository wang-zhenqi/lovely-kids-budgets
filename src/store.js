import { initialState, normalize } from "./domain/state.js";
import { load, save } from "./storage.js";

export const state = normalize(load(localStorage)) || initialState();

export function currentKid() {
  return state.kids[state.current];
}

export function persist() {
  save(localStorage, state);
}

export function commit(change) {
  const result = change(state);
  persist();
  return result;
}
