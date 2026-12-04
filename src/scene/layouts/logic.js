import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, hh, wh } from "./builder.js";
import { om, pm } from "./component-adapters.js";
import { LOGIC_INPUT_RESISTANCE, setKnobAngle } from "./controls.js";
import { Mh } from "./switches.js";

var ig = (e, t) => ({
  key: `gate-plate|${t}`,
  build: () => om.gate(t),
  apply: (t) => {
    t.userData.tick = (n) => pm(t, !!n.plates?.[e]);
    t.userData.rest = () => pm(t, false);
  },
});
export var ag = (e = false) => ({
  key: `opamp-plate|${e ? `plus` : `minus`}`,
  build: () =>
    om.opamp({
      plusTop: e,
    }),
  apply: (e) => {
    e.userData.tick = (t) => pm(e, !!t.plates?.u1);
    e.userData.rest = () => pm(e, false);
  },
});
export var og = (e, t) => ({
  key: `trim-block|${e}`,
  build: () =>
    cg(
      om.trim(),
      `Knob (10 kΩ pot)`,
      `Turn it to set the voltage on its middle leg: from 0 V at one end to 3 V at the other.`,
    ),
  apply: (n, r) => setKnobAngle(n, r[e] ?? t),
  interact: {
    type: `knob`,
    param: e,
    min: 0,
    max: 100,
    sweep: 270,
  },
});
var sg = (e) => !!e;
var cg = (e, t, n) => {
  e.userData.part = {
    name: t,
    desc: n,
  };
  return e;
};
export var lg = hh * 90;
export function ug(e, t, n, r, i, a = []) {
  let o = [...r.map((e) => B(e, H, n)), B(i, H, n), ...a.map((e) => B(i, H, e))];
  let s = o.length;
  let c = [];
  c[s - 1] = [...e.wire(`w-minus`, U.black, o[s - 1], [[i, t.minus.z]], t.minus), ...t.inside];
  for (let t = s - 2; t >= 0; t--) {
    c[t] = [...e.wire(`w-minus-${t}`, U.black, o[t], [], o[t + 1]), ...c[t + 1]];
  }
  return {
    at: o,
    back: c,
  };
}
function dg(e, t, n, r, i, a) {
  let o = e.part(`r1`, `resistor`, V(n, r), Ch(220));
  let s = e.part(`led-red`, `led`, V(n + 26, r), wh(`red`));
  e.flow(
    `led`,
    e.wire(`w-out`, U.green, t, [], o.t(`a`)),
    o.path(`a`, `b`),
    e.wire(`w-r-led`, U.green, o.t(`b`), [], s.t(`a`)),
    s.path(`a`, `b`),
    e.wire(`w-led-back`, U.green, s.t(`b`), [], i),
    a,
  );
}
function fg(e, t, n, r, i) {
  let a = B(i, H, n.z);
  e.wire(`w-${t}`, U.yellow, n, [], a);
  e.wire(`w-${t}-a`, U.yellow, a, [[i, r.t(`a`).z]], r.t(`a`));
  e.wire(`w-${t}-b`, U.yellow, a, [[i, r.t(`b`).z]], r.t(`b`));
}
function pg(e, t, n) {
  let r = (e, t) => ({
    id: e,
    kind: `slide`,
    spec: Mh(t, sg),
  });
  return mg(e, t, r(`s1`, `a`), r(`s2`, `b`), {
    plus: `r`,
    minus: `l`,
    gap: 12,
    ...n,
  });
}
export function mg(e, t, n, r, { right: i, sx: a, outZ: o = -16, plus: s, minus: c, gap: l = 12 }) {
  let u = t - l;
  let d = e.supply(3, V(a, -50));
  let f = e.part(n.id, n.kind, V(t, -32), n.spec, lg);
  let p = e.part(r.id, r.kind, V(t, 0), r.spec, lg);
  let m = t - 26;
  let h = B(t, H, -50);
  let ee = e.wire(`w-plus`, U.red, d.plus, [], h);
  let te = [...ee, ...e.wire(`w-plus-a`, U.red, h, [], f.t(s))];
  let ne = [
    ...ee,
    ...e.wire(
      `w-plus-b`,
      U.red,
      h,
      [
        [m, -50],
        [m, -9.5],
      ],
      p.t(s),
    ),
  ];
  let { at: g, back: re } = ug(e, d, 18, [u, t], i, [o]);
  let ie = e.wire(
    `w-minus-a`,
    U.black,
    f.t(c),
    [
      [u, f.t(c).z],
      [u, -12.5],
      [u, -9.5, 3.2],
      [u, -6.5],
    ],
    g[0],
  );
  let ae = e.wire(`w-minus-b`, U.black, p.t(c), [], g[1]);
  return {
    s: d,
    A: f,
    B: p,
    jL: g[3],
    back: re[3],
    plusA: te,
    plusB: ne,
    wayA: [...ie, ...re[0]],
    wayB: [...ae, ...re[1]],
  };
}
function hg(e, t, n, r, i, a, { right: o, sx: s, plus: c = `r`, minus: l = `l` }) {
  let u = n - 30;
  let d = e.supply(3, V(s, u));
  let f = e.part(r, i, V(t, n), a, lg);
  let p = e.wire(`w-plus`, U.red, d.plus, [[t, u]], f.t(c));
  let { at: m, back: h } = ug(e, d, 18, [t], o, [n]);
  let ee = e.wire(`w-minus-a`, U.black, f.t(l), [], m[0]);
  return {
    s: d,
    A: f,
    jL: m[2],
    back: h[2],
    way: [...p, ...f.path(c, l), ...ee, ...h[0]],
  };
}
var gg = (e, t, n, r) => hg(e, t, n, `s1`, `slide`, Mh(`a`, sg), r);
function _g(e) {
  let t = new CircuitBuilder();
  let {
    A: n,
    B: r,
    jL: i,
    back: a,
  } = pg(t, -44, {
    right: 78,
    sx: 14,
  });
  let o = t.part(`u1`, `gate`, V(0, -16), ig(`u1`, e));
  t.wire(
    `w-to-a`,
    U.yellow,
    n.t(`m`),
    [
      [-26, n.t(`m`).z],
      [-26, o.t(`a`).z],
    ],
    o.t(`a`),
  );
  t.wire(
    `w-to-b`,
    U.yellow,
    r.t(`m`),
    [
      [-26, r.t(`m`).z],
      [-26, o.t(`b`).z],
    ],
    o.t(`b`),
  );
  dg(t, o.t(`y`), 36, -16, i, a);
  return t.done();
}
export var logicLayouts = {
  "logic-levels": () => {
    let e = new CircuitBuilder();
    let {
      A: t,
      jL: n,
      back: r,
      way: i,
    } = hg(e, -44, -16, `pot`, `trim`, og(`vin`, 40), {
      right: 78,
      sx: 14,
      plus: `b`,
      minus: `a`,
    });
    let a = e.part(`u1`, `gate`, V(0, -16), ig(`u1`, `and`));
    e.flow(`pot`, i);
    fg(e, `in`, t.t(`w`), a, -26);
    dg(e, a.t(`y`), 36, -16, n, r);
    return e.done();
  },
  gates: (e) => {
    if (e.gate !== `not`) {
      return _g(e.gate ?? `and`);
    }
    let t = new CircuitBuilder();
    let {
      A: n,
      jL: r,
      back: i,
    } = gg(t, -44, -16, {
      right: 78,
      sx: 14,
    });
    let a = t.part(`u1`, `notgate`, V(0, -16), ig(`u1`, `not`));
    t.wire(`w-to-a`, U.yellow, n.t(`m`), [], a.t(`a`));
    dg(t, a.t(`y`), 36, -16, r, i);
    return t.done();
  },
  nand: (e) => {
    let t = e.build ?? `nand`;
    if (t === `nand`) {
      return _g(`nand`);
    }
    let n = new CircuitBuilder();
    if (t === `not`) {
      let {
        A: e,
        jL: t,
        back: r,
      } = gg(n, -44, -16, {
        right: 78,
        sx: 14,
      });
      let i = n.part(`u1`, `gate`, V(0, -16), ig(`u1`, `nand`));
      fg(n, `in`, e.t(`m`), i, -26);
      dg(n, i.t(`y`), 36, -16, t, r);
    } else if (t === `and`) {
      let {
        A: e,
        B: t,
        jL: r,
        back: i,
      } = pg(n, -50, {
        right: 106,
        sx: 12,
      });
      let a = n.part(`u1`, `gate`, V(-10, -16), ig(`u1`, `nand`));
      let o = n.part(`u2`, `gate`, V(32, -16), ig(`u2`, `nand`));
      n.wire(
        `w-to-a`,
        U.yellow,
        e.t(`m`),
        [
          [-32, e.t(`m`).z],
          [-32, a.t(`a`).z],
        ],
        a.t(`a`),
      );
      n.wire(
        `w-to-b`,
        U.yellow,
        t.t(`m`),
        [
          [-32, t.t(`m`).z],
          [-32, a.t(`b`).z],
        ],
        a.t(`b`),
      );
      fg(n, `between`, a.t(`y`), o, 13);
      dg(n, o.t(`y`), 66, -16, r, i);
    } else {
      let {
        A: e,
        B: t,
        jL: r,
        back: i,
      } = pg(n, -50, {
        right: 110,
        sx: 44,
      });
      let a = n.part(`u1`, `gate`, V(-6, -32), ig(`u1`, `nand`));
      let o = n.part(`u2`, `gate`, V(-6, 0), ig(`u2`, `nand`));
      let s = n.part(`u3`, `gate`, V(36, -16), ig(`u3`, `nand`));
      fg(n, `a`, e.t(`m`), a, -30);
      fg(n, `b`, t.t(`m`), o, -30);
      n.wire(
        `w-a-out`,
        U.yellow,
        a.t(`y`),
        [
          [16, a.t(`y`).z],
          [16, s.t(`a`).z],
        ],
        s.t(`a`),
      );
      n.wire(
        `w-b-out`,
        U.yellow,
        o.t(`y`),
        [
          [16, o.t(`y`).z],
          [16, s.t(`b`).z],
        ],
        s.t(`b`),
      );
      dg(n, s.t(`y`), 70, -16, r, i);
    }
    return n.done();
  },
  latch: () => {
    let e = new CircuitBuilder();
    let t = e.part(`u1`, `gate`, V(8, -34), ig(`u1`, `nand`));
    let n = e.part(`u2`, `gate`, V(8, 6), ig(`u2`, `nand`));
    let r = e.part(`r2`, `resistor`, V(-36, -54), Ch(10000), lg);
    let i = e.part(
      `set`,
      `button`,
      V(-36, -22),
      {
        key: `button-block|set`,
        build: () =>
          cg(
            om.button(`#3fae6a`),
            `Set button`,
            `Press it to set the latch: its output goes to 1, and stays there.`,
          ),
        interact: {
          type: `press`,
          input: `set`,
        },
      },
      lg,
    );
    let a = e.part(`r3`, `resistor`, V(-64, -6), Ch(10000), lg);
    let o = e.part(
      `reset`,
      `button`,
      V(-64, 26),
      {
        key: `button-block|reset`,
        build: () =>
          cg(
            om.button(`#e3604b`),
            `Reset button`,
            `Press it to reset the latch: its output goes back to 0, and stays there.`,
          ),
        interact: {
          type: `press`,
          input: `reset`,
        },
      },
      lg,
    );
    let s = e.supply(3, V(8, -66));
    let c = B(-36, H, -66);
    let l = B(-82, H, a.t(`b`).z);
    let u = e.wire(`w-plus`, U.red, s.plus, [], c);
    let d = e.wire(`w-plus-2`, U.red, c, [[-82, -66]], l);
    let f = e.wire(`w-plus-set`, U.red, c, [], r.t(`b`));
    let p = e.wire(`w-plus-reset`, U.red, l, [], a.t(`b`));
    let { at: m, back: h } = ug(e, s, 44, [-64, -36], 96, [-34]);
    let ee = B(-36, H, t.t(`a`).z);
    let te = e.wire(`w-set-node`, U.yellow, r.t(`a`), [], ee);
    e.wire(`w-set-in`, U.yellow, ee, [], t.t(`a`));
    let ne = e.wire(`w-set-button`, U.yellow, ee, [], i.t(`b`));
    let g = B(-64, H, n.t(`b`).z);
    let re = e.wire(`w-reset-node`, U.yellow, a.t(`a`), [], g);
    e.wire(`w-reset-in`, U.yellow, g, [], n.t(`b`));
    let ie = e.wire(`w-reset-button`, U.yellow, g, [], o.t(`b`));
    let ae = g.z;
    let oe = e.wire(
      `w-set-minus`,
      U.black,
      i.t(`a`),
      [
        [-36, ae - 3],
        [-36, ae, 3.2],
        [-36, ae + 3],
      ],
      m[1],
    );
    let se = e.wire(`w-reset-minus`, U.black, o.t(`a`), [], m[0]);
    e.flow(`set`, u, f, r.path(`b`, `a`), te, ne, i.path(`b`, `a`), oe, h[1]);
    e.flow(`reset`, u, d, p, a.path(`b`, `a`), re, ie, o.path(`b`, `a`), se, h[0]);
    let ce = t.t(`y`);
    let le = B(32, H, ce.z);
    e.wire(`w-q`, U.blue, ce, [], le);
    e.wire(
      `w-q-down`,
      U.blue,
      le,
      [
        [32, -14],
        [-14, -14],
        [-14, n.t(`a`).z],
      ],
      n.t(`a`),
    );
    e.wire(
      `w-not-q`,
      U.blue,
      n.t(`y`),
      [
        [38, n.t(`y`).z],
        [38, -20],
        [35, -20],
        [32, -20, 3.2],
        [29, -20],
        [-18, -20],
        [-18, t.t(`b`).z],
      ],
      t.t(`b`),
    );
    let ue = e.part(`r1`, `resistor`, V(54, -34), Ch(220));
    let de = e.part(`led-red`, `led`, V(80, -34), wh(`red`));
    e.flow(
      `led`,
      e.wire(`w-out`, U.green, le, [], ue.t(`a`)),
      ue.path(`a`, `b`),
      e.wire(`w-r-led`, U.green, ue.t(`b`), [], de.t(`a`)),
      de.path(`a`, `b`),
      e.wire(`w-led-back`, U.green, de.t(`b`), [], m[3]),
      h[3],
    );
    return e.done();
  },
};
