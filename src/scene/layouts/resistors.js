import { Vector3 } from "three";
import { ledColours } from "../../electronics.js";
import {
  Ju,
  createBenchBattery,
  createMountedLed,
  createMountedPotentiometer,
  createMountedResistor,
  qu,
  vd,
} from "../components/bench-parts.js";
import { setResistorHeat } from "../components/discrete.js";
import { createBenchMeter, createLead, tu } from "../components/meter.js";
import { B, G, H, Qd, U, V, W, Zd, ef, lp, rf } from "./basics.js";
import { Cm, bm, wm } from "./component-adapters.js";
import { Hp, Up } from "./resistor-bands.js";

var Em = Math.PI / 180;
var Dm = V(0, 16);
var Om = (e = 0) => ({
  key: `big-battery|3|${e}`,
  build: () =>
    createBenchBattery(3, {
      turned: e !== 0,
    }),
  at: Dm,
  rot: [0, e, 0],
  interact: {
    type: `switch`,
  },
});
var km = (e, t, n = 0) => ({
  key: `resistor-block|${e}`,
  build: () => createMountedResistor(e),
  at: t,
  rot: [0, n, 0],
});
var Am = (e) => ({
  key: `led-holder|red`,
  build: () => createMountedLed(ledColours.red),
  at: e,
});
var jm = [qu.resistor.a, B(-7.4, 11.8, 0), B(7.4, 11.8, 0), qu.resistor.b];
var Mm = [qu.led.a, B(-2.54, 4, 0), B(-2.54, 18, 0), B(2.54, 18, 0), B(2.54, 4, 0), qu.led.b];
var Nm = [
  qu.pot.a,
  B(-3.8, 4.2, 5),
  B(-3.8, 4.2, -2),
  B(-3.8, 9, -2),
  B(0, 9, -2),
  B(0, 4.2, -2),
  B(0, 4.2, 5),
  qu.pot.b,
];
function Pm(e, { out: t, back: n }) {
  let r = W(`battery`, `plus`, Dm);
  let i = W(`battery`, `minus`, Dm);
  let a = {
    battery: Om(),
  };
  let o = [];
  let s = [];
  let c = r;
  let l = t;
  e.forEach((e, t) => {
    a[e.id] = e.spec;
    let n = G(c, l, W(e.kind, `a`, e.at));
    o.push(Zd(`w-${t}`, t === 0 ? U.red : U.green, n));
    s.push(...Qd(n), ...ef(e.path, e.at));
    c = W(e.kind, `b`, e.at);
    l = [];
  });
  let u = G(c, n, i);
  o.push(Zd(`w-${e.length}`, U.green, u));
  s.push(...Qd(u), ...ef(rf, Dm));
  return {
    bench: false,
    place: a,
    wires: o,
    flows: [
      {
        current: `main`,
        points: s,
      },
    ],
  };
}
function Fm(e) {
  let t = V(-16, -12);
  let n = V(22, -20);
  let r = W(`battery`, `plus`, Dm);
  let i = W(`battery`, `minus`, Dm);
  let a = bm.terms.a.clone().add(n);
  let o = bm.terms.b.clone().add(n);
  let s = G(
    r,
    [
      [-35, 16],
      [-35, -12],
    ],
    W(`resistor`, `a`, t),
  );
  let c = G(W(`resistor`, `b`, t), [], a);
  let l = G(
    o,
    [
      [42, o.z],
      [42, 16],
    ],
    i,
  );
  return {
    bench: false,
    place: {
      battery: Om(),
      r1: {
        key: `resistor-block|${e.ohms}|1W`,
        build: () =>
          createMountedResistor(e.ohms, {
            watts: 1,
          }),
        at: t,
      },
      motor: {
        key: `motor-block`,
        build: Cm,
        at: n,
      },
    },
    wires: [Zd(`w-0`, U.red, s), Zd(`w-1`, U.green, c), Zd(`w-2`, U.green, l)],
    flows: [
      {
        current: `main`,
        points: [
          ...Qd(s),
          ...ef(jm, t),
          ...Qd(c),
          ...wm.map((e) => e.clone().add(n)),
          ...Qd(l),
          ...ef(rf, Dm),
        ],
      },
    ],
  };
}
function Im(e) {
  let t = V(-24, -12);
  let n = V(2, -12);
  let r = V(28, -12);
  return Pm(
    [
      {
        id: `r1`,
        spec: km(e.r1, t),
        kind: `resistor`,
        at: t,
        path: jm,
      },
      {
        id: `r2`,
        spec: km(e.r2, n),
        kind: `resistor`,
        at: n,
        path: jm,
      },
      {
        id: `led-red`,
        spec: Am(r),
        kind: `led`,
        at: r,
        path: Mm,
      },
    ],
    {
      out: [
        [-43, 16],
        [-43, -12],
      ],
      back: [
        [46, -12],
        [46, 16],
      ],
    },
  );
}
function Lm(e) {
  let t = V(-14, -26);
  let n = V(-14, -6);
  let r = V(24, -16);
  let i = W(`battery`, `plus`, Dm);
  let a = W(`battery`, `minus`, Dm);
  let o = B(-36, H, -6);
  let s = B(6, H, -16);
  let c = {
    left: G(i, [[-36, 16]], o),
    a1: G(o, [[-36, -26]], W(`resistor`, `a`, t)),
    a2: G(o, [], W(`resistor`, `a`, n)),
    b1: G(W(`resistor`, `b`, t), [[6, -26]], s),
    b2: G(W(`resistor`, `b`, n), [[6, -6]], s),
    mid: G(s, [], W(`led`, `a`, r)),
    back: G(
      W(`led`, `b`, r),
      [
        [42, -16],
        [42, 16],
      ],
      a,
    ),
  };
  let l = {
    left: U.red,
    a1: U.red,
    a2: U.red,
  };
  return {
    bench: false,
    place: {
      battery: Om(),
      r1: km(e.r1, t),
      r2: km(e.r2, n),
      "led-red": Am(r),
    },
    wires: Object.entries(c).map(([e, t]) => Zd(`w-${e}`, l[e] ?? U.green, t)),
    flows: [
      {
        current: `main`,
        points: Qd(c.left),
      },
      {
        current: `a`,
        points: [...Qd(c.a1), ...ef(jm, t), ...Qd(c.b1)],
      },
      {
        current: `b`,
        points: [...Qd(c.a2), ...ef(jm, n), ...Qd(c.b2)],
      },
      {
        current: `main`,
        points: [...Qd(c.mid), ...ef(Mm, r), ...Qd(c.back), ...ef(rf, Dm)],
      },
    ],
  };
}
var Rm = 1.3;
var zm = Em * 36;
var Bm = V(18, -8);
var Vm = V(-18, -8);
var Hm = V(20, -38);
var Um = V(-20, -38);
var Wm = (e) => ({
  key: `big-meter`,
  build: () => {
    let e = createBenchMeter();
    e.scale.setScalar(Rm);
    return e;
  },
  at: e,
  rot: [0, zm, 0],
});
var Gm = (t, n) =>
  tu[t]
    .clone()
    .multiplyScalar(Rm)
    .applyAxisAngle(new Vector3(0, 1, 0), zm)
    .add(n);
