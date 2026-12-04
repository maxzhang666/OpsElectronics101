import { Box3, Color, Vector3 } from "three";
import { translate } from "../i18n.js";
import { BREADBOARD, holePosition } from "../scene/components/breadboard.js";
import { PIN_PITCH, disposeObject } from "../scene/primitives.js";
import { resolveScene } from "../scene/resolve-experiment.js";
import { escapeAttribute } from "../ui/html.js";

var uy = -4 + BREADBOARD.height;
var dy = BREADBOARD.width;
var fy = BREADBOARD.depth;
var py = [`+F`, `-F`, `+B`, `-B`];
var my = (e) => (e - 1) % 6 != 5 && e < BREADBOARD.cols;
var hy = (e) => Math.round(e * 100) / 100;
var gy = 1;
var _y = 1.4;
var vy = uy + 0.15;
var yy = 7;
var by = (e) => ({
  ...e,
  view: `board`,
});
var xy = (e) => e.id === `breadboard` || e.id === `board`;
function hasBreadboard(e, t) {
  return resolveScene(e, by(t)).specs.some(xy);
}
function Cy(e) {
  let t = new Set();
  let n = [];
  for (let [r, i] of e) {
    let e = `${Math.round(r * 20)},${Math.round(i * 20)}`;
    if (!t.has(e)) {
      t.add(e);
      n.push([r, i]);
    }
  }
  if (n.length < 3) {
    return n;
  }
  n.sort((e, t) => e[0] - t[0] || e[1] - t[1]);
  let r = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
  let i = [];
  for (let e of n) {
    while (i.length >= 2 && r(i[i.length - 2], i[i.length - 1], e) <= 0) {
      i.pop();
    }
    i.push(e);
  }
  let a = [];
  for (let e = n.length - 1; e >= 0; e--) {
    let t = n[e];
    while (a.length >= 2 && r(a[a.length - 2], a[a.length - 1], t) <= 0) {
      a.pop();
    }
    a.push(t);
  }
  return i.slice(0, -1).concat(a.slice(0, -1));
}
var polygonArea = (e) => {
  let t = 0;
  for (let n = 0; n < e.length; n++) {
    let [r, i] = e[n];
    let [a, o] = e[(n + 1) % e.length];
    t += r * o - a * i;
  }
  return Math.abs(t) / 2;
};
var Ty = (e, t) => `#${new Color(e).multiplyScalar(t).getHexString()}`;
var Ey = new WeakMap();
function Dy(e) {
  let t = e?.image;
  if (!t || !(t.width > 0)) {
    return null;
  }
  if (Ey.has(t)) {
    return Ey.get(t);
  }
  let n = null;
  try {
    let e = document.createElement(`canvas`);
    e.width = e.height = 8;
    let r = e.getContext(`2d`, {
      willReadFrequently: true,
    });
    r.drawImage(t, 0, 0, 8, 8);
    let i = r.getImageData(0, 0, 8, 8).data;
    let a = 0;
    let o = 0;
    let s = 0;
    for (let e = 0; e < i.length; e += 4) {
      a += i[e];
      o += i[e + 1];
      s += i[e + 2];
    }
    let c = i.length / 4;
    n = new Color(a / c / 255, o / c / 255, s / c / 255);
  } catch {
    n = null;
  }
  Ey.set(t, n);
  return n;
}
function Oy(e) {
  let t = Array.isArray(e.material) ? e.material[0] : e.material;
  if (
    !t ||
    t.visible === false ||
    !t.color ||
    t.isShaderMaterial ||
    (t.transparent && t.depthWrite === false && t.map)
  ) {
    return null;
  }
  let n = t.transparent ? (t.opacity ?? 1) : 1;
  if (n < 0.04) {
    return null;
  }
  let r = t.color.clone();
  let i = Dy(t.map);
  if (i) {
    r.multiply(i);
  }
  return {
    color: `#${r.getHexString()}`,
    opacity: n,
  };
}
function ky(e, t) {
  let { cols: n, rows: r } = BREADBOARD;
  let i = Math.round(e / PIN_PITCH + (n + 1) / 2);
  if (i < 1 || i > n) {
    return null;
  }
  let a = null;
  let o = Infinity;
  for (let [e, n] of Object.entries(r)) {
    let r = Math.abs(n - t);
    if (r < o) {
      o = r;
      a = e;
    }
  }
  let s = holePosition(i, a).x;
  if (o > gy || Math.abs(s - e) > gy || (py.includes(a) && !my(i))) {
    return null;
  } else {
    return {
      col: i,
      row: a,
      x: s,
      z: r[a],
    };
  }
}
function holePoint(e, t) {
  return {
    x: holePosition(e, `a`).x,
    z: BREADBOARD.rows[t],
  };
}
function holeName(e, t) {
  if (py.includes(t)) {
    if (t[0] === `+`) {
      return `+`;
    } else {
      return `−`;
    }
  } else {
    return `${t}${e}`;
  }
}
function stripOf(e, t) {
  let { rows: n } = BREADBOARD;
  let r = holePosition(e, `a`).x;
  let i = 1.15;
  if (py.includes(t)) {
    let e = holePosition(1, `a`).x - i;
    let r = holePosition(BREADBOARD.cols - 1, `a`).x + i;
    return {
      x: e,
      z: n[t] - i,
      w: r - e,
      h: i * 2,
    };
  }
  let a = `abcde`.includes(t) ? [`e`, `a`] : [`j`, `f`];
  let o = Math.min(n[a[0]], n[a[1]]) - i;
  let s = Math.max(n[a[0]], n[a[1]]) + i;
  return {
    x: r - i,
    z: o,
    w: i * 2,
    h: s - o,
  };
}
function Ny(t) {
  let n = [];
  let r = [];
  let i = new Vector3();
  let a = new Box3();
  t.traverseVisible((e) => {
    if (!e.isMesh || !e.geometry?.attributes?.position) {
      return;
    }
    let t = Oy(e);
    if (!t) {
      return;
    }
    let o = e.geometry;
    if (o.type === `TubeGeometry` && o.parameters?.path) {
      let i = o.parameters.path
        .getPoints(Math.max(12, o.parameters.tubularSegments ?? 24))
        .map((t) => t.clone().applyMatrix4(e.matrixWorld));
      let a = o.drawRange;
      let s =
        Number.isFinite(a?.count) && o.index
          ? Math.max(2, Math.round((i.length * a.count) / o.index.count))
          : i.length;
      let c = i.slice(0, s);
      let l = Math.max(...c.map((e) => e.y)) + o.parameters.radius;
      n.push({
        kind: `line`,
        pts: c.map((e) => [e.x, e.z]),
        width: o.parameters.radius * 2,
        top: l,
        ...t,
      });
      for (let e of [c[0], c[c.length - 1]]) {
        if (e.y < vy + o.parameters.radius) {
          r.push([e.x, e.z]);
        }
      }
      return;
    }
    let s = o.attributes.position;
    let c = [];
    let l = -Infinity;
    a.makeEmpty();
    let u = [];
    for (let t = 0; t < s.count; t++) {
      i.fromBufferAttribute(s, t).applyMatrix4(e.matrixWorld);
      c.push([i.x, i.z]);
      a.expandByPoint(i);
      if (i.y > l) {
        l = i.y;
      }
      if (i.y < vy) {
        u.push([i.x, i.z]);
      }
    }
    if (u.length && Math.min(a.max.x - a.min.x, a.max.z - a.min.z) < _y) {
      r.push([u.reduce((e, t) => e + t[0], 0) / u.length, u.reduce((e, t) => e + t[1], 0) / u.length]);
    }
    let d = Cy(c);
    if (!(d.length < 3) && !(polygonArea(d) < 0.04)) {
      n.push({
        kind: `poly`,
        pts: d,
        top: l,
        ...t,
      });
    }
  });
  return {
    shapes: n.sort((e, t) => e.top - t.top),
    feet: r,
  };
}
function Py(t, n) {
  let r = new Map();
  for (let [e, t] of n) {
    let n = ky(e, t);
    if (n) {
      r.set(`${n.col}${n.row}`, n);
    }
  }
  let i = [...r.values()];
  let a = t.userData.pins;
  if (t.userData.pinAt) {
    for (let n of i) {
      let r = t.worldToLocal(new Vector3(n.x, uy, n.z));
      n.name = t.userData.pinAt(r.x, r.z);
    }
  } else if (a && a.length === i.length) {
    let n = (n) => t.worldToLocal(new Vector3(n.x, uy, n.z)).x;
    i.sort((e, t) => n(e) - n(t));
    i.forEach((e, t) => (e.name = a[t]));
  }
  return i;
}
var Fy = (e, t) => `M${e.map(([e, t]) => `${hy(e)} ${hy(t)}`).join(`L`)}${t ? `Z` : ``}`;
function Iy(e) {
  let t = e.opacity < 1 ? ` opacity="${hy(e.opacity)}"` : ``;
  if (e.kind === `line`) {
    let n = Fy(e.pts);
    let r = Math.max(0.35, e.width);
    return `<path d="${n}" stroke="${Ty(e.color, 0.62)}" stroke-width="${hy(r + 0.32)}"${t}/><path d="${n}" stroke="${e.color}" stroke-width="${hy(r)}"${t}/>`;
  }
  return `<path class="bv-fill" d="${Fy(e.pts, true)}" fill="${e.color}" stroke="${Ty(e.color, 0.66)}"${t}/>`;
}
function Ly() {
  let { rows: e, cols: t } = BREADBOARD;
  let n = (e) => holePosition(e, `a`).x;
  let r = [];
  let i = (e, t) => r.push(`M${hy(e - 0.5)} ${hy(t - 0.5)}h1v1h-1z`);
  for (let r of `abcdefghij`) {
    for (let a = 1; a <= t; a++) {
      i(n(a), e[r]);
    }
  }
  for (let r of py) {
    for (let a = 1; a <= t; a++) {
      if (my(a)) {
        i(n(a), e[r]);
      }
    }
  }
  let a = [];
  a.push(
    `<rect class="bv-board" x="${hy(-dy / 2)}" y="${-fy / 2}" width="${hy(dy)}" height="${fy}" rx="1.4"/>`,
  );
  a.push(
    `<rect class="bv-channel" x="${hy(-dy / 2 + 1)}" y="-1.3" width="${hy(dy - 2)}" height="2.6" rx="0.6"/>`,
  );
  for (let t of [true, false]) {
    let n = t ? 1 : -1;
    let r = e[t ? `+F` : `+B`] + n * 1.75;
    let i = e[t ? `-F` : `-B`] - n * 1.75;
    a.push(
      `<path class="bv-plus" d="M${hy(-dy / 2 + 3.4)} ${hy(r)}H${hy(dy / 2 - 3.4)}"/><path class="bv-minus" d="M${hy(-dy / 2 + 3.4)} ${hy(i)}H${hy(dy / 2 - 3.4)}"/>`,
    );
  }
  a.push(`<g class="bv-strips"></g>`);
  a.push(`<path class="bv-holes" d="${r.join(``)}"/>`);
  let o = [];
  for (let t of `abcdefghij`) {
    for (let n of [-1, 1]) {
      o.push(`<text x="${hy(n * (dy / 2 - 1.75))}" y="${hy(e[t])}">${t}</text>`);
    }
  }
  for (let t of py) {
    let n = t[0] === `+` ? `+` : `−`;
    for (let r of [-1, 1]) {
      o.push(
        `<text class="${t[0] === `+` ? `bv-plus-t` : `bv-minus-t`}" x="${hy(r * (dy / 2 - 1.75))}" y="${hy(e[t])}">${n}</text>`,
      );
    }
  }
  for (let r = 1; r <= t; r++) {
    let t = r === 1 || r % 5 == 0 ? ` class="bv-col is-five"` : ` class="bv-col"`;
    o.push(
      `<text${t} x="${hy(n(r))}" y="${hy(e.a + 1.7)}">${r}</text><text${t} x="${hy(n(r))}" y="${hy(e.j - 1.7)}">${r}</text>`,
    );
  }
  a.push(`<g class="bv-board-text">${o.join(``)}</g>`);
  return a.join(``);
}
var Ry = (e) => {
  let t = e.flatMap((e) => e.pts);
  return {
    lo: [Math.min(...t.map((e) => e[0])), Math.min(...t.map((e) => e[1]))],
    hi: [Math.max(...t.map((e) => e[0])), Math.max(...t.map((e) => e[1]))],
  };
};
var zy = ([e, t], { lo: n, hi: r }, i) => e > n[0] - i && e < r[0] + i && t > n[1] - i && t < r[1] + i;
var By = (e, t) => e.forEach((e) => (e.pts = e.pts.map(t)));
function Vy(e, t, n = 28) {
  let r = (e[0] + t[0]) / 2;
  let i = [r, e[1]];
  let a = [r, t[1]];
  let o = [];
  for (let r = 0; r <= n; r++) {
    let s = r / n;
    let c = 1 - s;
    let l = [c * c * c, c * 3 * c * s, c * 3 * s * s, s * s * s];
    o.push([
      l[0] * e[0] + l[1] * i[0] + l[2] * a[0] + l[3] * t[0],
      l[0] * e[1] + l[1] * i[1] + l[2] * a[1] + l[3] * t[1],
    ]);
  }
  return o;
}
var Hy = {
  battery: {
    side: -1,
    bottom: true,
  },
  motor: {
    side: 1,
    bottom: true,
  },
  lamp: {
    side: -1,
    bottom: false,
  },
};
function Uy(e) {
  let t = e.filter((e) => e.spec.wire);
  for (let n of e) {
    let e = Hy[n.pid];
    if (!e || n.spec.wire) {
      continue;
    }
    let r = Ry(n.shapes);
    let i = [(r.lo[0] + r.hi[0]) / 2, (r.lo[1] + r.hi[1]) / 2];
    if (e.side < 0 ? r.hi[0] < -dy / 2 : r.lo[0] > dy / 2) {
      continue;
    }
    let a = [];
    for (let e of t) {
      let t = e.shapes.find((e) => e.kind === `line`);
      if (!t) {
        continue;
      }
      let n = t.pts[0];
      let i = t.pts[t.pts.length - 1];
      if (zy(n, r, 3)) {
        a.push({
          w: e,
          line: t,
          at: n,
          to: i,
        });
      } else if (zy(i, r, 3)) {
        a.push({
          w: e,
          line: t,
          at: i,
          to: n,
        });
      }
    }
    let o = (e) => e;
    if (a.length) {
      let t = a.reduce((e, t) => e + t.at[0], 0) / a.length - i[0];
      let n = a.reduce((e, t) => e + t.at[1], 0) / a.length - i[1];
      let r = Math.atan2(0, -e.side) - Math.atan2(n, t);
      let [s, c] = [Math.cos(r), Math.sin(r)];
      let l = (e) => [
        i[0] + (e[0] - i[0]) * s - (e[1] - i[1]) * c,
        i[1] + (e[0] - i[0]) * c + (e[1] - i[1]) * s,
      ];
      o = l;
      if (a.length === 2) {
        let [e, t] = a.map((e) => l(e.at));
        if ((e[1] - t[1]) * (a[0].to[1] - a[1].to[1]) < 0) {
          o = (e) => {
            let t = l(e);
            return [t[0], i[1] * 2 - t[1]];
          };
        }
      }
    }
    By(n.shapes, o);
    let s = Ry(n.shapes);
    let c = e.side < 0 ? -dy / 2 - yy - s.hi[0] : dy / 2 + yy - s.lo[0];
    let l = e.bottom ? fy / 2 - s.hi[1] : -fy / 2 - s.lo[1];
    let u = (e) => [e[0] + c, e[1] + l];
    By(n.shapes, u);
    for (let e of a) {
      e.line.pts = Vy(u(o(e.at)), e.to);
    }
  }
}
var BoardView = class {
  constructor() {
    this.parts = new Map();
  }
  svg(e, t, { level: n = () => 0 } = {}) {
    let r = by(t);
    let { specs: i } = resolveScene(e, r);
    for (let e of [``, `2`]) {
      let t = i.filter((t) => t.id === `probe${e}-red` || t.id === `probe${e}-black`);
      if (
        !t.length ||
        t.some((e) => e.at && Math.abs(e.at.x) < dy / 2 + 1 && Math.abs(e.at.z) < fy / 2 + 1)
      ) {
        continue;
      }
      let n = new Set([
        `meter${e}`,
        `probe${e}-red`,
        `probe${e}-black`,
        `probe${e}-lead-red`,
        `probe${e}-lead-black`,
      ]);
      i = i.filter((e) => !n.has(e.id));
    }
    let a = new Set();
    let o = new Map();
    let s = [];
    for (let e of i) {
      if (xy(e)) {
        continue;
      }
      let t;
      if (e.wire) {
        t = e.build();
        s.push(t);
      } else {
        let n = `${e.id}|${e.key ?? e.id}`;
        a.add(n);
        t = this.parts.get(n);
        if (!t) {
          t = e.build();
          this.parts.set(n, t);
        }
      }
      t.position.set(0, 0, 0);
      t.rotation.set(0, 0, 0);
      if (e.at) {
        t.position.copy(e.at);
      }
      if (e.rot) {
        t.rotation.set(...e.rot);
      }
      e.apply?.(t, r);
      t.updateMatrixWorld(true);
      o.set(e.id, {
        spec: e,
        g: t,
      });
    }
    for (let { spec: e, g: t } of o.values()) {
      let n = e.follow && o.get(e.follow.part);
      if (n) {
        e.follow.update(t, n.g);
        t.updateMatrixWorld(true);
      }
    }
    for (let [e, t] of this.parts) {
      if (!a.has(e)) {
        disposeObject(t);
        this.parts.delete(e);
      }
    }
    let c = [];
    for (let [e, { spec: t, g: r }] of o) {
      let { shapes: i, feet: a } = Ny(r);
      if (!i.length) {
        continue;
      }
      let o = r.userData.part?.name;
      let s = r.userData.light ? Math.max(0, Math.min(1, n(e) || 0)) : 0;
      c.push({
        pid: e,
        spec: t,
        g: r,
        shapes: i,
        pins: Py(r, a),
        name: o,
        lit: s,
        top: Math.max(...i.map((e) => e.top)),
      });
    }
    for (let e of s) {
      disposeObject(e);
    }
    Uy(c);
    let l = (e) => (e.top < uy + 0.3 ? -1 : e.spec.wire ? (e.top < uy + 2.5 ? 0 : 2) : 1);
    c.sort((e, t) => l(e) - l(t) || e.top - t.top);
    let u = {
      lo: [-dy / 2, -fy / 2],
      hi: [dy / 2, fy / 2],
    };
    let d = ([e, t]) => {
      u.lo = [Math.min(u.lo[0], e), Math.min(u.lo[1], t)];
      u.hi = [Math.max(u.hi[0], e), Math.max(u.hi[1], t)];
    };
    let f = [];
    let p = [];
    let m = [];
    let h = c.map((e) => {
      let t = Ry(e.shapes);
      d(t.lo);
      d(t.hi);
      let n = (t.lo[0] + t.hi[0]) / 2;
      let r = (t.lo[1] + t.hi[1]) / 2;
      let i = Math.abs(n) > dy / 2 || Math.abs(r) > fy / 2;
      if (i && !e.spec.wire && e.name && t.hi[0] - t.lo[0] > 8) {
        let i = r < -fy / 2 ? t.lo[1] - 2.2 : t.hi[1] + 4.2;
        f.push(
          `<text class="bv-label" x="${hy(n)}" y="${hy(i)}">${escapeAttribute(translate(e.name))}</text>`,
        );
        d([n - 12, i + (r < -fy / 2 ? -3.2 : 1.8)]);
        d([n + 12, i + (r < -fy / 2 ? -3.2 : 1.8)]);
      }
      let a = ``;
      if (e.g.userData.light) {
        let t = `bv-glow-${p.length}`;
        let i = e.shapes.at(-1).color;
        p.push(
          `<radialGradient id="${t}"><stop offset="0.3" stop-color="${i}" stop-opacity="0.75"/><stop offset="1" stop-color="${i}" stop-opacity="0"/></radialGradient>`,
        );
        a = `<circle class="bv-glow" data-for="${escapeAttribute(e.pid)}" cx="${hy(n)}" cy="${hy(r)}" r="7.5" fill="url(#${t})" opacity="${hy(e.lit)}"/>`;
      }
      if (!e.spec.wire) {
        for (let t of e.pins) {
          m.push(
            `<circle class="bv-pin" data-for="${escapeAttribute(e.pid)}" cx="${hy(t.x)}" cy="${hy(t.z)}" r="0.6"/>`,
          );
        }
      }
      let o = e.pins.map((e) => `${e.col},${e.row},${e.name ?? ``}`).join(`;`);
      let s = e.name ? ` data-name="${escapeAttribute(translate(e.name))}"` : ``;
      return `<g class="${`bv-part${e.spec.wire ? ` is-wire` : ``}${i ? ` is-off` : ``}`}" data-id="${escapeAttribute(e.pid)}"${s}${o ? ` data-pins="${escapeAttribute(o)}"` : ``}>${e.shapes.map(Iy).join(``)}${a}</g>`;
    });
    return `<svg class="boardview" viewBox="${hy(u.lo[0] - 4)} ${hy(u.lo[1] - 4)} ${hy(u.hi[0] - u.lo[0] + 8)} ${hy(u.hi[1] - u.lo[1] + 8)}" role="img" aria-label="${escapeAttribute(translate(`Breadboard`))}">
      <defs>${p.join(``)}</defs>
      ${Ly()}<g class="bv-parts">${h.join(``)}</g><g class="bv-pins">${m.join(``)}</g><g class="bv-pin-names"></g><g class="bv-labels">${f.join(``)}</g></svg>`;
  }
  dispose() {
    for (let e of this.parts.values()) {
      disposeObject(e);
    }
    this.parts.clear();
  }
};

export { BoardView, hasBreadboard, holeName, holePoint, stripOf };
