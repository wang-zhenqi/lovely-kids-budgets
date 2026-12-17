import { render, renderCats } from "./ui/render.js";
import { watchViewport } from "./ui/layout.js";
import { bindSheets } from "./ui/sheets.js";
import { bindGestures } from "./ui/gestures.js";
import { mountKids } from "./ui/kids.js";

bindGestures();
mountKids();
bindSheets();
window.addEventListener("contextmenu", (e) => e.preventDefault());

render();
renderCats();
watchViewport();