var Km = B(Math.sin(zm), 0, Math.cos(zm));
function qm(e, t) {
  let n = e
    .clone()
    .addScaledVector(Km, 4)
    .add(B(0, 3.4, 0));
  let r = B(t.x, H, t.z - 10);
  return [
    e,
    e.clone().add(B(0, 2, 0)),
    n,
    n
      .clone()
      .lerp(r, 0.45)
      .setY(H + 1.2),
    r,
    B(t.x, t.y + 3, t.z - 4.2),
    B(t.x, t.y + 1.4, t.z - 1),
    t.clone().add(B(0, 0.6, 0)),
  ];
}
function Jm(e) {
  let t = Math.PI;
  let n = W(`battery`, `plus`, Dm, t);
  let r = W(`battery`, `minus`, Dm, t);
  let i = W(`resistor`, `a`, Bm, t);
  let a = W(`resistor`, `b`, Bm, t);
  let o = W(`resistor`, `a`, Vm, t);
  let s = W(`resistor`, `b`, Vm, t);
  let c = G(
    n,
    [
      [40, 16],
      [40, -8],
    ],
    i,
  );
  let l = G(a, [], o);
  let u = G(
    s,
    [
      [-40, -8],
      [-40, 16],
    ],
    r,
  );
  let d = [
    [`meter-red`, Gm(`v`, Hm), i, `#d64a3a`],
    [`meter-black`, Gm(`com`, Hm), a, `#2a2d38`],
    [`meter2-red`, Gm(`v`, Um), o, `#d64a3a`],
    [`meter2-black`, Gm(`com`, Um), s, `#2a2d38`],
  ];
  return {
    bench: false,
    place: {
      battery: Om(t),
      r1: km(e.r1, Bm, t),
      r2: km(e.r2, Vm, t),
      meter: Wm(Hm),
      meter2: Wm(Um),
    },
    wires: [
      Zd(`w-red`, U.red, c),
      Zd(`w-mid`, U.green, l),
      Zd(`w-back`, U.green, u),
      ...d.map(([e, t, n, r]) => ({
        id: e,
        key: e,
        wire: true,
        build: () => createLead(qm(t, n), r, 0.6),
      })),
    ],
    flows: [
      {
        current: `main`,
        points: [...Qd(c), ...ef(jm, Bm, t), ...Qd(l), ...ef(jm, Vm, t), ...Qd(u), ...ef(rf, Dm, t)],
      },
    ],
  };
}
var Ym = (e) => {
  e.userData.tick = (t) => setResistorHeat(e, t.resHeat ?? 0);
};
function Xm(e) {
  let t = V(0, -12);
  let n = e.cells * 1.5;
  let r = W(`battery`, `plus`, Dm);
  let i = W(`battery`, `minus`, Dm);
  let a = G(
    r,
    [
      [-30, 16],
      [-30, -12],
    ],
    W(`resistor`, `a`, t),
  );
  let o = G(
    W(`resistor`, `b`, t),
    [
      [30, -12],
      [30, 16],
    ],
    i,
  );
  let s = e.watts >= 1;
  return {
    bench: false,
    place: {
      battery: {
        key: `big-battery|${n}|0`,
        build: () => createBenchBattery(n),
        at: Dm,
        rot: [0, 0, 0],
        interact: {
          type: `switch`,
        },
      },
      r1: {
        key: `resistor-block|${e.ohms}|${e.watts}|power`,
        build: () =>
          createMountedResistor(e.ohms, {
            watts: s ? 1 : `¼`,
            size: s ? 1.3 : 1,
          }),
        at: t,
        apply: Ym,
      },
    },
    wires: [Zd(`w-0`, U.red, a), Zd(`w-1`, U.green, o)],
    flows: [
      {
        current: `main`,
        points: [...Qd(a), ...ef(jm, t), ...Qd(o), ...ef(rf, Dm)],
      },
    ],
  };
}
var Zm = () => ({
  key: `pot-block`,
  build: createMountedPotentiometer,
  interact: {
    type: `knob`,
    param: `pot`,
    min: 0,
    max: 100,
    sweep: 270,
  },
  apply: (e, t) => {
    e.userData.knob.rotation.y = -(((t.pot ?? 50) / 100) * 270 - 135) * Em;
  },
});
var Qm = Em * 36;
var $m = Em * 43;
var eh = B(6, 0, -10);
var th = (e, t) => {
  let n = t / Math.sin($m);
  return V(eh.x + e * Math.cos(Qm) - n * Math.sin(Qm), eh.z - e * Math.sin(Qm) - n * Math.cos(Qm));
};
var nh = 38;
var rh = 27;
var ih = 1;
var ah = th(-44, -31);
var oh = -70;
var sh = [
  [-76, -39],
  [-76, 33],
  [0, 35],
  [46, 14],
  [44, -6],
  [0, -34],
].flatMap(([e, t]) => {
  let n = th(e, t);
  return [n, n.clone().setY(n.y + 12)];
});
var ch = [...sh, th(86, -34)];
function lh(t) {
  let n = th(0, rh);
  let r = th(0, -27);
  let i = th(-38, 0);
  let a = th(nh, 0);
  let o = th(0, 0);
  let s = (e, t) => {
    let n = t.clone().sub(e);
    return {
      at: e.clone().lerp(t, 0.5),
      yaw: Math.atan2(-n.z, n.x),
    };
  };
  let c = s(n, i);
  let l = s(i, r);
  let u = s(n, a);
  let d = s(a, r);
  let f = B(Math.sin(u.yaw), 0, Math.cos(u.yaw));
  let p = u.at.clone().addScaledVector(f, -5);
  let m = W(`resistor`, `a`, c.at, c.yaw);
  let h = W(`resistor`, `b`, c.at, c.yaw);
  let ee = W(`resistor`, `a`, l.at, l.yaw);
  let te = W(`resistor`, `b`, l.at, l.yaw);
  let ne = W(`pot`, `a`, p, u.yaw);
  let g = W(`pot`, `b`, p, u.yaw);
  let re = W(`resistor`, `a`, d.at, d.yaw);
  let ie = W(`resistor`, `b`, d.at, d.yaw);
  let ae = W(`joint`, `a`, i);
  let oe = W(`joint`, `a`, a);
  let se = {
    reachB: Ju,
  };
  let ce = {
    reachA: Ju,
  };
  let le = Qm;
  let ue = W(`battery`, `plus`, ah, le);
  let de = W(`battery`, `minus`, ah, le);
  let fe = th(oh, -31);
  let pe = th(oh, rh);
  let me = (e) => [e.x, e.z];
  let he = {
    plus: G(ue, [me(fe), me(pe)], n),
    r1: G(n, [], m),
    top: G(n, [], ne),
    a1: G(h, [], ae, se),
    a2: G(ae, [], ee, ce),
    b1: G(g, [], oe, se),
    b2: G(oe, [], re, ce),
    r2: G(te, [], r),
    rx: G(ie, [], r),
    minus: G(de, [], r),
  };
  let ge = {
    plus: U.red,
    r1: U.red,
    top: U.red,
  };
  let _ = th(0, -6);
  let _e = (t) =>
    tu[t]
      .clone()
      .multiplyScalar(ih)
      .applyAxisAngle(new Vector3(0, 1, 0), Qm)
      .add(_);
  let ve = B(Math.sin(Qm), 0, Math.cos(Qm));
  let ye = (e, t) => {
    let n = o.clone().sub(t).setY(0).normalize();
    let r = t.clone().sub(e).setY(0).normalize();
    let i = e
      .clone()
      .addScaledVector(ve, 3)
      .addScaledVector(r, 2)
      .add(B(0, 3.2, 0));
    let a = e
      .clone()
      .addScaledVector(ve, 5.5)
      .addScaledVector(r, 6)
      .setY(H + 1.2);
    let s = t
      .clone()
      .addScaledVector(n, 6.5)
      .setY(H + 1.2);
    return [
      e,
      e.clone().add(B(0, 2, 0)),
      i,
      a,
      s,
      t
        .clone()
        .addScaledVector(n, 2.4)
        .add(B(0, 2.6, 0)),
      t.clone().add(B(0, 0.6, 0)),
    ];
  };
  let v = [
    [`meter-red`, _e(`v`), oe, `#d64a3a`],
    [`meter-black`, _e(`com`), ae, `#2a2d38`],
  ];
  let be = (e) => e.slice().reverse();
  return {
    bench: false,
    place: {
      battery: {
        key: `big-battery|3|bridge`,
        build: () => createBenchBattery(3),
        at: ah,
        rot: [0, le, 0],
        interact: {
          type: `switch`,
        },
      },
      r1: km(1000, c.at, c.yaw),
      r2: km(1000, l.at, l.yaw),
      pot: {
        ...Zm(),
        at: p,
        rot: [0, u.yaw, 0],
      },
      rx: {
        ...km(t.rx, d.at, d.yaw),
        key: `resistor-block|${t.rx}|rx`,
      },
      "node-a": {
        key: `joint|a`,
        build: () =>
          vd(
            `Point A`,
            `Where R1 meets R2: the middle of the left divider, always at half the supply. The meter’s black lead is clamped here.`,
          ),
        at: i,
      },
      "node-b": {
        key: `joint|b`,
        build: () =>
          vd(
            `Point B`,
            `Where the pot meets the mystery resistor: the middle of the right divider. The meter’s red lead is clamped here.`,
          ),
        at: a,
      },
      meter: {
        key: `big-meter|bridge`,
        build: () => {
          let e = createBenchMeter();
          e.scale.setScalar(ih);
          return e;
        },
        at: _,
        rot: [0, Qm, 0],
      },
    },
    wires: [
      ...Object.entries(he).map(([e, t]) => Zd(`w-${e}`, ge[e] ?? U.green, t)),
      ...v.map(([e, t, n, r]) => ({
        id: e,
        key: e,
        wire: true,
        build: () => createLead(ye(t, n), r, 0.6),
      })),
    ],
    flows: [
      {
        current: `left`,
        points: [
          ...Qd(he.plus),
          ...Qd(he.r1),
          ...ef(jm, c.at, c.yaw),
          ...Qd(he.a1),
          ...Qd(he.a2),
          ...ef(jm, l.at, l.yaw),
          ...Qd(he.r2),
          ...be(Qd(he.minus)),
          ...ef(rf, ah, le),
        ],
      },
      {
        current: `right`,
        points: [
          ...Qd(he.top),
          ...ef(Nm, p, u.yaw),
          ...Qd(he.b1),
          ...Qd(he.b2),
          ...ef(jm, d.at, d.yaw),
          ...Qd(he.rx),
        ],
      },
    ],
  };
}
function uh(e) {
  let t = V(-24, -12);
  let n = V(12, -26);
  let r = V(12, 2);
  let i = W(`battery`, `plus`, Dm);
  let a = W(`battery`, `minus`, Dm);
  let o = B(-4, H, -12);
  let s = B(32, H, -12);
  let c = {
    in: G(
      i,
      [
        [-44, 16],
        [-44, -12],
      ],
      W(`resistor`, `a`, t),
    ),
    j1: G(W(`resistor`, `b`, t), [], o),
    a2: G(o, [[-4, -26]], W(`resistor`, `a`, n)),
    a3: G(o, [[-4, 2]], W(`resistor`, `a`, r)),
    b2: G(W(`resistor`, `b`, n), [[32, -26]], s),
    b3: G(W(`resistor`, `b`, r), [[32, 2]], s),
    out: G(
      s,
      [
        [44, -12],
        [44, 16],
      ],
      a,
    ),
  };
  return {
    bench: false,
    place: {
      battery: Om(),
      r1: km(e.r1, t),
      r2: km(e.r2, n),
      r3: km(e.r3, r),
    },
    wires: Object.entries(c).map(([e, t]) => Zd(`w-${e}`, e === `in` ? U.red : U.green, t)),
    flows: [
      {
        current: `main`,
        points: [...Qd(c.in), ...ef(jm, t), ...Qd(c.j1)],
      },
      {
        current: `a`,
        points: [...Qd(c.a2), ...ef(jm, n), ...Qd(c.b2)],
      },
      {
        current: `b`,
        points: [...Qd(c.a3), ...ef(jm, r), ...Qd(c.b3)],
      },
      {
        current: `main`,
        points: [...Qd(c.out), ...ef(rf, Dm)],
      },
    ],
  };
}
function dh() {
  let e = V(-25, -14);
  let t = V(4, -12);
  let n = V(29, -12);
  return Pm(
    [
      {
        id: `pot`,
        spec: {
          key: `pot-block`,
          build: createMountedPotentiometer,
          at: e,
          interact: {
            type: `knob`,
            param: `pot`,
            min: 0,
            max: 100,
            sweep: 270,
          },
          apply: (e, t) => {
            e.userData.knob.rotation.y = -(((t.pot ?? 50) / 100) * 270 - 135) * Em;
          },
        },
        kind: `pot`,
        at: e,
        path: Nm,
      },
      {
        id: `r1`,
        spec: km(220, t),
        kind: `resistor`,
        at: t,
        path: jm,
      },
      {
        id: `led-red`,
        spec: Am(n),
        kind: `led`,
        at: n,
        path: Mm,
      },
    ],
    {
      out: [
        [-46, 16],
        [-46, -9],
      ],
      back: [
        [46, -12],
        [46, 16],
      ],
    },
  );
}
export var resistorLayouts = {
  resistor: Fm,
  series: Im,
  parallel: Lm,
  divider: Jm,
  pot: dh,
  power: Xm,
  bridge: lh,
  kirchhoff: uh,
  "colour-code": Hp,
};
export var resistorFocusExtents = {
  bridge: ch,
};
export var resistorExtents = {
  resistor: lp(-38, 46, -46, 24, 44),
  series: lp(-46, 49, -18, 24, 32),
  parallel: lp(-40, 44, -32, 24, 32),
  divider: lp(-42, 42, -50, 24, 30),
  pot: lp(-48, 49, -28, 24, 32),
  power: lp(-36, 36, -24, 24, 30),
  bridge: sh,
  kirchhoff: lp(-46, 46, -36, 24, 30),
  "colour-code": Up,
};
