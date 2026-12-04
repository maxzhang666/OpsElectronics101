import fontsLatinExt from "./styles/fonts/latin-ext.css?url";
import fontsLatin from "./styles/fonts/latin.css?url";
import fontsVietnamese from "./styles/fonts/vietnamese.css?url";

var latinFontUrl = fontsLatin;
var latinExtFontUrl = fontsLatinExt;
var extraFontUrls = {
  pl: latinExtFontUrl,
  tr: latinExtFontUrl,
  vi: fontsVietnamese,
};
var ub = 15000;
var db = new Map();
function fb(e) {
  if (db.has(e)) {
    return db.get(e);
  }
  let t = new URL(e, location.href).href;
  let n = [...document.querySelectorAll(`link[data-fonts]`)].find((e) => e.href === t);
  if (!n) {
    n = document.createElement(`link`);
    n.rel = `stylesheet`;
    n.dataset.fonts = ``;
    n.href = t;
    document.head.append(n);
  }
  if (n.rel === `preload` && !n.relList?.supports?.(`preload`)) {
    n.rel = `stylesheet`;
  }
  let r = new Promise((e) => {
    let t = () => n.sheet && e();
    n.addEventListener(`load`, () => setTimeout(t));
    n.addEventListener(`error`, e);
    setTimeout(e, ub);
    t();
  });
  db.set(e, r);
  return r;
}
export async function loadFonts(e) {
  let fonts = await Promise.all([latinFontUrl, extraFontUrls[e]].filter(Boolean).map(fb));
  document.documentElement.classList.add(`has-fonts`);
  return fonts;
}
