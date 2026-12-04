import { CatmullRomCurve3 } from "three";
import { lessonLayouts } from "../breadboard/layouts/index.js";
import {
  A_,
  C_,
  E_,
  F_,
  G_,
  I_,
  N_,
  O_,
  P_,
  S_,
  T_,
  b_,
  componentSpecs,
  k_,
  q,
  v_,
  w_,
  x_,
} from "../breadboard/shared.js";
import { resetWireRouting } from "../breadboard/wire-routing.js";
import { findExperiment } from "../lessons/index.js";
import { createBenchMeter, createLead, createProbe, iu, tu, updateLead } from "./components/meter.js";

function ey(e, t) {
  return {
    ...e,
    key: typeof e.key == `function` ? e.key(t) : (e.key ?? e.id),
    at: typeof e.at == `function` ? e.at(t) : e.at,
    build: () => e.build(t),
  };
}
export function resolveScene(e, t = {}) {
  resetWireRouting();
  let n = (lessonLayouts[e] ?? (() => ({})))(t);
  let r = findExperiment(e)?.power ?? `battery`;
  let i = [];
  let a = n.bench !== false;
  if (a) {
    for (let [e, a] of Object.entries(G_)) {
      let o = {
        id: e,
        ...a,
        ...n.place?.[e],
      };
      if ((e === `battery` && r === `battery`) || (e === `meter` && r === `meter`)) {
        o.interact = {
          type: `switch`,
        };
      }
      i.push(ey(o, t));
    }
  }
  for (let [e, r] of Object.entries(n.place ?? {})) {
    if (!a || !G_[e]) {
      i.push(
        ey(
          {
            id: e,
            ...(a ? componentSpecs[e] : {}),
            ...r,
          },
          t,
        ),
      );
    }
  }
  for (let e of n.wires ?? []) {
    if (!a) {
      i.push(e);
    }
  }
  if (!a) {
    return {
      specs: i,
      flows: n.flows ?? [],
      power: r,
      flowStyle: n.flowStyle,
      flowColor: n.flowColor,
    };
  }
  i.push({
    id: `lead-red`,
    key: `lead-red`,
    wire: true,
    build: () => createLead(N_, q.red, 0.6),
  });
  i.push({
    id: `lead-black`,
    key: `lead-black`,
    wire: true,
    build: () => createLead(P_, q.black, 0.6),
  });
  ny(i, n.probes, ry(), ``);
  if (n.probes2) {
    i.push({
      id: `meter2`,
      key: `meter2`,
      build: createBenchMeter,
      at: k_,
      rot: A_,
    });
    ny(i, n.probes2, ry(k_), `2`);
  }
  for (let e of n.wires ?? []) {
    i.push(e);
  }
  return {
    specs: i,
    flows: n.flows ?? [],
    power: r,
    flowStyle: n.flowStyle,
    flowColor: n.flowColor,
  };
}
function ny(e, t, n, r) {
  for (let i of [`red`, `black`]) {
    let a = t?.[i] ?? F_[i];
    let o = a.dir.clone().normalize();
    let s = `probe${r}-${i}`;
    e.push({
      id: s,
      key: s,
      build: () => createProbe(I_[i]),
      at: a.tip.clone(),
      rot: x_(o),
    });
    let c = i === `red` ? n.v : n.com;
    let l = a.tip.clone().addScaledVector(o, iu);
    e.push({
      id: `probe${r}-lead-${i}`,
      key: `probe${r}-lead-${i}`,
      wire: true,
      build: () => createLead(cy(c, l, o), I_[i]),
      follow: {
        part: s,
        update: (e, t) => {
          let n = t.quaternion;
          let r = v_(0, 1, 0).applyQuaternion(n);
          updateLead(e, cy(c, t.position.clone().addScaledVector(r, iu), r));
        },
      },
    });
  }
}
function ry(e = O_) {
  return {
    com: b_(tu.com, e, A_),
    v: b_(tu.v, e, A_),
  };
}
var iy = (e, t, n) => {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - r * 2);
};
var ay = v_(Math.sin(A_[1]), 0, Math.cos(A_[1]));
var oy = C_ + 0.6;
var sy = (e) => new CatmullRomCurve3(e, false, `centripetal`).getSpacedPoints(19);
function cy(e, t, n) {
  let r = iy(E_ - 5, E_ + 3, t.z) * +(Math.abs(t.x) < S_);
  let i = e.clone().add(v_(0, 1.4, 0));
  let a = e
    .clone()
    .addScaledVector(ay, 2.4)
    .add(v_(0, 2.6, 0));
  let o = t.clone().addScaledVector(n, 1.2);
  let s;
  let c;
  if (r < 1) {
    let r = t.clone().addScaledVector(n, 5).setY(w_);
    s = sy([e, i, a, a.clone().lerp(r, 0.4).setY(-2.5999999999999996), r, o, t]);
  }
  if (r > 0) {
    let n = t.x;
    let r = v_(n, C_ + 1.3, E_ - 1);
    c = sy([
      e,
      i,
      a,
      a
        .clone()
        .lerp(r, 0.5)
        .setY(Math.max(a.y, r.y) + 1.2),
      r,
      v_(n, oy + 0.1, E_ + 1.8),
      ...[0.25, 0.5, 0.75].map((e) => v_(n, oy, E_ + 1.8 + (t.z - 8 - E_ - 1.8) * e)),
      v_(n, oy, t.z - 8),
      v_(n, oy + 0.8, t.z - 5.6),
      v_(n, t.y - 2.2, t.z - 3.2),
      v_(n, t.y + 0.8, t.z - 1.2),
      o,
      t,
    ]);
  }
  let l = c ? (s ? s.map((e, t) => e.lerp(c[t], r)) : c) : s;
  for (let e of l) {
    if (Math.abs(e.x) < S_ + 0.6 && e.z > E_ - 0.6 && e.z < T_ + 0.6) {
      e.y = Math.max(e.y, oy);
    }
  }
  return l;
}
