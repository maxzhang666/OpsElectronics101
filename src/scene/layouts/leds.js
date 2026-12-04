import { ledColours } from "../../electronics.js";
import { Sd, createAcAdapter, qu } from "../components/bench-parts.js";
import { setLedColour, setRgbLed } from "../components/controls-and-sensors.js";
import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, Th, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { lg } from "./logic.js";
import { Xh } from "./sensors.js";
import { Wh } from "./transistors.js";

function Eh(e, { ohms: t = 220, flip: n = false, volts: r = 3, color: i = `red`, doomed: a = false } = {}) {
  let o = new CircuitBuilder();
  let s = o.battery(r);
  let c = o.part(
    `r1`,
    `resistor`,
    V(-16, -12),
    t
      ? Ch(t)
      : {
          key: `link-block`,
          build: om.link,
        },
  );
  let l = o.part(
    `led-red`,
    `led`,
    V(18, -12),
    wh(i, {
      flip: n,
      key: a ? `|doomed` : ``,
    }),
  );
  o.flow(
    `main`,
    Th(
      o,
      s,
      [
        {
          h: c,
        },
        {
          h: l,
        },
      ],
      {
        left: -35,
        right: 38,
      },
    ),
  );
  return o.done();
}
export var ledLayouts = {
  "led-polarity": (e) =>
    Eh(e, {
      flip: e.flip === `reverse`,
    }),
  "led-colours": (e) => {
    let t = Eh(e, {
      ohms: 100,
      volts: e.cells * 1.5,
    });
    t.place[`led-red`].apply = (e, t) => setLedColour(e, ledColours[t.color] ?? ledColours.red);
    return t;
  },
  "led-burn": (e) =>
    Eh(e, {
      ohms: e.ohms,
      doomed: !e.ohms,
    }),
  diode: (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    let r = t.part(`r1`, `resistor`, V(-26, -12), Ch(100));
    let i = t.part(`d1`, `diode`, V(2, -12), {
      key: `diode-block|${e.dir}`,
      build: () => om.diode(e.dir === `reverse`),
    });
    let a = t.part(`led-red`, `led`, V(28, -12), wh(`red`));
    t.flow(
      `main`,
      Th(
        t,
        n,
        [
          {
            h: r,
          },
          {
            h: i,
          },
          {
            h: a,
          },
        ],
        {
          left: -44,
          right: 46,
        },
      ),
    );
    return t.done();
  },
  zener: (e) => {
    let t = new CircuitBuilder();
    let n = t.battery(e.volts, V(0, 16), Math.PI);
    let r = t.part(`r1`, `resistor`, V(14, -8), Ch(220), Math.PI);
    let i = t.part(`d1`, `diode`, V(-14, -8), {
      key: `zener-block|${e.dir}`,
      build: () => om.zener(e.dir === `forward`, 4.7),
    });
    t.flow(
      `main`,
      t.wire(
        `w-1`,
        U.red,
        n.plus,
        [
          [34, 16],
          [34, -8],
        ],
        r.t(`a`),
      ),
      r.path(`a`, `b`),
      t.wire(`w-2`, U.green, r.t(`b`), [], i.t(`b`)),
      i.path(`b`, `a`),
      t.wire(
        `w-3`,
        U.green,
        i.t(`a`),
        [
          [-34, -8],
          [-34, 16],
        ],
        n.minus,
      ),
      n.inside,
    );
    Xh(t, V(-16, -34), i.t(`a`), i.t(`b`));
    return t.done();
  },
  rectifier: (e) => {
    let t = new CircuitBuilder();
    let n = e.build !== `one`;
    let r = V(0, 50);
    t.place.battery = {
      key: `ac-adapter`,
      build: createAcAdapter,
      at: r,
      interact: {
        type: `switch`,
      },
    };
    let i = qu.adapter.a.clone().add(r);
    let a = qu.adapter.b.clone().add(r);
    let o = Sd.map((e) => e.clone().add(r));
    let s = B(-40, H, -18);
    let c = B(40, H, -18);
    let l = B(0, H, -58);
    let u = B(0, H, 22);
    let d = (e, n, r) => {
      let i = Math.atan2(-(r.z - n.z), r.x - n.x);
      let a = t.part(
        e,
        `diode`,
        V((n.x + r.x) / 2, (n.z + r.z) / 2),
        {
          key: `diode-block|${e}`,
          build: () => om.diode(false),
        },
        i,
      );
      return [
        t.wire(`w-${e}-in`, U.green, n, [], a.t(`a`)),
        a.path(`a`, `b`),
        t.wire(`w-${e}-out`, U.green, a.t(`b`), [], r),
      ];
    };
    let f = t.wire(
      `w-ac-1`,
      U.red,
      i,
      [
        [-54, i.z],
        [-54, s.z],
      ],
      s,
    );
    let p = t.wire(
      `w-ac-2`,
      U.blue,
      c,
      [
        [54, c.z],
        [54, a.z],
      ],
      a,
    );
    let m = d(`d1`, s, l);
    let h = t.part(`r1`, `resistor`, V(0, -40), Ch(470), -lg);
    let ee = t.part(`led-red`, `led`, V(0, 0), wh(`red`), -lg);
    let te = [
      t.wire(`w-plus`, U.red, l, [], h.t(`a`)),
      h.path(`a`, `b`),
      t.wire(`w-rl`, U.green, h.t(`b`), [], ee.t(`a`)),
      ee.path(`a`, `b`),
      t.wire(`w-minus`, U.black, ee.t(`b`), [], u),
    ];
    let ne = (e) => [...e].reverse();
    if (n) {
      let e = d(`d3`, c, l);
      let n = d(`d2`, u, s);
      let r = d(`d4`, u, c);
      t.flow(`pos`, f, m, te, r, p, o);
      t.flow(`neg`, ne(p), e, te, n, ne(f), ne(o));
    } else {
      t.flow(`pos`, f, m, te, t.wire(`w-link`, U.black, u, [], c), p, o);
    }
    return t.done();
  },
  rgb: () => {
    let e = new CircuitBuilder();
    let t = e.battery(4.5, V(0, 46));
    let n = e.part(`rgb`, `rgb`, V(36, -12), {
      key: `rgb-block`,
      build: om.rgb,
      apply: (e) => {
        e.userData.tick = (t) =>
          t.mix && setRgbLed(e, t.mix.r.level * 255, t.mix.g.level * 255, t.mix.b.level * 255);
      },
    });
    let r = [
      [`r`, -40, 150],
      [`g`, -9, 100],
      [`b`, 22, 100],
    ];
    let i = r.map(([, e]) => B(-66, H, e));
    e.flow(`all`, e.wire(`w-plus`, U.red, t.plus, [[-66, 46]], i[2]));
    e.flow(`rg`, e.wire(`w-spine`, U.red, i[2], [], i[1]));
    e.flow(`r`, e.wire(`w-spine-2`, U.red, i[1], [], i[0]));
    r.forEach(([t, r, a], o) => {
      let s = e.part(`pot-${t}`, `pot`, V(-42, r - 5), Wh(t));
      let c = e.part(`r${o + 1}`, `resistor`, V(-10, r), Ch(a));
      let l = n.t(t);
      let u =
        Math.abs(l.z - r) < 3
          ? []
          : [
              [8, r],
              [8, l.z],
            ];
      e.flow(
        t,
        e.wire(`w-${t}-in`, U.red, i[o], [], s.t(`a`)),
        s.path(`a`, `b`),
        e.wire(`w-${t}-r`, U.green, s.t(`b`), [], c.t(`a`)),
        c.path(`a`, `b`),
        e.wire(`w-${t}`, U.green, c.t(`b`), u, l),
        n.path(t, `k`),
      );
    });
    let a = n.t(`k`);
    e.flow(
      `all`,
      e.wire(
        `w-back`,
        U.green,
        a,
        [
          [70, a.z],
          [70, 46],
        ],
        t.minus,
      ),
      t.inside,
    );
    return e.done();
  },
  "led-series": (e) => {
    let t = new CircuitBuilder();
    let n = t.battery(e.cells * 1.5);
    let r = t.part(`r1`, `resistor`, V(-26, -12), Ch(47));
    let i = t.part(`led-red`, `led`, V(0, -12), wh(`red`));
    let a = t.part(`led-red-2`, `led`, V(26, -12), {
      ...wh(e.color2),
      key: `led-holder-2`,
      apply: (e, t) => setLedColour(e, ledColours[t.color2] ?? ledColours.red),
    });
    t.flow(
      `main`,
      Th(
        t,
        n,
        [
          {
            h: r,
          },
          {
            h: i,
          },
          {
            h: a,
          },
        ],
        {
          left: -44,
          right: 44,
        },
      ),
    );
    return t.done();
  },
};
