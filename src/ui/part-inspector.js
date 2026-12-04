import { translate } from "../i18n.js";
import { escapeHtml } from "./html.js";
import { renderIcon } from "./icons.js";
import { createParameterControl } from "./parameter-controls.js";

export function Qy(e) {
  return String(e).replace(
    /[&<>"]/g,
    (e) =>
      ({
        "&": `&amp;`,
        "<": `&lt;`,
        ">": `&gt;`,
        '"': `&quot;`,
      })[e],
  );
}
export var $y = (e) =>
  window.requestIdleCallback
    ? requestIdleCallback(e, {
        timeout: 1500,
      })
    : setTimeout(e, 200);
export var eb = (e) => {
  if (e != null) {
    if (window.cancelIdleCallback) {
      cancelIdleCallback(e);
    } else {
      clearTimeout(e);
    }
  }
};
var tb = `http://www.w3.org/2000/svg`;
var nb = 16;
var rb = {
  knob: `or drag around the knob`,
  press: `Hold it down in the scene`,
  switch: `Click it to switch on or off`,
  toggle: `Click it in the scene to flip it`,
};
export var PartInspector = class {
  constructor(e, { svg: t, onParam: n, onFocus: r, onClose: i, onRun: a }) {
    this.root = e;
    this.onParam = n;
    this.onRun = a;
    this.onFocus = r;
    this.onClose = i;
    this.side = 1;
    this.top = 112;
    this.dock = `corner`;
    this.controls = new Map();
    this.leader = document.createElementNS(tb, `g`);
    this.leader.setAttribute(`class`, `insp-leader`);
    this.path = document.createElementNS(tb, `path`);
    this.leader.append(this.path);
    t.append(this.leader);
    e.addEventListener(`keydown`, (e) => {
      if (e.key === `Escape`) {
        e.stopPropagation();
        this.onClose?.();
      }
    });
  }
  get isOpen() {
    return this.root.classList.contains(`is-on`);
  }
  open(e, t, n) {
    let r = this.isOpen && this.sel && (this.sel.id ?? this.sel.info) === (e.id ?? e.info);
    this.sel = e;
    this.params = t;
    let i = this.root;
    let a = i.contains(document.activeElement) ? document.activeElement : null;
    let o = a?.closest(`.insp-row`)?.dataset.key;
    let s = a ? [...(a.parentElement?.children ?? [])].indexOf(a) : -1;
    let c = e.info ?? {};
    let l = translate(rb[e.interact]);
    i.innerHTML = `
      <header class="insp-head">
        <h3>${escapeHtml(translate(c.name ?? `Part`))}</h3>
        <button class="insp-close" type="button" aria-label="${translate(`Close`)}">${renderIcon(`close`)}</button>
      </header>
      ${c.desc ? `<p class="insp-desc">${translate(c.desc)}</p>` : ``}
      <div class="insp-rows"></div>
      <footer class="insp-foot">
        <button class="insp-focus" type="button">${renderIcon(`focus`)}<span>${translate(`Zoom to it`)}</span></button>
        ${l ? `<span class="insp-hint">${l}</span>` : ``}
        ${e.live ? `<button class="insp-run" type="button">${renderIcon(`play`)}<span>${translate(`Run to see it`)}</span></button>` : ``}
      </footer>`;
    let u = i.querySelector(`.insp-rows`);
    this.controls.clear();
    for (let e of t) {
      u.append(this.row(e, n[e.key]));
    }
    u.hidden = !t.length;
    i.querySelector(`.insp-close`).addEventListener(`click`, () => this.onClose?.());
    i.querySelector(`.insp-focus`).addEventListener(`click`, () => this.onFocus?.());
    i.querySelector(`.insp-run`)?.addEventListener(`click`, () => this.onRun?.());
    this.size = null;
    this.placed = false;
    if (!r) {
      i.classList.remove(`is-on`);
      i.offsetWidth;
    }
    i.classList.add(`is-on`);
    this.leader.classList.add(`is-on`);
    if (o) {
      let e = i.querySelector(`.insp-row[data-key="${o}"]`);
      (e?.querySelector(`[role="radiogroup"]`)?.children[s] ?? e?.querySelector(`input, button`))?.focus({
        preventScroll: true,
      });
    }
  }
  setRunning(e) {
    this.root.classList.toggle(`is-running`, e);
    this.size = null;
  }
  close() {
    this.sel = null;
    this.root.classList.remove(`is-on`);
    this.leader.classList.remove(`is-on`);
  }
  row(e, t) {
    let { el: n, set: r } = createParameterControl(e, t, (e, t) => this.onParam?.(e, t), `insp`);
    this.controls.set(e.key, r);
    return n;
  }
  sync(e) {
    if (this.isOpen) {
      for (let [t, n] of this.controls) {
        n(e[t]);
      }
      this.size = null;
    }
  }
  get footprint() {
    if (this.isOpen && this.dock === `bottom`) {
      return this.root.offsetHeight + 20;
    } else {
      return 0;
    }
  }
  place(e, t, n) {
    if (!this.isOpen || !e) {
      return;
    }
    this.size ??= {
      w: this.root.offsetWidth,
      h: this.root.offsetHeight,
    };
    let { w: r, h: i } = this.size;
    let a = Math.min(nb, t / 30);
    if (this.dock === `bottom`) {
      let a = (t - r) / 2;
      let o = n - i - 10;
      this.root.style.transform = `translate(${Math.round(a)}px, ${Math.round(o)}px)`;
      let s = Math.min(a + r - 30, Math.max(a + 30, e[0]));
      let c = e[1] < o - 8;
      this.path.setAttribute(`d`, c ? `M${s} ${o} L${s} ${Math.max(e[1] + 4, o - 22)} L${e[0]} ${e[1]}` : ``);
      this.leader.classList.toggle(`is-away`, !c || e[0] < -40 || e[0] > t + 40 || e[1] < -40);
      return;
    }
    let o = Math.max(a, Math.min(this.top, n - i - 58));
    let s = (e) => (e < 0 ? a : t - r - a);
    let c = (t) => e[0] > s(t) - 24 && e[0] < s(t) + r + 24 && e[1] < o + i + 24;
    if (this.placed) {
      if (c(this.side) && !c(-this.side)) {
        this.side = -this.side;
      }
    } else {
      this.side = e[0] > t / 2 ? -1 : 1;
    }
    this.placed = true;
    let l = s(this.side);
    this.root.style.transform = `translate(${Math.round(l)}px, ${Math.round(o)}px)`;
    let u = Math.min(l + r - 30, Math.max(l + 30, e[0]));
    let d = o + i;
    let f = Math.min(e[1] - 4, d + 26);
    let p =
      e[1] > d + 8
        ? `M${u} ${d} L${u} ${f} L${e[0]} ${e[1]}`
        : `M${this.side < 0 ? l + r : l} ${o + i / 2} L${e[0]} ${e[1]}`;
    this.path.setAttribute(`d`, p);
    let m = e[0] < -40 || e[1] < -40 || e[0] > t + 40 || e[1] > n + 40;
    this.leader.classList.toggle(`is-away`, m);
  }
};
