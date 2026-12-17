import { BUDGET } from "./kids.js";
import { defaultCats } from "./categories.js";

export function initialState() {
  return {
    current: "qianqian",
    kids: {
      qianqian: { name: "芊芊", budget: BUDGET, balance: BUDGET },
      wanwan: { name: "万万", budget: BUDGET, balance: BUDGET }
    },
    cats: defaultCats(),
    logs: []
  };
}

export function normalize(data) {
  if (!data) return null;
  if (!Array.isArray(data.cats) || !data.cats.length) {
    data.cats = defaultCats();
  }
  if (!Array.isArray(data.logs)) data.logs = [];
  return data;
}
