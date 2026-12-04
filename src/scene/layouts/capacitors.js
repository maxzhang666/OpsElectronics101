import { Group } from "three";
import { joinDigits } from "../../electronics.js";
import { Sd, createAcAdapter, qu } from "../components/bench-parts.js";
import {
  createCeramicCapacitor,
  createElectrolyticCapacitor,
  setCapacitorCode,
} from "../components/discrete.js";
import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, hh, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { pushButtonSpec } from "./controls.js";
import { Ih, Lh, Ph, zh } from "./transistors.js";

var Oh = (e) => ({
  key: `cap-block|${e}`,
  build: () => om.cap(e),
});
function Ah(e, t, { r: n, before: r = [], c: i, x1: a, x2: o, buttonAt: s, right: c }) {
  let l = B(a, H, -12);
  let u = B(o, H, -12);
  let d = [
    e.wire(
      `w-0`,
      U.red,
      t.plus,
      [
        [-46, t.plus.z],
        [-46, -12],
      ],
      n.t(`a`),
    ),
    n.path(`a`, `b`),
  ];
  let f = n.t(`b`);
  r.forEach((t, n) => {
    d.push(e.wire(`w-before-${n}`, U.green, f, [], t.t(`a`)), t.path(`a`, `b`));
    f = t.t(`b`);
  });
  let p = e.wire(`w-c-in`, U.green, l, [], i.t(`a`));
  let m = e.wire(`w-c-out`, U.green, i.t(`b`), [], u);
  d.push(e.wire(`w-j1`, U.green, f, [], l), p, i.path(`a`, `b`), m);
  d.push(
    e.wire(
      `w-back`,
      U.green,
      u,
      [
        [c, -12],
        [c, t.minus.z],
      ],
      t.minus,
    ),
    t.inside,
  );
  e.flow(`main`, ...d);
  let h = e.part(`button`, `button`, s, pushButtonSpec());
  let ee = h.t(`a`);
  let te = h.t(`b`);
  let ne = e.wire(`w-button`, U.yellow, l, [[a, ee.z]], ee);
  let g = e.wire(
    `w-button-back`,
    U.yellow,
    te,
    [
      [te.x + 7.5, te.z],
      [te.x + 7.5, -24],
      [o, -24],
    ],
    u,
  );
  e.flow(`button`, [...p].reverse(), ne, h.path(`a`, `b`), g, [...m].reverse(), i.path(`b`, `a`));
}
export var capacitorLayouts = {
  "cap-charge": (e) => {
    let t = new CircuitBuilder();
    Ah(t, t.battery(), {
      r: t.part(`r1`, `resistor`, V(-20, -12), Ch(e.ohms)),
      c: t.part(`c1`, `cap`, V(10, -12), Oh(e.uf)),
      x1: -4.5,
      x2: 23,
      buttonAt: V(16, -36),
      right: 36,
    });
    return t.done();
  },
  "cap-fade": (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    let r = t.part(`c1`, `cap`, V(-12, -6), Oh(e.uf));
    let i = t.part(`r1`, `resistor`, V(-14, -28), Ch(470));
    let a = t.part(`led-red`, `led`, V(14, -28), wh(`red`));
    let o = B(-36, H, -6);
    let s = B(34, H, -6);
    let c = t.wire(`w-left`, U.red, n.plus, [[-36, 16]], o);
    let l = t.wire(`w-cap`, U.red, o, [], r.t(`a`));
    let u = t.wire(`w-cap-out`, U.green, r.t(`b`), [], s);
    let d = t.wire(`w-r`, U.red, o, [[-36, -28]], i.t(`a`));
    let f = t.wire(`w-rl`, U.green, i.t(`b`), [], a.t(`a`));
    let p = t.wire(`w-led-out`, U.green, a.t(`b`), [[34, -28]], s);
    let m = t.wire(`w-right`, U.green, s, [[34, 16]], n.minus);
    t.flow(`battery`, c);
    t.flow(`cap`, l, r.path(`a`, `b`), u);
    t.flow(`led`, d, i.path(`a`, `b`), f, a.path(`a`, `b`), p);
    t.flow(`battery`, m, n.inside);
    return t.done();
  },
  "cap-flash": (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    let r = t.part(`r1`, `resistor`, V(-28, -12), Ch(220));
    let i = t.part(`led-red`, `led`, V(-2, -12), wh(`red`));
    let a = t.part(`c1`, `cap`, V(25, -12), Oh(e.uf));
    Ah(t, n, {
      r,
      before: [i],
      c: a,
      x1: 11.5,
      x2: 38,
      buttonAt: V(31, -36),
      right: 52,
    });
    return t.done();
  },
  "cap-pair": (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    if (e.pair === `one`) {
      Ah(t, n, {
        r: t.part(`r1`, `resistor`, V(-20, -12), Ch(4700)),
        c: t.part(`c1`, `cap`, V(10, -12), Oh(470)),
        x1: -4.5,
        x2: 23,
        buttonAt: V(16, -36),
        right: 36,
      });
      return t.done();
    }
    let r = t.part(`r1`, `resistor`, V(-28, -12), Ch(4700));
    let i = -13.5;
    let a = B(i, H, -12);
    let o = [
      t.wire(
        `w-0`,
        U.red,
        n.plus,
        [
          [-46, n.plus.z],
          [-46, -12],
        ],
        r.t(`a`),
      ),
      r.path(`a`, `b`),
      t.wire(`w-j1`, U.green, r.t(`b`), [], a),
    ];
    if (e.pair === `series`) {
      let e = t.part(`c1`, `cap`, V(0, -12), Oh(470));
      let r = t.part(`c2`, `cap`, V(25, -12), Oh(470));
      let s = B(39, H, -12);
      let c = t.wire(`w-c-in`, U.green, a, [], e.t(`a`));
      let l = t.wire(`w-link`, U.green, e.t(`b`), [], r.t(`a`));
      let u = t.wire(`w-c-out`, U.green, r.t(`b`), [], s);
      t.flow(
        `main`,
        ...o,
        c,
        e.path(`a`, `b`),
        l,
        r.path(`a`, `b`),
        u,
        t.wire(
          `w-back`,
          U.green,
          s,
          [
            [52, -12],
            [52, n.minus.z],
          ],
          n.minus,
        ),
        n.inside,
      );
      let d = t.part(`button`, `button`, V(12, -36), pushButtonSpec());
      let f = d.t(`a`);
      let p = d.t(`b`);
      let m = t.wire(`w-button`, U.yellow, a, [[i, f.z]], f);
      let h = t.wire(
        `w-button-back`,
        U.yellow,
        p,
        [
          [p.x + 7.5, p.z],
          [p.x + 7.5, -24],
          [39, -24],
        ],
        s,
      );
      t.flow(
        `button`,
        [...c].reverse(),
        m,
        d.path(`a`, `b`),
        h,
        [...u].reverse(),
        r.path(`b`, `a`),
        [...l].reverse(),
        e.path(`b`, `a`),
      );
      return t.done();
    }
    let s = B(22, H, -12);
    let c = B(i, H, -30);
    let l = B(22, H, -30);
    let u = t.part(`c1`, `cap`, V(4, -12), Oh(470));
    let d = t.part(`c2`, `cap`, V(4, -30), Oh(470));
    let f = t.wire(`w-c-in`, U.green, a, [], u.t(`a`));
    let p = t.wire(`w-c-out`, U.green, u.t(`b`), [], s);
    let m = t.wire(`w-rung-in`, U.green, a, [], c);
    let h = t.wire(`w-c2-in`, U.green, c, [], d.t(`a`));
    let ee = t.wire(`w-c2-out`, U.green, d.t(`b`), [], l);
    let te = t.wire(`w-rung-out`, U.green, l, [], s);
    let ne = t.wire(
      `w-back`,
      U.green,
      s,
      [
        [36, -12],
        [36, n.minus.z],
      ],
      n.minus,
    );
    t.flow(`main`, ...o);
    t.flow(`a`, f, u.path(`a`, `b`), p);
    t.flow(`b`, m, h, d.path(`a`, `b`), ee, te);
    t.flow(`main`, ne, n.inside);
    let g = t.part(`button`, `button`, V(4, -52), pushButtonSpec());
    let re = g.t(`a`);
    let ie = g.t(`b`);
    let ae = t.wire(`w-button`, U.yellow, c, [[i, re.z]], re);
    let oe = t.wire(`w-button-back`, U.yellow, ie, [[22, ie.z]], l);
    t.flow(`ba`, [...f].reverse(), m, ae, g.path(`a`, `b`), oe, te, [...p].reverse(), u.path(`b`, `a`));
    t.flow(`bb`, [...h].reverse(), ae, g.path(`a`, `b`), oe, [...ee].reverse(), d.path(`b`, `a`));
    return t.done();
  },
  "cap-smooth": (e) => {
    let t = new CircuitBuilder();
    let n = V(0, 16);
    t.place.battery = {
      key: `ac-adapter`,
      build: createAcAdapter,
      at: n,
      interact: {
        type: `switch`,
      },
    };
    let r = qu.adapter.a.clone().add(n);
    let i = qu.adapter.b.clone().add(n);
    let a = t.part(`d1`, `diode`, V(-34, -6), {
      key: `diode-block|smooth`,
      build: () => om.diode(false),
    });
    let o = B(-12, H, -6);
    let s = B(32, H, -6);
    t.flow(
      `main`,
      t.wire(
        `w-in`,
        U.red,
        r,
        [
          [-48, r.z],
          [-48, -6],
        ],
        a.t(`a`),
      ),
      a.path(`a`, `b`),
      t.wire(`w-p`, U.green, a.t(`b`), [], o),
    );
    if (e.smooth) {
      let n = t.part(`c1`, `cap`, V(8, -6), Oh(e.smooth));
      t.flow(
        `cap`,
        t.wire(`w-c-in`, U.green, o, [], n.t(`a`)),
        n.path(`a`, `b`),
        t.wire(`w-c-out`, U.green, n.t(`b`), [], s),
      );
    }
    let c = t.part(`r1`, `resistor`, V(4, -28), Ch(470));
    let l = t.part(`led-red`, `led`, V(30, -28), wh(`red`));
    t.flow(
      `led`,
      t.wire(`w-r`, U.green, o, [[-12, -28]], c.t(`a`)),
      c.path(`a`, `b`),
      t.wire(`w-rl`, U.green, c.t(`b`), [], l.t(`a`)),
      l.path(`a`, `b`),
      t.wire(
        `w-led-out`,
        U.green,
        l.t(`b`),
        [
          [46, -28],
          [46, -6],
        ],
        s,
      ),
    );
    t.flow(
      `main`,
      t.wire(`w-back`, U.green, s, [[32, i.z]], i),
      Sd.map((e) => e.clone().add(n)),
    );
    return t.done();
  },
  "cap-delay": (e) => {
    let t = new CircuitBuilder();
    let n = Lh(t, 3, 34);
    let r = t.part(`t1`, `npn`, V(22, Ih), Ph());
    let i = B(56, H, 3);
    let a = B(56, H, 16);
    t.flow(
      `main`,
      ...zh(t, n, r),
      r.path(`c`, `e`),
      t.wire(`w-4`, U.green, r.t(`e`), [[56, Ih]], i),
      t.wire(`w-4b`, U.green, i, [], a),
      t.wire(`w-4c`, U.green, a, [[56, n.minus.z]], n.minus),
      n.inside,
    );
    let o = t.part(`button`, `button`, V(-24, 3), pushButtonSpec());
    let s = B(-6.5, H, 3);
    t.flow(
      `press`,
      t.wire(
        `w-base-in`,
        U.red,
        n.j,
        [
          [n.j.x, 19],
          [-42, 19],
          [-42, 3],
        ],
        o.t(`a`),
      ),
      o.path(`a`, `b`),
      t.wire(`w-node`, U.green, o.t(`b`), [], s),
    );
    let c = t.part(`c1`, `cap`, V(10, 16), Oh(e.uf));
    t.flow(
      `cap`,
      t.wire(`w-c-in`, U.green, s, [[-6.5, 16]], c.t(`a`)),
      c.path(`a`, `b`),
      t.wire(`w-c-out`, U.green, c.t(`b`), [], a),
    );
    let l = t.part(`rb`, `resistor`, V(8, 3), Ch(10000));
    let u = B(22, H, 3);
    t.flow(
      `rb`,
      t.wire(`w-rb`, U.green, s, [], l.t(`a`)),
      l.path(`a`, `b`),
      t.wire(`w-rb-out`, U.green, l.t(`b`), [], u),
    );
    t.flow(`base`, t.wire(`w-base`, U.green, u, [], r.t(`b`)), r.path(`b`, `e`));
    let d = t.part(`rbe`, `resistor`, V(38, 3), Ch(33000));
    t.flow(
      `rbe`,
      t.wire(`w-rbe`, U.green, u, [], d.t(`a`)),
      d.path(`a`, `b`),
      t.wire(`w-rbe-out`, U.green, d.t(`b`), [], i),
    );
    return t.done();
  },
  "cap-code": () => {
    let e = (e, t) => {
      e.scale.setScalar(t);
      e.position.y = t * 0.6;
      let n = new Group();
      n.add(e);
      for (let t of [`code`, `part`]) {
        if (e.userData[t]) {
          n.userData[t] = e.userData[t];
        }
      }
      n.userData.anchor = e.userData.anchor;
      return n;
    };
    return {
      bench: false,
      place: {
        c1: {
          key: `big-electrolytic`,
          build: () => e(createElectrolyticCapacitor(470), 3.4),
          at: V(-16, 0),
        },
        c2: {
          key: `big-ceramic`,
          build: () => e(createCeramicCapacitor(), 4.4),
          at: V(16, 0),
          rot: [0, hh * 36, 0],
          apply: (e, t) => setCapacitorCode(e, joinDigits(t.d1 ?? 1, t.d2 ?? 0, t.zeros ?? 4)),
        },
      },
      wires: [],
      flows: [],
      extent: [
        [-16, 9, 56],
        [16, 15, 66],
      ].flatMap(([e, t, n]) =>
        [
          [-t, -t],
          [t, -t],
          [-t, t],
          [t, t],
        ].flatMap(([t, r]) => [V(e + t, r), V(e + t, r).add(B(0, n, 0))]),
      ),
    };
  },
};
