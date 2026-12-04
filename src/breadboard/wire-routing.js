import { CatmullRomCurve3 } from "three";
import { Sl, xl } from "../scene/components/jumpers.js";
import { K, N_, P_, v_ } from "./shared.js";

var Z_ = [];
export function resetWireRouting() {
  Z_ = [];
}
function Q_(e, t) {
  let [n, r] = [e.a, e.b].map((e) => [e.x, e.z]);
  let [i, a] = [t.a, t.b].map((e) => [e.x, e.z]);
  let o = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
  let s = (e, t, n) => {
    let r = n[0] - t[0];
    let i = n[1] - t[1];
    let a = Math.max(0, Math.min(1, ((e[0] - t[0]) * r + (e[1] - t[1]) * i) / (r * r + i * i || 1)));
    return Math.hypot(t[0] + r * a - e[0], t[1] + i * a - e[1]) < 1.3;
  };
  let c = o(i, a, n);
  let l = o(i, a, r);
  let u = o(n, r, i);
  let d = o(n, r, a);
  return (c * l < 0 && u * d < 0) || s(n, i, a) || s(r, i, a) || s(i, n, r) || s(a, n, r);
}
export function J(e, t, n, r, i = {}) {
  let a = {
    a: t,
    b: n,
    level: i.minLevel ?? 0,
  };
  for (let e of Z_) {
    if (Q_(a, e)) {
      a.level = Math.max(a.level, e.level + 1);
    }
  }
  Z_.push(a);
  let o = {
    flat: true,
    ...i,
    level: a.level,
  };
  return {
    id: e,
    key: [e, ...t.toArray(), ...n.toArray(), r, a.level].join(`|`),
    wire: true,
    build: () => Sl(t, n, r, o),
    path: () => $_(t, n, o),
  };
}
function $_(e, t, n = {}) {
  let r = xl(e, t, n).getPoints(28);
  if (!n.flat) {
    if (n.endA !== false) {
      r.unshift(e.clone());
    }
    if (n.endB !== false) {
      r.push(t.clone());
    }
  }
  return r;
}
var ev = 0.5;
export var tv = (...e) => e.map((e) => e.clone().add(v_(0, ev, 0)));
export var Y = (e, t, n, r) => tv(K(e, t), K(n, r));
export var X = (e, t, n) => [e.clone(), e.clone().add(v_(0, n, 0)), t.clone().add(v_(0, n, 0)), t.clone()];
export var nv = (e) => new CatmullRomCurve3(e, false, `centripetal`).getPoints(24);
export var rv = () => nv(N_);
export var Z = () => nv(P_).reverse();
