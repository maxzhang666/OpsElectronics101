import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { ag, lg, mg, og, ug } from "./logic.js";
import { qh } from "./sensors.js";

function yg(e, { rf: t = 0 } = {}) {
  let n = new CircuitBuilder();
  let r = n.supply(3, V(10, -60));
  let i = n.part(`u1`, `opamp`, V(10, -16), ag(false));
  let a = n.part(`r1`, `resistor`, V(-52, -40), Ch(10000), lg);
  let o = n.part(`r2`, `resistor`, V(-52, 0), Ch(10000), lg);
  let s = V(-24, -40);
  let c = n.part(
    `ldr`,
    `ldr`,
    s,
    {
      key: `ldr-block`,
      build: om.ldr,
    },
    lg,
  );
  let l = n.part(`rb`, `resistor`, V(-24, 0), Ch(100000), lg);
  let u = B(-52, H, -60);
  let d = B(-24, H, -60);
  let f = n.wire(`w-plus`, U.red, r.plus, [], d);
  let p = n.wire(`w-plus-ldr`, U.red, d, [], c.t(`b`));
  let m = n.wire(`w-plus-on`, U.red, d, [], u);
  let h = n.wire(`w-plus-r1`, U.red, u, [], a.t(`b`));
  let { at: ee, back: te } = ug(n, r, 22, [-52, -24], 92, [-16]);
  let ne = B(-52, H, -16);
  let g = B(-24, H, i.t(`m`).z);
  let re = n.wire(`w-ref-top`, U.green, a.t(`a`), [], ne);
  let ie = n.wire(`w-ref-bottom`, U.green, ne, [], o.t(`b`));
  let ae = B(-12, H, i.t(`p`).z);
  n.wire(
    `w-ref-in`,
    U.yellow,
    ne,
    [
      [-28, -16],
      [-24, -16, 3.2],
      [-20, -16],
      [-12, -16],
    ],
    ae,
  );
  n.wire(`w-p`, U.yellow, ae, [], i.t(`p`));
  let oe = n.wire(`w-ldr-mid`, U.green, c.t(`a`), [], g);
  let se = n.wire(`w-ldr-bottom`, U.green, g, [], l.t(`b`));
  n.wire(`w-m`, U.yellow, g, [], i.t(`m`));
  n.flow(
    `ref`,
    f,
    m,
    h,
    a.path(`b`, `a`),
    re,
    ie,
    o.path(`b`, `a`),
    n.wire(`w-r2-minus`, U.black, o.t(`a`), [], ee[0]),
    te[0],
  );
  n.flow(
    `ldr`,
    f,
    p,
    c.path(`b`, `a`),
    oe,
    se,
    l.path(`b`, `a`),
    n.wire(`w-rb-minus`, U.black, l.t(`a`), [], ee[1]),
    te[1],
  );
  let ce = B(34, H, i.t(`out`).z);
  let le = n.part(`r3`, `resistor`, V(50, -16), Ch(220));
  let ue = n.part(`led-red`, `led`, V(76, -16), wh(`red`));
  n.flow(
    `main`,
    n.wire(`w-out`, U.green, i.t(`out`), [], ce),
    n.wire(`w-out-r`, U.green, ce, [], le.t(`a`)),
    le.path(`a`, `b`),
    n.wire(`w-r-led`, U.green, le.t(`b`), [], ue.t(`a`)),
    ue.path(`a`, `b`),
    n.wire(`w-led-back`, U.green, ue.t(`b`), [], ee[3]),
    te[3],
  );
  if (t) {
    let e = n.part(`rf`, `resistor`, V(12, 10), Ch(t));
    n.flow(
      `fb`,
      n.wire(`w-rf-in`, U.yellow, ce, [[34, 10]], e.t(`b`)),
      e.path(`b`, `a`),
      n.wire(`w-rf-out`, U.yellow, e.t(`a`), [[-12, 10]], ae),
    );
  }
  n.place.lamp = qh(V(-36, -86), s);
  return n.done();
}
export var opampLayouts = {
  "opamp-compare": () => {
    let e = new CircuitBuilder();
    let t = (e, t, n) => ({
      id: e,
      kind: `trim`,
      spec: {
        ...og(t, n),
        key: `trim-block|${t}`,
      },
    });
    let n = mg(e, -46, t(`pot-b`, `vb`, 40), t(`pot-a`, `va`, 60), {
      right: 85,
      sx: 6,
      plus: `b`,
      minus: `a`,
      gap: 19,
    });
    let r = e.part(`u1`, `opamp`, V(6, -16), ag(false));
    e.wire(
      `w-in-minus`,
      U.yellow,
      n.A.t(`w`),
      [
        [-24, n.A.t(`w`).z],
        [-24, r.t(`m`).z],
      ],
      r.t(`m`),
    );
    e.wire(
      `w-in-plus`,
      U.green,
      n.B.t(`w`),
      [
        [-24, n.B.t(`w`).z],
        [-24, r.t(`p`).z],
      ],
      r.t(`p`),
    );
    e.flow(`pb`, n.plusA, n.A.path(`b`, `a`), n.wayA);
    e.flow(`pa`, n.plusB, n.B.path(`b`, `a`), n.wayB);
    let i = e.part(`r1`, `resistor`, V(44, -16), Ch(220));
    let a = e.part(`led-red`, `led`, V(70, -16), wh(`red`));
    e.flow(
      `main`,
      e.wire(`w-out`, U.green, r.t(`out`), [], i.t(`a`)),
      i.path(`a`, `b`),
      e.wire(`w-r-led`, U.green, i.t(`b`), [], a.t(`a`)),
      a.path(`a`, `b`),
      e.wire(`w-led-back`, U.green, a.t(`b`), [], n.jL),
      n.back,
    );
    return e.done();
  },
  comparator: (e) => yg(e),
  schmitt: (e) =>
    yg(e, {
      rf: e.rf,
    }),
  follower: (e) => {
    let t = new CircuitBuilder();
    let n = t.supply(3, V(4, -60));
    let r = t.part(`r1`, `resistor`, V(-52, -40), Ch(10000), lg);
    let i = t.part(`r2`, `resistor`, V(-52, 0), Ch(10000), lg);
    let a = t.part(`rl`, `resistor`, V(52, -14), Ch(e.rl ?? 4700));
    let { at: o, back: s } = ug(t, n, 22, [-52], 68, [-14]);
    let c = B(-52, H, -20);
    t.flow(
      `top`,
      t.wire(`w-plus`, U.red, n.plus, [[-52, -60]], r.t(`b`)),
      r.path(`b`, `a`),
      t.wire(`w-top-mid`, U.green, r.t(`a`), [], c),
    );
    t.flow(
      `bottom`,
      t.wire(`w-mid-bottom`, U.green, c, [], i.t(`b`)),
      i.path(`b`, `a`),
      t.wire(`w-r2-minus`, U.black, i.t(`a`), [], o[0]),
      s[0],
    );
    let l = [a.path(`a`, `b`), t.wire(`w-load-back`, U.green, a.t(`b`), [], o[2]), s[2]];
    if (e.buffer !== `without`) {
      let e = t.part(`u1`, `opampPlus`, V(4, -14), ag(true));
      t.wire(`w-in`, U.yellow, c, [], e.t(`p`));
      let n = B(30, H, e.t(`out`).z);
      t.wire(
        `w-back`,
        U.yellow,
        n,
        [
          [30, 4],
          [-22, 4],
          [-22, e.t(`m`).z],
        ],
        e.t(`m`),
      );
      t.flow(
        `load`,
        t.wire(`w-out`, U.green, e.t(`out`), [], n),
        t.wire(`w-out-load`, U.green, n, [], a.t(`a`)),
        ...l,
      );
    } else {
      t.flow(
        `load`,
        t.wire(
          `w-direct`,
          U.yellow,
          c,
          [
            [30, -20],
            [30, -14],
          ],
          a.t(`a`),
        ),
        ...l,
      );
    }
    return t.done();
  },
  amplifier: (e) => {
    let t = new CircuitBuilder();
    let n = t.supply(3, V(-80, -64), true);
    let r = t.part(`r1`, `resistor`, V(-56, -44), Ch(22000), lg);
    let i = t.part(`pot`, `trim`, V(-56, -12), og(`vin`, 30), lg);
    let a = t.part(`u1`, `opampPlus`, V(4, -12), ag(true));
    let o = t.part(`rf`, `resistor`, V(12, 8), Ch(e.rf ?? 47000));
    let s = t.part(`rg`, `resistor`, V(-20, 22), Ch(10000), lg);
    let c = B(-56, H, 38);
    let l = B(-20, H, 38);
    let u = [
      ...t.wire(
        `w-minus`,
        U.black,
        c,
        [
          [-92, 38],
          [-92, -64],
        ],
        n.minus,
      ),
      ...n.inside,
    ];
    let d = [u, [...t.wire(`w-minus-1`, U.black, l, [], c), ...u]];
    let f = [c, l];
    t.flow(
      `pot`,
      t.wire(`w-plus`, U.red, n.plus, [[-56, -64]], r.t(`b`)),
      r.path(`b`, `a`),
      t.wire(`w-r1-pot`, U.green, r.t(`a`), [], i.t(`b`)),
      i.path(`b`, `a`),
      t.wire(`w-pot-minus`, U.black, i.t(`a`), [], f[0]),
      d[0],
    );
    t.wire(
      `w-in`,
      U.yellow,
      i.t(`w`),
      [
        [-32, i.t(`w`).z],
        [-32, a.t(`p`).z],
      ],
      a.t(`p`),
    );
    let p = B(30, H, a.t(`out`).z);
    let m = B(-20, H, 8);
    t.wire(`w-m`, U.yellow, m, [[-20, a.t(`m`).z]], a.t(`m`));
    t.flow(
      `fb`,
      t.wire(`w-out`, U.green, a.t(`out`), [], p),
      t.wire(`w-out-rf`, U.green, p, [[30, 8]], o.t(`b`)),
      o.path(`b`, `a`),
      t.wire(`w-rf-m`, U.green, o.t(`a`), [], m),
      t.wire(`w-m-rg`, U.green, m, [], s.t(`b`)),
      s.path(`b`, `a`),
      t.wire(`w-rg-minus`, U.black, s.t(`a`), [], f[1]),
      d[1],
    );
    return t.done();
  },
};
