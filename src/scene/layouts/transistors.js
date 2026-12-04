import { createMountedPotentiometer } from "../components/bench-parts.js";
import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, hh, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { pushButtonSpec } from "./controls.js";

export var Ph = (e = `BC547`) => ({
  key: `npn-block|${e}`,
  build: () => om.npn(e),
});
var Fh = () => ({
  key: `npn-block|BC557|pnp`,
  build: () =>
    om.npn(`BC557`, {
      pnp: true,
    }),
});
export var Ih = -14;
export function Lh(e, t, n, { jx: r = -32, turned: i = false } = {}) {
  let a = e.battery(t, V(0, n), i ? Math.PI : 0);
  let o = B(r, H, n);
  return {
    ...a,
    j: o,
    toJ: i ? e.wire(`w-minus`, U.black, a.minus, [], o) : e.wire(`w-plus`, U.red, a.plus, [], o),
  };
}
var Rh = (e) => e.map((e) => [...e].reverse()).reverse();
export function zh(e, t, n, { joint: r, left: i = -50, pnp: a = false } = {}) {
  let o = e.part(`r1`, `resistor`, V(-32, Ih), Ch(220));
  let s = e.part(
    `led-red`,
    `led`,
    V(-6, Ih),
    wh(`red`, {
      flip: a,
    }),
  );
  let c = [
    t.toJ,
    e.wire(
      `w-1`,
      a ? U.black : U.red,
      t.j,
      [
        [i, t.j.z],
        [i, Ih],
      ],
      o.t(`a`),
    ),
    o.path(`a`, `b`),
    e.wire(`w-2`, U.green, o.t(`b`), [], s.t(`a`)),
    s.path(`a`, `b`),
  ];
  if (r) {
    c.push(e.wire(`w-3`, U.green, s.t(`b`), [], r), e.wire(`w-3b`, U.green, r, [], n.t(`c`)));
  } else {
    c.push(e.wire(`w-3`, U.green, s.t(`b`), [], n.t(`c`)));
  }
  return c;
}
function Bh(
  e,
  t,
  n,
  { via: r, viaAt: i = V(-24, 3), rb: a, rbAt: o = V(6, 3), into: s, side: c = -42, pnp: l = false },
) {
  let u = [];
  let d = t.j;
  let f = [
    [t.j.x, i.z + 16],
    [c, i.z + 16],
    [c, i.z],
  ];
  if (r) {
    let t = e.part(r.id, r.kind, i, r.spec);
    u.push(e.wire(`w-base-in`, l ? U.black : U.red, d, f, t.t(`a`)), t.path(`a`, `b`));
    d = t.t(`b`);
    f = [];
  }
  let p = e.part(`rb`, `resistor`, o, Ch(a));
  let m = n.t(`b`);
  u.push(
    e.wire(`w-rb`, r ? U.green : U.red, d, f, p.t(`a`)),
    p.path(`a`, `b`),
    e.wire(`w-base`, U.green, p.t(`b`), s ?? [[m.x, o.z]], m),
  );
  if (l) {
    return [n.path(`e`, `b`), ...Rh(u)];
  } else {
    return [...u, n.path(`b`, `e`)];
  }
}
function Vh({ via: e, rb: t }) {
  let n = new CircuitBuilder();
  let r = Lh(n, 3, 24);
  let i = n.part(`t1`, `npn`, V(22, Ih), Ph());
  n.flow(
    `main`,
    ...zh(n, r, i),
    i.path(`c`, `e`),
    n.wire(
      `w-4`,
      U.green,
      i.t(`e`),
      [
        [44, Ih],
        [44, r.minus.z],
      ],
      r.minus,
    ),
    r.inside,
  );
  n.flow(
    `base`,
    ...Bh(
      n,
      r,
      i,
      e
        ? {
            via: e,
            rb: t,
          }
        : {
            rb: t,
            rbAt: V(-20, 3),
          },
    ),
  );
  return n.done();
}
var Hh = (e) => ({
  key: `pot-block|${e}`,
  build: () =>
    createMountedPotentiometer({
      ohms: e,
    }),
  interact: {
    type: `knob`,
    param: `pot`,
    min: 0,
    max: 100,
    sweep: 270,
  },
  apply: (e, t) => {
    e.userData.knob.rotation.y = -(((t.pot ?? 50) / 100) * 270 - 135) * hh;
  },
});
var Uh = () => ({
  id: `button`,
  kind: `button`,
  spec: pushButtonSpec(),
});
export var Wh = (e) => ({
  key: `pot-block|rgb-${e}`,
  build: () =>
    createMountedPotentiometer({
      ohms: `10 kΩ`,
    }),
  interact: {
    type: `knob`,
    param: e,
    min: 0,
    max: 100,
    sweep: 270,
  },
  apply: (t, n) => {
    t.userData.knob.rotation.y = -(((n[e] ?? 50) / 100) * 270 - 135) * hh;
  },
});
function Gh() {
  let e = new CircuitBuilder();
  let t = Lh(e, 3, 24, {
    turned: true,
  });
  let n = e.part(`t1`, `npn`, V(22, Ih), Fh());
  let r = zh(e, t, n, {
    pnp: true,
  });
  e.flow(
    `main`,
    e.wire(
      `w-4`,
      U.red,
      t.plus,
      [
        [44, t.plus.z],
        [44, Ih],
      ],
      n.t(`e`),
    ),
    n.path(`e`, `c`),
    ...Rh(r),
    t.inside,
  );
  e.flow(
    `base`,
    ...Bh(e, t, n, {
      via: Uh(),
      rb: 47000,
      pnp: true,
    }),
  );
  return e.done();
}
export var transistorLayouts = {
  "transistor-control": () => {
    let e = new CircuitBuilder();
    let t = Lh(e, 3, 32, {
      jx: -38.1,
    });
    let n = e.part(`t1`, `npn`, V(22, Ih), Ph());
    e.flow(
      `main`,
      ...zh(e, t, n),
      n.path(`c`, `e`),
      e.wire(
        `w-4`,
        U.green,
        n.t(`e`),
        [
          [44, Ih],
          [44, t.minus.z],
        ],
        t.minus,
      ),
      t.inside,
    );
    let r = e.part(`pot`, `pot`, V(-26.5, 10), Hh(`1 MΩ`));
    let i = e.part(`rb`, `resistor`, V(4, 15), Ch(100000));
    let a = n.t(`b`);
    e.flow(
      `base`,
      e.wire(`w-base-in`, U.red, t.j, [], r.t(`a`)),
      r.path(`a`, `b`),
      e.wire(`w-rb`, U.green, r.t(`b`), [], i.t(`a`)),
      i.path(`a`, `b`),
      e.wire(`w-base`, U.green, i.t(`b`), [[a.x, 15]], a),
      n.path(`b`, `e`),
    );
    return e.done();
  },
  "transistor-switch": () =>
    Vh({
      via: Uh(),
      rb: 47000,
    }),
  "npn-pnp": (e) =>
    e.kind === `pnp`
      ? Gh()
      : Vh({
          via: Uh(),
          rb: 47000,
        }),
  "transistor-gain": (e) =>
    Vh({
      rb: e.rb,
    }),
  darlington: (e) => {
    let t = e.pair === `two`;
    let n = new CircuitBuilder();
    let r = Lh(n, 4.5, 28);
    let i = {
      via: {
        id: `touch`,
        kind: `touch`,
        spec: {
          key: `touch-block`,
          build: om.touch,
          interact: {
            type: `press`,
            input: `button`,
          },
        },
      },
      viaAt: V(-31, 4),
      rb: 1000,
      rbAt: V(-2, 4),
      side: -48,
    };
    if (!t) {
      let e = n.part(`t1`, `npn`, V(22, Ih), Ph());
      n.flow(
        `main`,
        ...zh(n, r, e, {
          left: -56,
        }),
        e.path(`c`, `e`),
        n.wire(
          `w-4`,
          U.green,
          e.t(`e`),
          [
            [56, Ih],
            [56, r.minus.z],
          ],
          r.minus,
        ),
        r.inside,
      );
      n.flow(`base`, ...Bh(n, r, e, i));
      return n.done();
    }
    let a = n.part(`t2`, `npn`, V(22, Ih), Ph());
    let o = n.part(`t1`, `npn`, V(32, 6), Ph());
    let s = B(6.5, H, Ih);
    n.flow(
      `main`,
      ...zh(n, r, a, {
        joint: s,
        left: -56,
      }),
      a.path(`c`, `e`),
      n.wire(
        `w-4`,
        U.green,
        a.t(`e`),
        [
          [56, Ih],
          [56, r.minus.z],
        ],
        r.minus,
      ),
      r.inside,
    );
    let c = o.t(`c`);
    let l = o.t(`e`);
    let u = a.t(`b`);
    n.flow(
      `mid`,
      n.wire(
        `w-c`,
        U.yellow,
        s,
        [
          [6.5, -4],
          [16, -4],
          [16, c.z],
        ],
        c,
      ),
      o.path(`c`, `e`),
      n.wire(
        `w-e`,
        U.yellow,
        l,
        [
          [48, l.z],
          [48, u.z + 5.8],
          [u.x, u.z + 5.8],
        ],
        u,
      ),
      a.path(`b`, `e`),
    );
    let d = o.t(`b`);
    n.flow(
      `base`,
      ...Bh(n, r, o, {
        ...i,
        into: [
          [11.5, 4],
          [11.5, 17],
          [d.x, 17],
        ],
      }),
    );
    return n.done();
  },
  "transistor-not": () => {
    let e = new CircuitBuilder();
    let t = Lh(e, 3, 24);
    let n = e.part(`r1`, `resistor`, V(-32, Ih), Ch(220));
    let r = e.part(`t1`, `npn`, V(10, Ih), Ph());
    let i = e.part(`led-red`, `led`, V(10, -36), wh(`red`));
    let a = B(-12, H, Ih);
    let o = B(32, H, Ih);
    let s = e.wire(`w-back`, U.green, o, [[32, t.minus.z]], t.minus);
    e.flow(
      `in`,
      t.toJ,
      e.wire(
        `w-1`,
        U.red,
        t.j,
        [
          [-50, t.j.z],
          [-50, Ih],
        ],
        n.t(`a`),
      ),
      n.path(`a`, `b`),
      e.wire(`w-2`, U.green, n.t(`b`), [], a),
    );
    e.flow(
      `led`,
      e.wire(`w-led`, U.green, a, [[-12, -36]], i.t(`a`)),
      i.path(`a`, `b`),
      e.wire(`w-led-out`, U.green, i.t(`b`), [[32, -36]], o),
      s,
      t.inside,
    );
    e.flow(
      `tr`,
      e.wire(`w-c`, U.green, a, [], r.t(`c`)),
      r.path(`c`, `e`),
      e.wire(`w-e`, U.green, r.t(`e`), [], o),
      s,
      t.inside,
    );
    let c = e.part(`button`, `button`, V(-26, 3), pushButtonSpec());
    let l = e.part(`rb`, `resistor`, V(8, 3), Ch(47000));
    let u = r.t(`b`);
    e.flow(
      `base`,
      e.wire(
        `w-base-in`,
        U.red,
        t.j,
        [
          [t.j.x, 19],
          [-44, 19],
          [-44, 3],
        ],
        c.t(`a`),
      ),
      c.path(`a`, `b`),
      e.wire(`w-rb`, U.green, c.t(`b`), [], l.t(`a`)),
      l.path(`a`, `b`),
      e.wire(
        `w-base`,
        U.green,
        l.t(`b`),
        [
          [21.5, 3],
          [21.5, -3],
          [u.x, -3],
        ],
        u,
      ),
      r.path(`b`, `e`),
    );
    return e.done();
  },
};
