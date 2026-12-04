import { ledColours } from "../../electronics.js";
import { ga } from "../../lessons/models.js";
import { createPotentiometer } from "../../scene/components/controls-and-sensors.js";
import { createCeramicCapacitor, createResistor } from "../../scene/components/discrete.js";
import {
  COUNTER_PINS,
  INVERTER_PINS,
  LOGIC_GATE_PINS,
  createChip,
  createSevenSegmentDisplay,
  createSmallLed,
  setDisplaySegments,
} from "../../scene/components/integrated-circuits.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { K, X_, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";
import { lv } from "./capacitors.js";
import { cv } from "./diodes.js";
import { dv } from "./switches.js";

var wv = {
  not: {
    label: `74HC04`,
    name: `74HC04 NOT gates`,
    desc: `Six NOT gates (inverters) in one chip: each one’s output is the opposite of its input.`,
  },
  and: {
    label: `74HC08`,
    name: `74HC08 AND gates`,
    desc: `Four AND gates in one chip: each one’s output is 1 only while both its inputs are 1.`,
  },
  or: {
    label: `74HC32`,
    name: `74HC32 OR gates`,
    desc: `Four OR gates in one chip: each one’s output is 1 while either input (or both) is 1.`,
  },
  nand: {
    label: `74HC00`,
    name: `74HC00 NAND gates`,
    desc: `Four NAND gates in one chip: each one’s output is 0 only while both its inputs are 1. Every other kind of gate can be built from them.`,
  },
  xor: {
    label: `74HC86`,
    name: `74HC86 XOR gates`,
    desc: `Four XOR gates in one chip: each one’s output is 1 while its inputs differ.`,
  },
};
function Tv(e, t = 14) {
  let n = wv[e];
  return {
    key: `u1|${n.label}|${t}`,
    build: () =>
      createChip(n.label, {
        names: e === `not` ? INVERTER_PINS : LOGIC_GATE_PINS,
        part: {
          name: n.name,
          desc: n.desc,
        },
      }),
    at: lv(t),
  };
}
function Ev(e = 11, { minusBack: t = false } = {}) {
  let n = J(`w-gnd`, K(e + 6, `a`), K(e + 6, `-F`), q.black, {
    arch: 4,
  });
  let r = J(`w-vcc`, K(e, `j`), K(e, `+B`), q.red, {
    arch: 4,
  });
  let i = J(`w-link`, K(23, `+F`), K(23, `+B`), q.red);
  let a = t ? J(`w-link-minus`, K(22, `-F`), K(22, `-B`), q.black) : null;
  return {
    wires: [n, r, i, ...(a ? [a] : [])],
    linkMinus: a,
    toOut: (t) => [
      ...rv(),
      ...Y(3, `+F`, 23, `+F`),
      ...i.path(),
      ...Y(23, `+B`, e, `+B`),
      ...r.path().reverse(),
      ...Y(e, `j`, e, `f`),
      ...X(K(e, `f`), K(t, `e`), 5.5),
    ],
    toBack: (t) => [
      ...rv(),
      ...Y(3, `+F`, 23, `+F`),
      ...i.path(),
      ...Y(23, `+B`, e, `+B`),
      ...r.path().reverse(),
      ...Y(e, `j`, e, `g`),
      ...X(K(e, `g`), K(t, `g`), 5.5),
    ],
  };
}
function Dv(e, t) {
  let n = J(`w-led-minus`, K(t + 1, `a`), K(t + 1, `-F`), q.black, {
    arch: 4,
  });
  return {
    place: {
      r1: {
        key: `r1|220|${e}-${t}`,
        build: () => createResistor(220, (t - e) * PIN_PITCH),
        at: K((e + t) / 2, `b`),
      },
      "led-red": {
        at: K(t + 0.5, `c`),
      },
    },
    wires: [n],
    flow: () => [
      ...Y(e, `e`, e, `b`),
      ...X(K(e, `b`), K(t, `b`), 4.8),
      ...Y(t, `b`, t, `c`),
      ...X(K(t, `c`), K(t + 1, `c`), 12),
      ...Y(t + 1, `c`, t + 1, `a`),
      ...n.path(),
      ...Y(t + 1, `-F`, 1, `-F`),
      ...Z(),
    ],
  };
}
function Ov(e, t, n) {
  let r = J(`w-led-minus`, K(t + 1, `j`), K(t + 1, `-B`), q.black, {
    arch: 4,
  });
  return {
    place: {
      r1: {
        key: `r1|220|${e}-${t}|back`,
        build: () => createResistor(220, (t - e) * PIN_PITCH),
        at: K((e + t) / 2, `i`),
      },
      "led-red": {
        at: K(t + 0.5, `h`),
      },
    },
    wires: [r],
    flow: () => [
      ...Y(e, `g`, e, `i`),
      ...X(K(e, `i`), K(t, `i`), 4.8),
      ...Y(t, `i`, t, `h`),
      ...X(K(t, `h`), K(t + 1, `h`), 12),
      ...Y(t + 1, `h`, t + 1, `j`),
      ...r.path(),
      ...Y(t + 1, `-B`, 22, `-B`),
      ...n.path().reverse(),
      ...Y(22, `-F`, 1, `-F`),
      ...Z(),
    ],
  };
}
function kv(e) {
  let t = Ev();
  let n = Av();
  let r = J(`w-to-a`, K(4, `c`), K(11, `c`), q.yellow);
  let i = J(`w-to-b`, K(8, `d`), K(12, `d`), q.green);
  let a = Dv(13, 18);
  return {
    place: {
      u1: Tv(e),
      ...n.place,
      ...a.place,
    },
    wires: [...t.wires, ...n.wires, r, i, ...a.wires],
    flows: [
      {
        current: `led`,
        points: [...t.toOut(13), ...a.flow()],
      },
    ],
  };
}
function Av(e = false) {
  let t = e ? [`a`] : [`a`, `b`];
  let n = {};
  let r = [];
  t.forEach((e, t) => {
    let i = 4 + t * 4;
    n[`s${t + 1}`] = dv(K(i, `b`), e, (e) => !!e);
    r.push(
      J(`w-${e}-minus`, K(i - 1, `a`), K(i - 1, `-F`), q.black, {
        arch: 4,
      }),
      J(`w-${e}-plus`, K(i + 1, `a`), K(i + 1, `+F`), q.red, {
        arch: 5,
      }),
    );
  });
  return {
    place: n,
    wires: r,
  };
}
export var logicBoardLayouts = {
  "logic-levels": (e) => {
    let t = Ev();
    let n = J(`w-pot-minus`, K(7, `a`), K(7, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-pot-plus`, K(9, `a`), K(9, `+F`), q.red, {
      arch: 5,
    });
    let i = J(`w-wiper`, K(8, `c`), K(11, `c`), q.yellow);
    let a = J(`w-join`, K(11, `d`), K(12, `d`), q.yellow);
    let o = Dv(13, 18);
    return {
      place: {
        u1: Tv(`and`),
        pot: {
          key: `pot|levels`,
          build: createPotentiometer,
          at: K(8, `e`),
          apply: (e, t) => X_(e, t.vin ?? 40),
          interact: {
            type: `knob`,
            param: `vin`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
        ...o.place,
      },
      wires: [...t.wires, n, r, i, a, ...o.wires],
      flows: [
        {
          current: `pot`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 9, `+F`),
            ...r.path().reverse(),
            ...Y(9, `a`, 9, `e`),
            ...X(K(9, `e`), K(7, `e`), 6),
            ...Y(7, `e`, 7, `a`),
            ...n.path(),
            ...Y(7, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `led`,
          points: [...t.toOut(13), ...o.flow()],
        },
      ],
    };
  },
  gates: (e) => {
    if (e.gate !== `not`) {
      return kv(e.gate ?? `and`);
    }
    let t = Ev();
    let n = Av(true);
    let r = J(`w-to-a`, K(4, `c`), K(11, `c`), q.yellow);
    let i = Dv(12, 18);
    return {
      place: {
        u1: Tv(`not`),
        ...n.place,
        ...i.place,
      },
      wires: [...t.wires, ...n.wires, r, ...i.wires],
      flows: [
        {
          current: `led`,
          points: [...t.toOut(12), ...i.flow()],
        },
      ],
    };
  },
  nand: (e) => {
    let t = e.build ?? `nand`;
    if (t === `nand`) {
      return kv(`nand`);
    }
    let n = Ev(11, {
      minusBack: t === `or`,
    });
    let r = Av(t === `not`);
    let i = [];
    let a;
    if (t === `not`) {
      i.push(J(`w-to-a`, K(4, `c`), K(14, `c`), q.yellow), J(`w-join`, K(14, `a`), K(15, `a`), q.yellow));
      a = Dv(16, 20);
    } else if (t === `and`) {
      i.push(
        J(`w-to-a`, K(4, `c`), K(11, `c`), q.yellow),
        J(`w-to-b`, K(8, `d`), K(12, `d`), q.green),
        J(`w-between`, K(13, `b`), K(14, `b`), q.blue),
        J(`w-join`, K(14, `a`), K(15, `a`), q.blue),
      );
      a = Dv(16, 20);
    } else {
      i.push(
        J(`w-to-a`, K(4, `c`), K(11, `c`), q.yellow),
        J(`w-join-a`, K(11, `a`), K(12, `a`), q.yellow),
        J(`w-to-b`, K(8, `d`), K(14, `d`), q.green),
        J(`w-join-b`, K(14, `c`), K(15, `c`), q.green),
        J(`w-over-a`, K(13, `b`), K(15, `g`), q.blue, {
          minLevel: 4,
        }),
        J(`w-over-b`, K(16, `b`), K(16, `g`), q.blue, {
          minLevel: 4,
        }),
      );
      a = Ov(17, 20, n.linkMinus);
    }
    return {
      place: {
        u1: Tv(`nand`),
        ...r.place,
        ...a.place,
      },
      wires: [...n.wires, ...r.wires, ...i, ...a.wires],
      flows: [
        {
          current: `led`,
          points: [...(t === `or` ? n.toBack(17) : n.toOut(16)), ...a.flow()],
        },
      ],
    };
  },
  latch: () => {
    let e = Ev(13);
    let t = J(`w-q`, K(15, `a`), K(16, `a`), q.blue);
    let n = J(`w-not-q`, K(18, `d`), K(14, `d`), q.blue);
    let r = J(`w-set`, K(4, `b`), K(13, `b`), q.green);
    let i = J(`w-reset`, K(10, `c`), K(17, `c`), q.yellow);
    let a = J(`w-set-minus`, K(2, `a`), K(2, `-F`), q.black, {
      arch: 4,
    });
    let o = J(`w-reset-minus`, K(8, `a`), K(8, `-F`), q.black, {
      arch: 4,
    });
    let s = Dv(15, 20);
    let c = (e, t) => ({
      key: `${e}|10000|pull`,
      build: () => createResistor(10000, PIN_PITCH * 3),
      at: K(t, `+F`).lerp(K(t, `a`), 0.5),
      rot: cv,
    });
    let l = (e, t, n, r, i) => [
      ...rv(),
      ...Y(3, `+F`, e, `+F`),
      ...X(K(e, `+F`), K(e, `a`), 5),
      ...Y(e, `a`, e, t),
      ...n.path().reverse(),
      ...Y(r + 2, t, r + 2, `e`),
      ...X(K(r + 2, `e`), K(r, `e`), 9),
      ...Y(r, `e`, r, `a`),
      ...i.path(),
      ...Y(r, `-F`, 1, `-F`),
      ...Z(),
    ];
    return {
      place: {
        u1: Tv(`nand`, 16),
        r2: c(`r2`, 13),
        r3: c(`r3`, 17),
        set: {
          at: lv(3),
        },
        reset: {
          at: lv(9),
        },
        ...s.place,
      },
      wires: [...e.wires, t, n, r, i, a, o, ...s.wires],
      flows: [
        {
          current: `led`,
          points: [...e.toOut(15), ...s.flow()],
        },
        {
          current: `set`,
          points: l(13, `b`, r, 2, a),
        },
        {
          current: `reset`,
          points: l(17, `c`, i, 8, o),
        },
      ],
    };
  },
  counter: () => {
    let e = J(`w-vcc`, K(17, `a`), K(17, `+F`), q.red, {
      arch: 5,
    });
    let t = J(`w-reset`, K(15, `a`), K(15, `-F`), q.black, {
      arch: 4,
    });
    let n = J(`w-gnd`, K(11, `j`), K(11, `-B`), q.black, {
      arch: 4,
    });
    let r = J(`w-hold`, K(16, `j`), K(16, `+B`), q.red, {
      arch: 4,
    });
    let i = J(`w-link`, K(23, `+F`), K(23, `+B`), q.red);
    let a = J(`w-link-minus`, K(22, `-F`), K(22, `-B`), q.black);
    let o = J(`w-clock`, K(19, `b`), K(16, `b`), q.yellow);
    let s = J(`w-button-minus`, K(21, `a`), K(21, `-F`), q.black, {
      arch: 4,
    });
    let c = {
      u1: {
        key: `u1|74HC393`,
        build: () =>
          createChip(`74HC393`, {
            names: COUNTER_PINS,
            part: {
              name: `74HC393 counter`,
              desc: `Two 4-bit binary counters in one chip. Each time its clock input falls from 1 to 0, a counter adds one, its four outputs showing the count in binary.`,
            },
          }),
        at: lv(14),
        rot: Y_,
      },
      r2: {
        key: `r2|10000|pull`,
        build: () => createResistor(10000, PIN_PITCH * 3),
        at: K(16, `+F`).lerp(K(16, `a`), 0.5),
        rot: cv,
      },
      c2: {
        key: `c2|ceramic|104`,
        build: () => createCeramicCapacitor(`104`),
        apply: null,
        at: K(15.5, `c`),
      },
      button: {
        at: lv(20),
      },
    };
    let l = [e, t, n, r, i, a, o, s];
    let u = [];
    let d = [`a`, `b`, `c`, `d`];
    for (let t = 0; t < 4; t++) {
      let n = 14 - t;
      let r = 9 - t * 2;
      let i = d[t];
      let o = J(`w-q${t}`, K(n, i), K(r, i), [q.yellow, q.green, q.blue, q.orange][t]);
      l.push(o);
      c[`led-q${t}`] = {
        key: `led-across|red`,
        build: () => createSmallLed(ledColours.red),
        at: lv(r),
      };
      c[`r-q${t}`] = {
        key: `rq|220|back`,
        build: () => createResistor(220, PIN_PITCH * 3),
        at: K(r, `-B`).lerp(K(r, `i`), 0.5),
        rot: cv,
      };
      u.push({
        current: `q${t}`,
        points: [
          ...rv(),
          ...Y(3, `+F`, 17, `+F`),
          ...e.path().reverse(),
          ...Y(17, `a`, 17, `e`),
          ...X(K(17, `e`), K(n, `e`), 5.5),
          ...Y(n, `e`, n, i),
          ...o.path(),
          ...Y(r, i, r, `e`),
          ...X(K(r, `e`), K(r, `f`), 9),
          ...Y(r, `f`, r, `i`),
          ...X(K(r, `i`), K(r, `-B`), 5),
          ...Y(r, `-B`, 22, `-B`),
          ...a.path().reverse(),
          ...Y(22, `-F`, 1, `-F`),
          ...Z(),
        ],
      });
    }
    u.push({
      current: `clock`,
      points: [
        ...rv(),
        ...Y(3, `+F`, 16, `+F`),
        ...X(K(16, `+F`), K(16, `a`), 5),
        ...Y(16, `a`, 16, `b`),
        ...o.path().reverse(),
        ...Y(19, `b`, 19, `e`),
        ...X(K(19, `e`), K(21, `e`), 9),
        ...Y(21, `e`, 21, `a`),
        ...s.path(),
        ...Y(21, `-F`, 1, `-F`),
        ...Z(),
      ],
    });
    return {
      place: c,
      wires: l,
      flows: u,
    };
  },
  display: (e) => {
    let t = ga[e.digit ?? 5] ?? ``;
    let n = J(`w-common`, K(15, `a`), K(15, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-link`, K(23, `+F`), K(23, `+B`), q.red);
    let i = J(`w-link-minus`, K(22, `-F`), K(22, `-B`), q.black);
    let a = {
      u1: {
        key: `u1|display`,
        build: createSevenSegmentDisplay,
        at: lv(15),
        apply: (e) => {
          e.userData.tick = (t) => setDisplaySegments(e, t.segs ?? ``);
          e.userData.rest = () => setDisplaySegments(e, ``);
        },
      },
    };
    let o = [];
    for (let [e, i, s] of jv) {
      let c = t.includes(e);
      let l = s ? `a` : `j`;
      let u = s ? (c ? `+F` : `-F`) : c ? `+B` : `-B`;
      a[`r-${e}`] = {
        key: `r-${e}|220|${u}`,
        build: () => createResistor(220, (c ? 3 : 2) * PIN_PITCH),
        at: K(i, u).lerp(K(i, l), 0.5),
        rot: cv,
      };
      let d = s ? [...Y(3, `+F`, i, `+F`)] : [...Y(3, `+F`, 23, `+F`), ...r.path(), ...Y(23, `+B`, i, `+B`)];
      o.push({
        current: e,
        points: [
          ...rv(),
          ...d,
          ...X(K(i, u), K(i, l), 5),
          ...Y(i, l, i, s ? `c` : `h`),
          ...X(K(i, s ? `c` : `h`), K(15, `c`), 3),
          ...Y(15, `c`, 15, `a`),
          ...n.path(),
          ...Y(15, `-F`, 1, `-F`),
          ...Z(),
        ],
      });
    }
    return {
      place: a,
      wires: [n, r, i],
      flows: o,
    };
  },
};
var jv = [
  [`e`, 13, true],
  [`d`, 14, true],
  [`c`, 16, true],
  [`g`, 13, false],
  [`f`, 14, false],
  [`a`, 16, false],
  [`b`, 17, false],
];
