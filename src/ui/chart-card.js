import { translate, translateHtml } from "../i18n.js";
import { escapeHtml } from "./html.js";

var nc = {
  w: 330,
  h: 168,
};
var rc = nc.h / nc.w;
var ic = 240;
var ac = {
  l: 40,
  r: 12,
  t: 12,
  b: 26,
};
var oc = (e, t) => ({
  W: e,
  H: t,
  PW: e - ac.l - ac.r,
  PH: t - ac.t - ac.b,
});
var sc = (e) => Math.round(e * 10) / 10;
var cc = `electronics:chart-folded`;
var lc = `electronics:chart-size`;
function uc(e, t, n = 4) {
  let r = (t - e || 1) / n;
  let i = 10 ** Math.floor(Math.log10(r));
  let a = [1, 2, 2.5, 5, 10].map((e) => e * i).find((e) => e >= r) ?? i * 10;
  let o = [];
  for (let n = Math.ceil(e / a - 1e-9) * a; n <= t + 1e-9; n += a) {
    o.push(Math.round(n / a) * a);
  }
  return o;
}
var dc = (e) => {
  let t = Math.abs(e);
  if (t >= 100 || Number.isInteger(e)) {
    return String(Math.round(e));
  } else if (t >= 10) {
    return e.toFixed(0);
  } else {
    return e.toFixed(1).replace(/\.0$/, ``);
  }
};
function fc({ PW: e, PH: t }, n, r) {
  return `${r
    .map(
      ({ y: t, text: n }) =>
        `<path class="cc-grid" d="M${ac.l} ${sc(t)} H${ac.l + e}"/><text class="cc-tick" x="${ac.l - 6}" y="${sc(t + 4)}" text-anchor="end">${n}</text>`,
    )
    .join(``)}${n
    .map(
      ({ x: e, text: n, anchor: r = `middle` }) =>
        `<path class="cc-tickmark" d="M${sc(e)} ${ac.t + t} v4"/><text class="cc-tick" x="${sc(e)}" y="${ac.t + t + 16}" text-anchor="${r}">${n}</text>`,
    )
    .join(``)}<path class="cc-axis" d="M${ac.l} ${ac.t} V${ac.t + t} H${ac.l + e}"/>`;
}
var pc = ({ PW: e, PH: t }, n, r) =>
  `${n ? `<text class="cc-axis-label" x="${ac.l + e}" y="${ac.t + t - 5}" text-anchor="end">${n}</text>` : ``}${r ? `<text class="cc-axis-label" x="${ac.l + 5}" y="${ac.t + 10}">${r}</text>` : ``}`;
