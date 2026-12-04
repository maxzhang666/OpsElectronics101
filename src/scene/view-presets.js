import { Nv } from "../breadboard/layouts/basics.js";
import { mv } from "../breadboard/layouts/sensors.js";
import { A_, D_, F_, O_, R_, b_, g_, h_, k_, v_ } from "../breadboard/shared.js";
import { BREADBOARD } from "./components/breadboard.js";
import { iu } from "./components/meter.js";
import { basicExtents } from "./layouts/basics.js";
import { layoutExtent } from "./layouts/bounds.js";
import { componentLayouts } from "./layouts/index.js";
import { resistorExtents, resistorFocusExtents } from "./layouts/resistors.js";
import { c_, l_ } from "./layouts/water-tank.js";

function projectedFrame(e, t = v_(0, 0, 0)) {
  let n = h_ * 36;
  let r = h_ * 43;
  let i = v_(Math.cos(n), 0, -Math.sin(n));
  let a = v_(-Math.sin(n), 0, -Math.cos(n));
  let o = Infinity;
  let s = -Infinity;
  let c = Infinity;
  let l = -Infinity;
  for (let n of e) {
    let e = n.clone().sub(t);
    let u = e.dot(i);
    let d = -(e.dot(a) * Math.sin(r) + e.y * Math.cos(r));
    o = Math.min(o, u);
    s = Math.max(s, u);
    c = Math.min(c, d);
    l = Math.max(l, d);
  }
  let u = 1.03;
  let d = [(o + s) / 2, (c + l) / 2, (s - o) * u, (l - c) * u];
  d.hull = Gv(
    e.map((e) => {
      let n = e.clone().sub(t);
      return [n.dot(i), -(n.dot(a) * Math.sin(r) + n.y * Math.cos(r))];
    }),
  );
  return d;
}
function Gv(e) {
  let t = [...e].sort((e, t) => e[0] - t[0] || e[1] - t[1]);
  if (t.length < 3) {
    return t;
  }
  let n = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
  let r = [];
  for (let e of t) {
    while (r.length >= 2 && n(r[r.length - 2], r[r.length - 1], e) <= 0) {
      r.pop();
    }
    r.push(e);
  }
  let i = [];
  for (let e of t.reverse()) {
    while (i.length >= 2 && n(i[i.length - 2], i[i.length - 1], e) <= 0) {
      i.pop();
    }
    i.push(e);
  }
  return [...r.slice(0, -1), ...i.slice(0, -1)];
}
var Kv = (e, t, n, r, i = 0) => {
  let a = [];
  for (let o of [-t / 2, t / 2]) {
    for (let t of [-r / 2, r / 2]) {
      for (let r of [0, n]) {
        a.push(b_(v_(o, r, t), e, [0, i, 0]));
      }
    }
  }
  return a;
};
var qv = [
  ...Kv(g_, BREADBOARD.width, BREADBOARD.height, BREADBOARD.depth),
  ...Kv(D_, 17, 6, 17),
  ...Kv(O_, 26, 18, 10, A_[1]),
  ...Object.values(F_).flatMap((e) => [e.tip, e.tip.clone().addScaledVector(e.dir, iu)]),
];
var Jv = {
  target: [0, 0, 0],
  zoom: 7.4,
  frame: projectedFrame(qv),
};
var Yv = {
  target: [0, 0, 0],
  zoom: 7.4,
  frame: projectedFrame([...qv, ...Kv(R_.clone().add(v_(0, 0, 1)), 22, 22, 22)]),
};
var Xv = {
  target: [0, 0, 0],
  zoom: 7.4,
  frame: projectedFrame([...qv, ...Kv(k_, 26, 18, 10, A_[1])]),
};
function Zv(e, t = Jv) {
  let n = projectedFrame(resistorExtents[e]);
  let r = resistorFocusExtents[e] ? projectedFrame(resistorFocusExtents[e]) : n;
  return {
    ...t,
    frameFor: (e, i) => (e.view === `board` ? t.frame : i ? r : n),
  };
}
var Qv = {
  target: [0, 0, 0],
  zoom: 7,
  frame: projectedFrame([...qv, ...Kv(mv, 14, 30, 14)]),
};
function createComponentPresets() {
  var componentPresets = {
    bench: Jv,
    breadboard: {
      target: [0, 0, 0],
      zoom: 7.4,
      frame: projectedFrame([
        ...Kv(g_, BREADBOARD.width, BREADBOARD.height, BREADBOARD.depth),
        ...Kv(Nv, 58, 16, 31),
      ]),
    },
    multimeter: Jv,
    ...Object.fromEntries(
      Object.entries(basicExtents).map(([e, t]) => [
        e,
        {
          target: [0, 0, 0],
          zoom: 7.4,
          frame: projectedFrame(t),
        },
      ]),
    ),
    "ldr-meter": Qv,
    "night-light": Qv,
    comparator: Qv,
    schmitt: Qv,
    "night-set": Qv,
    "heat-alarm": Jv,
    hall: Jv,
    thermistor: Jv,
    reed: Jv,
    "transistor-control": Jv,
    "transistor-switch": Jv,
    "transistor-gain": Jv,
    "npn-pnp": Jv,
    darlington: Jv,
    "transistor-not": Jv,
    "push-button": Jv,
    "slide-switch": Jv,
    "and-or": Jv,
    "two-way": Jv,
    "cap-charge": Jv,
    "cap-fade": Jv,
    "cap-flash": Jv,
    flasher: Jv,
    "cap-pair": Jv,
    "cap-delay": Jv,
    "cap-smooth": Jv,
    "cap-code": Jv,
    "led-polarity": Jv,
    "led-colours": Jv,
    "led-burn": Jv,
    diode: Jv,
    rectifier: Jv,
    "led-series": Jv,
    resistor: Zv(`resistor`, Yv),
    "colour-code": {
      target: [0, 0, 0],
      zoom: 7.4,
      frame: projectedFrame(resistorExtents[`colour-code`]),
    },
    kirchhoff: {
      target: [0, 0, 0],
      zoom: 7.4,
      frame: projectedFrame(resistorExtents.kirchhoff),
    },
    "cap-tank": (() => {
      let e = projectedFrame(c_);
      let t = projectedFrame(l_);
      return {
        target: [0, 0, 0],
        zoom: 7.4,
        frame: e,
        frameFor: (n, r) => (r ? t : e),
      };
    })(),
    series: Zv(`series`),
    parallel: Zv(`parallel`),
    divider: Zv(`divider`, Xv),
    pot: Zv(`pot`),
    power: Zv(`power`),
    bridge: Zv(`bridge`),
  };
  for (let e of Object.keys(componentLayouts)) {
    let t = componentPresets[e] ?? Jv;
    let n = new Map();
    componentPresets[e] = {
      ...t,
      frameFor: (r) => {
        if (r.view === `board`) {
          return t.frame;
        }
        let i = JSON.stringify(r);
        if (!n.has(i)) {
          n.set(i, projectedFrame(layoutExtent(componentLayouts[e](r))));
        }
        return n.get(i);
      },
    };
  }
  return componentPresets;
}
export var viewPresets = createComponentPresets();
