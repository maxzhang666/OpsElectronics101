import { currentLanguage, translate } from "../i18n.js";
import { $y, Qy, eb } from "./part-inspector.js";

var loadBreadboardView = () => import("../breadboard/view.js");
var qy = `electronics:circuit-view`;
function Jy() {
  try {
    let e = localStorage.getItem(qy);
    if (e === `board` || e === `diagram`) {
      return e;
    } else {
      return null;
    }
  } catch {
    return null;
  }
}
function Yy(e) {
  try {
    localStorage.setItem(qy, e);
  } catch {}
}
var Xy = `electronics:board-xray`;
export var CircuitDialog = class {
  constructor(e, t = {}) {
    this.root = e;
    this.card = e.querySelector(`.cd-card`);
    this.hooks = t;
    this.body = e.querySelector(`.cd-body`);
    this.lesson = e.querySelector(`.cd-lesson`);
    this.note = e.querySelector(`.cd-note`);
    this.tip = e.querySelector(`.cd-tip`);
    this.tabs = [...e.querySelectorAll(`.cd-switch button`)];
    this.mode = Jy() ?? `diagram`;
    this.bv = null;
    this.board = null;
    this.isOpen = false;
    this.frame = 0;
    this.ready = null;
    this.warmed = null;
    this.picked = null;
    try {
      this.xray = localStorage.getItem(Xy) === `1`;
    } catch {
      this.xray = false;
    }
    e.querySelector(`.cd-close`).addEventListener(`click`, () => this.close());
    this.tabs.forEach((e, t) => {
      e.addEventListener(`click`, () =>
        this.setMode(e.dataset.mode, {
          remember: true,
        }),
      );
      e.addEventListener(`keydown`, (e) => {
        if (e.key !== `ArrowRight` && e.key !== `ArrowLeft`) {
          return;
        }
        let n = this.tabs[(t + 1) % this.tabs.length];
        if (!n.disabled) {
          e.preventDefault();
          n.focus();
          this.setMode(n.dataset.mode, {
            remember: true,
          });
        }
      });
    });
    e.addEventListener(`pointerdown`, (t) => {
      if (t.target === e) {
        this.close();
      }
    });
    e.addEventListener(`keydown`, (e) => {
      if (e.key === `Escape`) {
        e.stopPropagation();
        this.close();
      }
    });
    this.body.addEventListener(`pointermove`, (e) => {
      if (e.pointerType === `mouse` && !this.body.classList.contains(`is-dragging`)) {
        this.point(e.target.closest?.(`.bv-part[data-name]`) ?? null, e);
      }
    });
    this.body.addEventListener(`pointerleave`, () => this.point(null));
    let n = null;
    this.body.addEventListener(
      `pointerdown`,
      (e) =>
        (n = {
          x: e.clientX,
          y: e.clientY,
        }),
    );
    this.body.addEventListener(`click`, (e) => {
      if (this.root.dataset.mode !== `board` || !n || Math.hypot(e.clientX - n.x, e.clientY - n.y) > 5) {
        return;
      }
      let t = e.target.closest?.(`.bv-part[data-name]`);
      this.picked = t && t.dataset.id !== this.picked ? t.dataset.id : null;
      this.point(t && this.picked ? t : null, e);
    });
    this.setupZoom();
  }
  preload() {
    this.ready ??= loadBreadboardView().then((e) => {
      this.bv = e;
      this.board = new e.BoardView();
      return e;
    });
    return this.ready;
  }
  boardKey({ exp: e, values: t }) {
    return `${e.id}|${currentLanguage()}|${JSON.stringify(t)}`;
  }
  warm() {
    if (!this.isOpen && this.mode === `board` && this.bv) {
      eb(this.idle);
      this.idle = $y(() => {
        if (this.isOpen || !this.bv) {
          return;
        }
        let e = this.hooks.context();
        let t = this.boardKey(e);
        if (this.warmed?.key !== t && this.bv.hasBreadboard(e.exp.id, e.values)) {
          this.warmed = {
            key: t,
            svg: this.board.svg(e.exp.id, e.values, {
              level: (e) => this.hooks.level?.(e) ?? 0,
            }),
          };
        }
      });
    }
  }
  setupZoom() {
    this.zoom = {
      k: 1,
      cx: 0,
      cy: 0,
    };
    this.root.querySelector(`.cd-zoom`).addEventListener(`click`, (e) => {
      let t = e.target.closest(`button`);
      if (t) {
        if (t.dataset.zoom === `xray`) {
          this.setXray(!this.xray);
        } else if (t.dataset.zoom === `fit`) {
          this.fit();
        } else {
          this.zoomBy(t.dataset.zoom === `in` ? 1.5 : 1 / 1.5);
        }
      }
    });
    this.setXray(this.xray, false);
    this.body.addEventListener(
      `wheel`,
      (e) => {
        if (this.root.dataset.mode !== `board`) {
          return;
        }
        e.preventDefault();
        let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        this.zoomBy(Math.exp(-t * 0.0018), e);
      },
      {
        passive: false,
      },
    );
    this.body.addEventListener(`dblclick`, () => this.root.dataset.mode === `board` && this.fit());
    let e = null;
    this.body.addEventListener(`pointerdown`, (t) => {
      if (this.root.dataset.mode === `board` && !(this.zoom.k <= 1) && t.button === 0) {
        e = {
          id: t.pointerId,
          x: t.clientX,
          y: t.clientY,
          cx: this.zoom.cx,
          cy: this.zoom.cy,
          scale: this.unitsPerPixel(),
        };
        this.body.setPointerCapture(t.pointerId);
        this.body.classList.add(`is-dragging`);
      }
    });
    this.body.addEventListener(`pointermove`, (t) => {
      if (e && t.pointerId === e.id) {
        this.zoom.cx = e.cx - (t.clientX - e.x) * e.scale;
        this.zoom.cy = e.cy - (t.clientY - e.y) * e.scale;
        this.applyZoom();
      }
    });
    let t = (t) => {
      if (e && t.pointerId === e.id) {
        e = null;
        this.body.classList.remove(`is-dragging`);
      }
    };
    this.body.addEventListener(`pointerup`, t);
    this.body.addEventListener(`pointercancel`, t);
  }
  setXray(e, t = true) {
    this.xray = e;
    this.body.classList.toggle(`is-xray`, e);
    this.root.querySelector(`[data-zoom="xray"]`).setAttribute(`aria-pressed`, String(e));
    if (t) {
      try {
        localStorage.setItem(Xy, e ? `1` : `0`);
      } catch {}
    }
  }
  svgEl() {
    return this.body.querySelector(`svg.boardview`);
  }
  unitsPerPixel() {
    let e = this.svgEl()?.getScreenCTM();
    if (e) {
      return 1 / e.a;
    } else {
      return 1;
    }
  }
  zoomBy(e, t = null) {
    let n = this.svgEl();
    if (!n || !this.base) {
      return;
    }
    let r = this.zoom;
    let i = Math.min(6, Math.max(1, r.k * e));
    if (i !== r.k) {
      if (t) {
        let e = n.getScreenCTM();
        if (e) {
          let n = new DOMPoint(t.clientX, t.clientY).matrixTransform(e.inverse());
          r.cx = n.x - (n.x - r.cx) * (r.k / i);
          r.cy = n.y - (n.y - r.cy) * (r.k / i);
        }
      }
      r.k = i;
      this.applyZoom();
    }
  }
  fit() {
    if (this.base) {
      this.zoom = {
        k: 1,
        cx: this.base.x + this.base.w / 2,
        cy: this.base.y + this.base.h / 2,
      };
      this.applyZoom();
    }
  }
  applyZoom() {
    let e = this.svgEl();
    let t = this.base;
    if (!e || !t) {
      return;
    }
    let n = this.zoom;
    let r = t.w / n.k;
    let i = t.h / n.k;
    n.cx = Math.min(Math.max(n.cx, t.x + r / 2), t.x + t.w - r / 2);
    n.cy = Math.min(Math.max(n.cy, t.y + i / 2), t.y + t.h - i / 2);
    e.setAttribute(
      `viewBox`,
      `${(n.cx - r / 2).toFixed(2)} ${(n.cy - i / 2).toFixed(2)} ${r.toFixed(2)} ${i.toFixed(2)}`,
    );
    this.body.classList.toggle(`is-zoomed`, n.k > 1);
    let a = this.root.querySelector(`.cd-zoom`);
    a.querySelector(`[data-zoom="in"]`).disabled = n.k >= 6;
    a.querySelector(`[data-zoom="out"]`).disabled = n.k <= 1;
    a.querySelector(`[data-zoom="fit"]`).disabled = n.k <= 1;
  }
  open(e = null) {
    this.opener = e;
    if (!this.isOpen) {
      this.isOpen = true;
      clearTimeout(this.hideTimer);
      eb(this.idle);
      this.picked = null;
      this.render();
      this.root.hidden = false;
      document.documentElement.classList.add(`is-circuit-open`);
      this.root.offsetWidth;
      this.root.classList.add(`is-open`);
      this.root.querySelector(`.cd-close`).focus({
        preventScroll: true,
      });
    }
  }
  close() {
    if (this.isOpen) {
      this.isOpen = false;
      this.root.classList.remove(`is-open`);
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.picked = null;
      this.point(null);
      this.hideTimer = setTimeout(() => {
        this.root.hidden = true;
        document.documentElement.classList.remove(`is-circuit-open`);
        this.body.innerHTML = ``;
      }, 160);
      if (this.opener?.isConnected) {
        this.opener.focus({
          preventScroll: true,
        });
      }
    }
  }
  toggle(e) {
    if (this.isOpen) {
      this.close();
    } else {
      this.open(e);
    }
  }
  setMode(e, { remember: t = false } = {}) {
    if (!this.tabs.find((t) => t.dataset.mode === e)?.disabled) {
      this.mode = e;
      if (t) {
        Yy(e);
      }
      this.render();
    }
  }
  refresh() {
    if (!this.isOpen) {
      return this.warm();
    }
    if (!this.pending) {
      this.pending = true;
      requestAnimationFrame(() => {
        this.pending = false;
        if (this.isOpen) {
          this.render();
        }
      });
    }
  }
  relabel() {
    for (let e of this.tabs) {
      e.title = e.disabled ? translate(`This lesson isn’t built on a breadboard.`) : ``;
    }
    if (this.isOpen) {
      this.render();
    }
  }
  render() {
    let e = this.hooks.context();
    let { exp: t, values: n, solved: r, powered: i } = e;
    if (!this.bv && this.mode === `board`) {
      this.preload().then(() => this.isOpen && this.render());
      this.body.innerHTML = ``;
      return;
    }
    let a = !!this.bv?.hasBreadboard(t.id, n);
    let o = this.mode === `board` && a ? `board` : `diagram`;
    for (let e of this.tabs) {
      let t = e.dataset.mode === o;
      e.disabled = e.dataset.mode === `board` && !!this.bv && !a;
      e.title = e.disabled ? translate(`This lesson isn’t built on a breadboard.`) : ``;
      e.classList.toggle(`is-active`, t);
      e.setAttribute(`aria-selected`, String(t));
      e.tabIndex = t ? 0 : -1;
    }
    this.lesson.textContent = t.title;
    this.root.dataset.mode = o;
    this.shown = null;
    this.tip.hidden = true;
    if (o === `board`) {
      let r = this.boardKey(e);
      let i =
        this.warmed?.key === r
          ? this.warmed.svg
          : this.board.svg(t.id, n, {
              level: (e) => this.hooks.level?.(e) ?? 0,
            });
      this.warmed = {
        key: r,
        svg: i,
      };
      this.body.innerHTML = i;
      this.note.textContent = translate(`Seen from above, as it is built on the breadboard.`);
      let [a, o, s, c] = this.svgEl().getAttribute(`viewBox`).split(` `).map(Number);
      this.base = {
        x: a,
        y: o,
        w: s,
        h: c,
      };
      if (this.zoomedFor !== t.id || !this.zoom.k) {
        this.zoomedFor = t.id;
        this.zoom = {
          k: 1,
          cx: a + s / 2,
          cy: o + c / 2,
        };
      }
      this.applyZoom();
      this.glow();
      let l = this.picked && this.body.querySelector(`.bv-part[data-id="${this.picked}"]`);
      if (l) {
        this.point(l);
      } else {
        this.picked = null;
      }
    } else {
      this.showDiagram(t, n, r, i);
      this.body.classList.remove(`is-zoomed`);
      this.note.textContent = ``;
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
  glow() {
    if (this.frame) {
      return;
    }
    let e = () => {
      this.frame = 0;
      if (this.isOpen && this.root.dataset.mode === `board`) {
        for (let e of this.body.querySelectorAll(`.bv-glow`)) {
          let t = Math.max(0, Math.min(1, this.hooks.level?.(e.dataset.for) ?? 0));
          e.setAttribute(`opacity`, t.toFixed(2));
        }
        this.frame = requestAnimationFrame(e);
      }
    };
    this.frame = requestAnimationFrame(e);
  }
  showDiagram(e, t, n, r) {
    let i = this.hooks.diagram?.();
    if (i?.isConnected) {
      let e = i.cloneNode(true);
      for (let t of e.querySelectorAll(`.part`)) {
        t.classList.remove(`is-adjustable`, `is-selected`, `is-held`);
        for (let e of [`tabindex`, `role`, `aria-label`]) {
          t.removeAttribute(e);
        }
      }
      this.body.replaceChildren(e);
    } else {
      this.body.innerHTML = e.schematic(t, n, r);
    }
  }
  point(e, t = null) {
    if (!e && this.picked) {
      e = this.body.querySelector(`.bv-part[data-id="${this.picked}"]`);
    }
    if (e === this.shown && !t) {
      return;
    }
    let n = this.svgEl();
    for (let e of this.body.querySelectorAll(`.bv-part.is-hover, .bv-pin.is-lit`)) {
      e.classList.remove(`is-hover`, `is-lit`);
    }
    let r = n?.querySelector(`.bv-strips`);
    let i = n?.querySelector(`.bv-pin-names`);
    if (e !== this.shown) {
      r?.replaceChildren();
      i?.replaceChildren();
    }
    this.shown = e;
    if (!e || !n || !this.bv) {
      this.tip.hidden = true;
      return;
    }
    e.classList.add(`is-hover`);
    for (let t of n.querySelectorAll(`.bv-pin[data-for="${e.dataset.id}"]`)) {
      t.classList.add(`is-lit`);
    }
    let a = (e.dataset.pins ?? ``)
      .split(`;`)
      .filter(Boolean)
      .map((e) => {
        let [t, n, r] = e.split(`,`);
        return {
          col: Number(t),
          row: n,
          name: r,
        };
      });
    let o = `http://www.w3.org/2000/svg`;
    if (!r.childElementCount && !i.childElementCount) {
      let e = new Set();
      for (let t of a) {
        let n = this.bv.stripOf(t.col, t.row);
        let a = `${n.x},${n.z}`;
        if (!e.has(a)) {
          e.add(a);
          let t = document.createElementNS(o, `rect`);
          for (let [e, r] of Object.entries({
            x: n.x,
            y: n.z,
            width: n.w,
            height: n.h,
            rx: 1,
          })) {
            t.setAttribute(e, r.toFixed(2));
          }
          r.append(t);
        }
        if (!t.name) {
          continue;
        }
        let s = this.bv.holePoint(t.col, t.row);
        let c = document.createElementNS(o, `text`);
        c.setAttribute(`x`, s.x.toFixed(2));
        c.setAttribute(`y`, (s.z - 1.35).toFixed(2));
        c.textContent = t.name;
        i.append(c);
      }
    }
    let s = (e) => {
      let t = this.bv.holeName(e.col, e.row);
      if (t === `+` || t === `−`) {
        return translate(`${t} rail`);
      } else {
        return t;
      }
    };
    let c = a.map((e) => `<span>${e.name ? `<b>${Qy(e.name)}</b> ` : ``}${Qy(s(e))}</span>`).join(``);
    this.tip.innerHTML = `<b class="cd-tip-name">${Qy(e.dataset.name)}</b>${c ? `<span class="cd-tip-pins">${c}</span>` : ``}`;
    this.tip.hidden = false;
    let l = this.card.getBoundingClientRect();
    let u = l.width / this.card.offsetWidth || 1;
    let d = e.getBoundingClientRect();
    let f = ((t && t.pointerType === `mouse` ? t.clientX : d.left + d.width / 2) - l.left) / u;
    let p = (d.top - l.top) / u - 4;
    let m = this.tip.offsetWidth;
    this.tip.style.left = `${Math.min(Math.max(8, f - m / 2), this.card.offsetWidth - m - 8)}px`;
    this.tip.style.top = `${Math.max(8, p - this.tip.offsetHeight - 14)}px`;
  }
};