var mc = (e, t) => Math.max(3, Math.round(e / t));
function hc(
  e,
  {
    points: t,
    now: n,
    seconds: r,
    max: i,
    min: a = 0,
    unit: o = `V`,
    marks: s = [],
    ghost: c = [],
    timeUnit: l = null,
  },
) {
  let { PW: u, PH: d } = e;
  let f = (e) => ac.l + u - ((n - e) / r) * u;
  let p = (e) => ac.t + d - ((Math.min(i, Math.max(a, e)) - a) / (i - a)) * d;
  let m = (e) =>
    e
      .filter(([e]) => e >= n - r * 1.02)
      .map(([e, t], n) => `${n ? `L` : `M`}${sc(Math.max(ac.l, f(e)))} ${sc(p(t))}`)
      .join(` `);
  let h = t.filter(([e]) => e >= n - r - 0.2);
  let ee = h.map(([e, t], n) => `${n ? `L` : `M`}${sc(Math.max(ac.l, f(e)))} ${sc(p(t))}`).join(` `);
  let te = h[h.length - 1];
  let ne = r < 1;
  let g = uc(0, r, mc(u, 56))[1] ?? r / 4;
  let re = [];
  let ie = translate(`now`).replace(/[\u2066-\u2069]/g, ``).length > 5;
  for (let e = 0; e <= r + 1e-9; e += g) {
    let t =
      e === 0
        ? `now`
        : ie && re.length === 1
          ? ``
          : l
            ? `−${dc(e)} ${l}`
            : `−${ne ? Math.round(e * 1000) : dc(e)}${ne ? ` ms` : ` s`}`;
    re.push({
      x: f(n - e),
      anchor: e === 0 ? `end` : `middle`,
      text: t,
    });
  }
  let ae = uc(a, i, mc(d, 32)).map((e) => ({
    y: p(e),
    text: dc(e),
  }));
  let oe = s.map((e) => `<path class="cc-mark" d="M${ac.l} ${sc(p(e.y))} H${ac.l + u}"/>`).join(``);
  let se = s
    .map((e) => `<text class="cc-mark-label" x="${ac.l + 4}" y="${sc(p(e.y) - 4)}">${e.label}</text>`)
    .join(``);
  let ce = c.length ? `<path class="cc-ghost" d="${m(c)}"/>` : ``;
  return `${fc(e, re, ae)}${ce}${oe}<path class="cc-trace" d="${ee}"/>${pc(e, ``, o)}${se}${te ? `<circle class="cc-dot" cx="${sc(f(te[0]))}" cy="${sc(p(te[1]))}" r="4"/>` : ``}`;
}
function gc(e, { x: t, y: n, curve: r, point: i, notes: a = [], marks: o = [], ghost: s = [] }) {
  let { PW: c, PH: l } = e;
  let u = n.min ?? 0;
  let d = (e) => ac.l + (Math.min(t.max, Math.max(0, e)) / t.max) * c;
  let f = (e) => ac.t + l - ((Math.min(n.max, Math.max(u, e)) - u) / (n.max - u)) * l;
  let p = uc(0, t.max, mc(c, 56)).map((e) => ({
    x: d(e),
    text: dc(e),
  }));
  let m = uc(u, n.max, mc(l, 32)).map((e) => ({
    y: f(e),
    text: dc(e),
  }));
  let h = r.map(([e, t], n) => `${n ? `L` : `M`}${sc(d(e))} ${sc(f(t))}`).join(` `);
  let ee = s.length
    ? `<path class="cc-ghost" d="${s.map(([e, t], n) => `${n ? `L` : `M`}${sc(d(e))} ${sc(f(t))}`).join(` `)}"/>`
    : ``;
  let [te, ne] = i;
  let g = `<path class="cc-guide" d="M${sc(d(te))} ${ac.t + l} V${sc(f(ne))} H${ac.l}"/>`;
  let re = a
    .map(
      (e) =>
        `<text class="cc-note" x="${sc(d(e.x))}" y="${sc(f(e.y))}" text-anchor="${e.anchor ?? `start`}">${e.text}</text>`,
    )
    .join(``);
  let ie = o.map((e) => `<path class="cc-mark" d="M${ac.l} ${sc(f(e.y))} H${ac.l + c}"/>`).join(``);
  let ae = o
    .map(
      (e) =>
        `<text class="cc-mark-label" x="${ac.l + c - 4}" y="${sc(f(e.y) - 4)}" text-anchor="end">${e.label}</text>`,
    )
    .join(``);
  return `${fc(e, p, m)}${ee}${ie}<path class="cc-trace" d="${h}"/>${g}${pc(e, `${t.label} (${t.unit})`, `${n.label} (${n.unit})`)}${ae}${re}<circle class="cc-dot" cx="${sc(d(te))}" cy="${sc(f(ne))}" r="4.5"/>`;
}
function _c(e, { head: t, rows: n, now: r = -1, out: i = 1 }) {
  let { W: a, H: o } = e;
  let s = n.length + 1;
  let c = Math.min(34, (o - 4) / s);
  let l = (o - c * s) / 2;
  let u = t.length;
  let d = (a - 8) / u;
  let f = (e) => 4 + d * (e + 0.5);
  let p = (e) => String(e).replace(/&/g, `&amp;`).replace(/</g, `&lt;`);
  let m = `<rect class="cc-th" x="4" y="${sc(l)}" width="${sc(a - 8)}" height="${sc(c)}" rx="5"/>`;
  t.forEach((e, t) => {
    m += `<text class="cc-tt cc-tt-head${t >= u - i ? ` is-out` : ``}" x="${sc(f(t))}" y="${sc(l + c / 2 + 5)}" text-anchor="middle">${p(e)}</text>`;
  });
  n.forEach((e, t) => {
    let n = l + c * (t + 1);
    if (t === r) {
      m += `<rect class="cc-now" x="4" y="${sc(n + 1)}" width="${sc(a - 8)}" height="${sc(c - 2)}" rx="5"/>`;
    } else if (t) {
      m += `<path class="cc-rule" d="M8 ${sc(n)} H${sc(a - 8)}"/>`;
    }
    e.forEach((e, a) => {
      m += `<text class="cc-tt${a >= u - i ? ` is-out` : ``}${t === r ? ` is-now` : ``}" x="${sc(f(a))}" y="${sc(n + c / 2 + 5)}" text-anchor="middle">${p(e)}</text>`;
    });
  });
  let h = 4 + d * (u - i);
  m += `<path class="cc-split" d="M${sc(h)} ${sc(l + 4)} V${sc(l + c * s - 4)}"/>`;
  return m;
}
function vc(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
function yc(e, t) {
  try {
    localStorage.setItem(e, t);
  } catch {}
}
export var ChartCard = class {
  constructor(e) {
    this.root = e;
    this.title = e.querySelector(`.chart-title`);
    this.value = e.querySelector(`.chart-value`);
    this.body = e.querySelector(`.chart-body`);
    this.fold = e.querySelector(`.chart-fold`);
    this.grip = e.querySelector(`.chart-grip`);
    this.on = false;
    this.chart = null;
    this.home = e.parentElement;
    this.homeNext = e.nextElementSibling;
    this.flow = false;
    let t = null;
    try {
      t = JSON.parse(vc(lc));
    } catch {
      t = null;
    }
    this.size = t && t.w > 0 && t.h > 0 ? t : null;
    this.setFolded(vc(cc) === `1`);
    this.fold.addEventListener(`click`, () => {
      this.setFolded(!this.folded);
      yc(cc, this.folded ? `1` : `0`);
    });
    this.setupGrip();
    let n = this.home?.querySelector(`.viewbar`);
    if (n && typeof ResizeObserver == `function`) {
      new ResizeObserver(() => {
        if (this.on && this.place()) {
          this.box = this.measure();
          if (this.chart) {
            this.draw();
          }
        }
      }).observe(n);
    }
  }
  setFlow(e, t, n) {
    if (e !== this.flow) {
      this.flow = e;
      if (e) {
        t.insertBefore(this.root, n);
      } else {
        this.home.insertBefore(this.root, this.homeNext);
      }
      this.box = null;
      if (this.chart) {
        this.draw();
      }
    }
  }
  current() {
    this.box ||= this.measure();
    return this.box;
  }
  measure() {
    if (!this.flow) {
      return this.clamp(this.size);
    }
    let e = this.root.offsetWidth;
    return {
      w: e,
      h: Math.round(Math.min(230, Math.max(140, e * 0.46))),
      flow: true,
    };
  }
  fit() {
    this.box = this.measure();
    if (this.place()) {
      this.box = this.measure();
    }
    if (this.chart) {
      this.draw();
    }
  }
  place() {
    let e = this.root.classList.contains(`is-raised`);
    let t = this.root.parentElement;
    let n = t?.querySelector(`.viewbar`);
    let r = false;
    if (n && ((n.style.left = ``), !this.flow && this.on)) {
      let e = n.offsetLeft;
      let i = n.offsetWidth / 2;
      let a = t.offsetWidth - 14 - (this.box?.w ?? nc.w) - 12 - i;
      let o = 14 + i;
      if (e > a) {
        if (a >= o) {
          n.style.left = `${Math.round(a)}px`;
        } else {
          r = true;
        }
      }
    }
    this.root.classList.toggle(`is-raised`, r);
    return r !== e;
  }
  clamp(e) {
    let t = (e ?? nc).w;
    let n = this.root.parentElement;
    let r = this.root.querySelector(`.chart-head`)?.offsetHeight || 60;
    let i = Math.max(ic, (n?.offsetWidth || 1000) - 28);
    let a = Math.max(
      ic * rc,
      (n?.offsetHeight || 700) - r - parseFloat(getComputedStyle(this.root).bottom || `84`) - 18,
    );
    let o = Math.round(Math.max(ic, Math.min(t, i, a / rc)));
    return {
      w: o,
      h: Math.round(o * rc),
    };
  }
  setupGrip() {
    let e = this.grip;
    let t = null;
    e.addEventListener(`pointerdown`, (n) => {
      if (n.button !== 0) {
        return;
      }
      n.preventDefault();
      let r = this.root.getBoundingClientRect().width / this.root.offsetWidth || 1;
      t = {
        id: n.pointerId,
        x: n.clientX,
        y: n.clientY,
        scale: r,
        ...this.clamp(this.size),
      };
      e.setPointerCapture(n.pointerId);
      this.root.classList.add(`is-resizing`);
    });
    e.addEventListener(`pointermove`, (e) => {
      if (!t || e.pointerId !== t.id) {
        return;
      }
      let n = (e.clientX - t.x) / t.scale;
      let r = (e.clientY - t.y) / t.scale;
      this.size = this.box = this.clamp({
        w: t.w - (n + rc * r) / (1 + rc * rc),
      });
      if (this.place()) {
        this.box = this.clamp(this.size);
      }
      this.draw();
    });
    let n = (e) => {
      if (t && e.pointerId === t.id) {
        t = null;
        this.root.classList.remove(`is-resizing`);
        yc(lc, JSON.stringify(this.size));
      }
    };
    e.addEventListener(`pointerup`, n);
    e.addEventListener(`pointercancel`, n);
    e.addEventListener(`dblclick`, () => {
      this.size = null;
      yc(lc, `null`);
      this.fit();
    });
    e.addEventListener(`keydown`, (e) => {
      let t = e.shiftKey ? 60 : 20;
      let n = {
        ArrowLeft: t,
        ArrowUp: t,
        ArrowRight: -t,
        ArrowDown: -t,
      }[e.key];
      if (!n) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      let r = this.clamp(this.size);
      this.size = this.box = this.clamp({
        w: r.w + n,
      });
      if (this.place()) {
        this.box = this.clamp(this.size);
      }
      yc(lc, JSON.stringify(this.size));
      this.draw();
    });
    this.relabel();
  }
  setFolded(e) {
    this.folded = e;
    this.root.classList.toggle(`is-folded`, e);
    this.fold.setAttribute(`aria-expanded`, String(!e));
    this.fold.title = translate(e ? `Show the chart` : `Fold the chart away`);
    this.fold.setAttribute(`aria-label`, this.fold.title);
    if (!e) {
      this.draw();
    }
  }
  relabel() {
    this.fold.title = translate(this.folded ? `Show the chart` : `Fold the chart away`);
    this.fold.setAttribute(`aria-label`, this.fold.title);
    this.grip.title = translate(`Drag to resize the chart (double-click: its usual size)`);
    this.grip.setAttribute(`aria-label`, translate(`Resize the chart`));
  }
  update(e) {
    let t = this.on;
    this.root.classList.toggle(`is-on`, !!e);
    document.documentElement.classList.toggle(`has-chart`, !!e);
    this.on = !!e;
    this.chart = e;
    if (t !== this.on && this.place()) {
      this.box = this.measure();
    }
    if (e) {
      this.title.innerHTML = escapeHtml(translate(e.label));
      if (e.kind === `truth`) {
        this.value.textContent = translate(e.reading ?? ``);
      } else if (e.kind === `xy`) {
        let [t, n] = e.point;
        this.value.textContent = translate(e.reading ?? `${dc(t)} ${e.x.unit} → ${dc(n)} ${e.y.unit}`);
      } else {
        let t = e.points[e.points.length - 1];
        let n = e.unit ?? `V`;
        this.value.textContent = t ? translate(`${n === `V` ? t[1].toFixed(2) : t[1].toFixed(1)} ${n}`) : ``;
      }
      this.draw();
    }
  }
  draw() {
    let { w: e, h: t, flow: n } = this.current();
    if (n && !e) {
      ({ w: e, h: t } = this.box = this.measure());
    }
    if (n && !e) {
      return;
    }
    this.root.style.width = n ? `` : `${e}px`;
    let r = this.chart;
    if (!r || this.folded) {
      return;
    }
    let i = Math.max(120, e - 15);
    let a = oc(i, t);
    let o = r.kind === `truth` ? _c(a, r) : r.kind === `xy` ? gc(a, r) : hc(a, r);
    this.body.innerHTML = `<svg width="${i}" height="${t}" viewBox="0 0 ${i} ${t}" aria-hidden="true">${translateHtml(o)}</svg>`;
  }
};
