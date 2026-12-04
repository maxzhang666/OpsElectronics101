import { escapeHtml } from "./html.js";
import { renderIcon } from "./icons.js";

var Rs = `http://www.w3.org/2000/svg`;
var zs = 7;
function Bs(e, t = {}) {
  let n = document.createElementNS(Rs, e);
  for (let [e, r] of Object.entries(t)) {
    n.setAttribute(e, r);
  }
  return n;
}
function Vs(e, t, n) {
  let r = e.ring ? zs : 0;
  let i = e.at * n;
  switch (e.side) {
    case `top`:
      return [t.x + i, t.y - r];
    case `left`:
      return [t.x - +!e.ring, t.y + i];
    case `right`:
      return [t.x + t.w + +!e.ring, t.y + i];
    default:
      return [t.x + i, t.y + t.h + r];
  }
}
function Hs(e, t, n, r) {
  let i = (e.leg ?? 30) * r;
  if (e.approach === `above`) {
    return [n[0], n[1] - i];
  }
  switch (e.side) {
    case `top`:
      return [t[0], t[1] - i];
    case `left`:
      return [t[0] - i, t[1]];
    case `right`:
      return [t[0] + i, t[1]];
    default:
      return [t[0], t[1] + i];
  }
}
export var Callouts = class {
  constructor({ rig: e, svg: t, tags: n, onFocus: r }) {
    this.rig = e;
    this.svg = t;
    this.tags = n;
    this.onFocus = r;
    this.origin = {
      x: 0,
      y: 0,
    };
    this.scale = 1;
    this.sets = [];
    this.current = null;
    this.free = false;
    this.hidden = false;
    this.readouts = [];
  }
  readoutEl(e) {
    while (this.readouts.length <= e) {
      let e = document.createElement(`div`);
      e.className = `readout`;
      this.tags.append(e);
      this.readouts.push({
        el: e,
        text: null,
        size: null,
      });
    }
    return this.readouts[e];
  }
  show(e, { delay: t = 0, hold: n = false } = {}) {
    for (let e of this.sets) {
      this.retire(e);
    }
    let r = {
      lesson: e,
      items: [],
      aligned: false,
      root: Bs(`g`, {
        class: `leader-set is-hidden`,
      }),
    };
    this.svg.append(r.root);
    for (let t of e.callouts) {
      let e = document.createElement(`article`);
      e.className = `callout is-hidden`;
      e.tabIndex = 0;
      e.style.setProperty(`--x`, `${t.x}px`);
      e.style.setProperty(`--y`, `${t.y}px`);
      e.style.setProperty(`--w`, `${t.w}px`);
      let n = [`callout-icon`, t.tall ? `tall` : ``, t.wide ? `wide` : ``].join(` `);
      e.innerHTML = `${renderIcon(t.icon, n)}<div><h3>${t.title}</h3><p>${t.body}</p></div>`;
      this.rig.append(e);
      let i = Bs(`g`, {
        class: `leader`,
      });
      let a = Bs(`path`);
      i.append(a);
      let o = null;
      if (t.ring) {
        o = Bs(`circle`, {
          r: 4.6,
          class: `dot-end`,
        });
        i.append(o);
      }
      r.root.append(i);
      let s = document.createElement(`button`);
      s.className = `tag is-hidden`;
      s.innerHTML = `<span>${escapeHtml(t.title)}</span>`;
      s.title = t.body.replace(/<br\s*\/?>/g, ` `).replace(/<[^>]+>/g, ``);
      this.tags.append(s);
      let c = {
        c: t,
        card: e,
        g: i,
        path: a,
        ring: o,
        tag: s,
        size: null,
      };
      let l = () => this.onFocus?.(t);
      e.addEventListener(`click`, l);
      e.addEventListener(`keydown`, (e) => {
        if (e.key === `Enter` || e.key === ` `) {
          e.preventDefault();
          l();
        }
      });
      s.addEventListener(`click`, l);
      for (let t of [e, s]) {
        t.addEventListener(`pointerenter`, () => i.classList.add(`is-hot`));
        t.addEventListener(`pointerleave`, () => i.classList.remove(`is-hot`));
      }
      r.items.push(c);
    }
    this.sets.push(r);
    this.current = r;
    let i = () => {
      if (this.current === r) {
        r.root.classList.remove(`is-hidden`);
        r.items.forEach((e, t) => {
          e.card.style.transitionDelay = `${t * 60}ms`;
          e.card.classList.remove(`is-hidden`);
          e.tag.classList.remove(`is-hidden`);
        });
      }
    };
    this.held = null;
    if (n) {
      this.held = i;
    } else if (t) {
      setTimeout(i, t);
    } else {
      requestAnimationFrame(i);
    }
  }
  release() {
    let e = this.held;
    this.held = null;
    e?.();
  }
  retire(e) {
    e.root.classList.add(`is-hidden`);
    for (let t of e.items) {
      t.card.style.transitionDelay = `0ms`;
      t.card.classList.add(`is-leaving`);
      t.tag.classList.add(`is-hidden`);
    }
    setTimeout(() => {
      e.root.remove();
      for (let t of e.items) {
        t.card.remove();
        t.tag.remove();
      }
      this.sets = this.sets.filter((t) => t !== e);
    }, 420);
  }
  setFree(e) {
    if (e !== this.free) {
      this.free = e;
      this.rig.classList.toggle(`is-free`, e);
      this.svg.classList.toggle(`is-free`, e);
      this.tags.classList.toggle(`is-free`, e);
    }
  }
  setVisible(e) {
    this.hidden = !e;
    for (let t of [this.rig, this.svg, this.tags]) {
      t.classList.toggle(`is-off`, !e);
    }
  }
  layoutTags(e, t, n, r = []) {
    let i = [...r];
    let a = e.map(({ a: e }) => e);
    let o = (e, r) =>
      e.x >= 0 &&
      e.y >= 0 &&
      e.x + e.w <= t &&
      e.y + e.h <= n &&
      i.every(
        (t) => e.x >= t.x + t.w + 4 || t.x >= e.x + e.w + 4 || e.y >= t.y + t.h + 3 || t.y >= e.y + e.h + 3,
      ) &&
      a.every(
        (t) => t === r || t[0] < e.x - 9 || t[0] > e.x + e.w + 9 || t[1] < e.y - 9 || t[1] > e.y + e.h + 9,
      );
    e.sort((e, t) => e.a[1] - t.a[1]);
    for (let { it: t, a: n } of e) {
      if (!t.tagSize?.w) {
        t.tagSize = {
          w: t.tag.offsetWidth,
          h: t.tag.offsetHeight,
        };
      }
      let { w: e, h: r } = t.tagSize;
      let a = [
        [n[0] + 13, n[1] - 13],
        [n[0] - 13 - e, n[1] - 13],
        [n[0] + 8, n[1] - r - 11],
        [n[0] + 8, n[1] + 11],
        [n[0] - 8 - e, n[1] - r - 11],
        [n[0] - 8 - e, n[1] + 11],
      ];
      let s = (t) => ({
        x: a[t][0],
        y: a[t][1],
        w: e,
        h: r,
      });
      let c = [t.c.tagAt ?? 0, ...a.keys()];
      let l = c[0];
      if (!o(s(l), n)) {
        l = t.tagSpot != null && o(s(t.tagSpot), n) ? t.tagSpot : (c.find((e) => o(s(e), n)) ?? c[0]);
      }
      t.tagSpot = l;
      i.push(s(l));
      t.tag.style.transform = `translate(${a[l][0]}px, ${a[l][1]}px)`;
    }
  }
  invalidate() {
    for (let e of this.sets) {
      e.aligned = false;
      for (let t of e.items) {
        t.size = null;
      }
    }
  }
  update(e) {
    let { w: t, h: n } = e.size;
    let r = [];
    for (let i of this.sets) {
      if (!i.aligned && i === this.current && e.isHome()) {
        for (let t of i.items) {
          if (!t.c.via) {
            continue;
          }
          let n = e.anchor(t.c.via);
          if (!n) {
            continue;
          }
          let [r] = e.project(n);
          t.card.style.setProperty(`--x`, `${(r - this.origin.x) / this.scale - t.c.at}px`);
          t.size = null;
        }
        i.aligned = true;
      }
      for (let a of i.items) {
        let o = e.anchor(a.c.anchor);
        if (!o) {
          a.g.style.display = `none`;
          a.tag.style.display = `none`;
          continue;
        }
        a.g.style.display = ``;
        let s = e.project(o);
        a.size ??= {
          w: a.card.offsetWidth,
          h: a.card.offsetHeight,
          x: a.card.offsetLeft,
          y: a.card.offsetTop,
        };
        let c = this.scale;
        let l = {
          x: this.origin.x + a.size.x * c,
          y: this.origin.y + a.size.y * c,
          w: a.size.w * c,
          h: a.size.h * c,
        };
        let u = Vs(a.c, l, c);
        let d;
        if (a.c.via) {
          let t = e.anchor(a.c.via);
          let n = t ? e.project(t) : u;
          d = `M${u[0]} ${u[1]} L${n[0]} ${n[1]} L${s[0]} ${s[1]}`;
        } else {
          let e = Hs(a.c, u, s, c);
          d = `M${u[0]} ${u[1]} L${e[0]} ${e[1]} L${s[0]} ${s[1]}`;
        }
        a.path.setAttribute(`d`, d);
        if (a.ring) {
          a.ring.setAttribute(`cx`, u[0]);
          a.ring.setAttribute(`cy`, u[1]);
        }
        let f = s[0] > 0 && s[1] > 0 && s[0] < t && s[1] < n;
        a.tag.style.display = f ? `` : `none`;
        if (f && i === this.current) {
          r.push({
            it: a,
            a: s,
          });
        } else {
          a.tag.style.transform = `translate(${s[0] + 13}px, ${s[1] - 13}px)`;
        }
      }
    }
    let i = e.readoutState ?? [];
    let a = [];
    i.forEach((t, n) => {
      let r = this.readoutEl(n);
      let [i, o] = e.projectPoint(t.position);
      if (r.text !== t.text || !r.size?.w) {
        r.el.textContent = t.text;
        r.text = t.text;
        r.size = {
          w: r.el.offsetWidth,
          h: r.el.offsetHeight,
        };
      }
      r.el.style.transform = `translate(${i}px, ${o}px) translate(-50%, -50%)`;
      r.el.classList.add(`is-on`);
      a.push({
        x: i - r.size.w / 2,
        y: o - r.size.h / 2,
        w: r.size.w,
        h: r.size.h,
      });
    });
    for (let e of this.readouts.slice(i.length)) {
      e.el.classList.remove(`is-on`);
    }
    this.layoutTags(r, t, n, a);
  }
};
