import { createPotentiometer } from "../../scene/components/controls-and-sensors.js";
import { createResistor } from "../../scene/components/discrete.js";
import { createChip, createUprightResistor } from "../../scene/components/integrated-circuits.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { K, U_, X_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";
import { lv } from "./capacitors.js";
import { cv } from "./diodes.js";
import { hv } from "./sensors.js";

var gv = lv(12.5);
function _v() {
  let e = J(`w-gnd`, K(14, `a`), K(14, `-F`), q.black, {
    arch: 4,
  });
  let t = J(`w-link`, K(23, `+F`), K(23, `+B`), q.red);
  let n = J(`w-vcc`, K(11, `j`), K(11, `+B`), q.red, {
    arch: 4,
  });
  return {
    gnd: e,
    link: t,
    vcc: n,
    toOut: () => [
      ...rv(),
      ...Y(3, `+F`, 23, `+F`),
      ...t.path(),
      ...Y(23, `+B`, 11, `+B`),
      ...n.path().reverse(),
      ...Y(11, `j`, 11, `f`),
      ...X(K(11, `f`), K(11, `e`), 5),
    ],
    toGround: () => [...e.path(), ...Y(14, `-F`, 1, `-F`), ...Z()],
  };
}
function vv(e, { rf: t = 0 } = {}) {
  let n = _v();
  let r = J(`w-minus`, K(8, `a`), K(8, `-F`), q.black, {
    arch: 4,
  });
  let i = J(`w-ref`, K(17, `a`), K(17, `+F`), q.red, {
    arch: 5,
  });
  let a = J(`w-ldr`, K(4, `a`), K(4, `+F`), q.red, {
    arch: 5,
  });
  let o = J(`w-in`, K(12, `d`), K(5, `d`), q.yellow);
  let s = K(4.5, `b`);
  let c = {
    u1: {
      key: `u1|MCP6002`,
      build: () => createChip(`MCP6002`),
      at: gv,
    },
    r3: {
      key: `r3|220`,
      build: () => createResistor(220),
      at: K(9, `c`),
    },
    "led-red": {
      at: K(7.5, `b`),
    },
    r1: {
      key: `r1|10000`,
      build: () => createResistor(10000),
      at: K(15, `d`),
    },
    r2: {
      key: `r2|10000|standing`,
      build: () => createUprightResistor(10000, PIN_PITCH),
      at: K(13.5, `b`),
    },
    rb: {
      key: `rb|100000|standing`,
      build: () => createUprightResistor(100000),
      at: K(13, `c`),
    },
    ldr: {
      at: s,
    },
    lamp: hv(s),
  };
  if (t) {
    c.rf = {
      key: `rf|${t}|standing`,
      build: () => createUprightResistor(t),
      at: K(12, `a`),
    };
  }
  return {
    place: c,
    wires: [n.gnd, n.link, n.vcc, r, i, a, o],
    flows: [
      {
        current: `main`,
        points: [
          ...n.toOut(),
          ...Y(11, `e`, 11, `c`),
          ...X(K(11, `c`), K(7, `c`), 4.8),
          ...Y(7, `c`, 7, `b`),
          ...X(K(7, `b`), K(8, `b`), 12),
          ...Y(8, `b`, 8, `a`),
          ...r.path(),
          ...Y(8, `-F`, 1, `-F`),
          ...Z(),
        ],
      },
      {
        current: `ldr`,
        points: [
          ...Y(3, `+F`, 4, `+F`),
          ...a.path().reverse(),
          ...Y(4, `a`, 4, `b`),
          ...X(K(4, `b`), K(5, `b`), 7),
          ...Y(5, `b`, 5, `d`),
          ...o.path().reverse(),
          ...Y(12, `d`, 12, `c`),
          ...X(K(12, `c`), K(14, `c`), 11),
          ...Y(14, `c`, 14, `a`),
          ...n.toGround(),
        ],
      },
      {
        current: `ref`,
        points: [
          ...Y(3, `+F`, 17, `+F`),
          ...i.path().reverse(),
          ...Y(17, `a`, 17, `d`),
          ...X(K(17, `d`), K(13, `d`), 4.8),
          ...Y(13, `d`, 13, `b`),
          ...X(K(13, `b`), K(14, `b`), 10),
          ...Y(14, `b`, 14, `a`),
          ...n.toGround(),
        ],
      },
    ],
  };
}
export var opampBoardLayouts = {
  "opamp-compare": () => {
    let e = _v();
    let t = (e, t) => [
      J(`w-${e}-minus`, K(t - 1, `a`), K(t - 1, `-F`), q.black, {
        arch: 4,
      }),
      J(`w-${e}-plus`, K(t + 1, `a`), K(t + 1, `+F`), q.red, {
        arch: 5,
      }),
    ];
    let [n, r] = t(`b`, 3);
    let [i, a] = t(`a`, 8);
    let o = J(`w-in-minus`, K(3, `b`), K(12, `b`), q.yellow);
    let s = J(`w-in-plus`, K(8, `c`), K(13, `c`), q.green);
    let c = J(`w-led-minus`, K(17, `a`), K(17, `-F`), q.black, {
      arch: 4,
    });
    let l = (e, t, n, r) => ({
      key: `pot|${e}`,
      build: createPotentiometer,
      at: t,
      apply: (e, t) => X_(e, t[n] ?? r),
      interact: {
        type: `knob`,
        param: n,
        min: 0,
        max: 100,
        sweep: 270,
      },
    });
    let u = (e, t, n) => [
      ...rv(),
      ...Y(3, `+F`, e + 1, `+F`),
      ...t.path().reverse(),
      ...Y(e + 1, `a`, e + 1, `e`),
      ...X(K(e + 1, `e`), K(e - 1, `e`), 6),
      ...Y(e - 1, `e`, e - 1, `a`),
      ...n.path(),
      ...Y(e - 1, `-F`, 1, `-F`),
      ...Z(),
    ];
    return {
      place: {
        u1: {
          key: `u1|MCP6002`,
          build: () => createChip(`MCP6002`),
          at: gv,
        },
        "pot-b": l(`compare-b`, K(3, `e`), `vb`, 40),
        "pot-a": l(`compare-a`, K(8, `e`), `va`, 60),
        r1: {
          key: `r1|220|compare`,
          build: () => createResistor(220, PIN_PITCH * 5),
          at: K(13.5, `d`),
        },
        "led-red": {
          at: K(16.5, `c`),
        },
      },
      wires: [e.gnd, e.link, e.vcc, n, r, i, a, o, s, c],
      flows: [
        {
          current: `main`,
          points: [
            ...e.toOut(),
            ...Y(11, `e`, 11, `d`),
            ...X(K(11, `d`), K(16, `d`), 4.8),
            ...Y(16, `d`, 16, `c`),
            ...X(K(16, `c`), K(17, `c`), 12),
            ...Y(17, `c`, 17, `a`),
            ...c.path(),
            ...Y(17, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `pa`,
          points: u(8, a, i),
        },
        {
          current: `pb`,
          points: u(3, r, n),
        },
      ],
    };
  },
  comparator: (e) => vv(e),
  schmitt: (e) =>
    vv(e, {
      rf: e.rf,
    }),
  follower: (e) => {
    let t = _v();
    let n = e.buffer !== `without`;
    let r = J(`w-ref`, K(17, `a`), K(17, `+F`), q.red, {
      arch: 5,
    });
    let i = J(`w-minus`, K(5, `a`), K(5, `-F`), q.black, {
      arch: 4,
    });
    let a = {
      r1: {
        key: `r1|10000`,
        build: () => createResistor(10000),
        at: K(15, `d`),
      },
      r2: {
        key: `r2|10000|standing`,
        build: () => createUprightResistor(10000, PIN_PITCH),
        at: K(13.5, `b`),
      },
      rl: {
        key: `rl|${e.rl}`,
        build: () => createResistor(e.rl),
        at: K(7, `c`),
      },
    };
    let o = [t.gnd, r, i];
    let s = [
      ...Y(3, `+F`, 17, `+F`),
      ...r.path().reverse(),
      ...Y(17, `a`, 17, `d`),
      ...X(K(17, `d`), K(13, `d`), 4.8),
    ];
    let c = [
      ...Y(9, `c`, 9, `c`),
      ...X(K(9, `c`), K(5, `c`), 4.8),
      ...Y(5, `c`, 5, `a`),
      ...i.path(),
      ...Y(5, `-F`, 1, `-F`),
      ...Z(),
    ];
    let l = [
      {
        current: `top`,
        points: [...rv(), ...s],
      },
      {
        current: `bottom`,
        points: [
          ...Y(13, `d`, 13, `b`),
          ...X(K(13, `b`), K(14, `b`), 10),
          ...Y(14, `b`, 14, `a`),
          ...t.toGround(),
        ],
      },
    ];
    if (n) {
      a.u1 = {
        key: `u1|MCP6002`,
        build: () => createChip(`MCP6002`),
        at: gv,
      };
      let e = J(`w-back`, K(11, `b`), K(12, `b`), q.yellow);
      let n = J(`w-out`, K(11, `d`), K(9, `d`), q.green);
      o.push(t.link, t.vcc, e, n);
      l.push({
        current: `load`,
        points: [...t.toOut(), ...Y(11, `e`, 11, `d`), ...n.path(), ...Y(9, `d`, 9, `c`), ...c],
      });
    } else {
      let e = J(`w-direct`, K(13, `a`), K(9, `a`), q.yellow);
      o.push(e);
      l.push({
        current: `load`,
        points: [...Y(13, `d`, 13, `a`), ...e.path(), ...Y(9, `a`, 9, `c`), ...c],
      });
    }
    return {
      place: a,
      wires: o,
      flows: l,
      probes: {
        red: U_(K(9, `e`)),
        black: U_(K(5, `e`)),
      },
    };
  },
  amplifier: (e) => {
    let t = _v();
    let n = J(`w-pot-minus`, K(19, `a`), K(19, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-meter-minus`, K(9, `a`), K(9, `-F`), q.black, {
      arch: 4,
    });
    let i = J(`w-in`, K(18, `c`), K(13, `c`), q.yellow);
    let a = K(17, `+F`);
    let o = K(17, `a`);
    return {
      place: {
        u1: {
          key: `u1|MCP6002`,
          build: () => createChip(`MCP6002`),
          at: gv,
        },
        r1: {
          key: `r1|22000|upright`,
          build: () => createResistor(22000, PIN_PITCH * 3),
          at: a.clone().lerp(o, 0.5),
          rot: cv,
        },
        pot: {
          key: `pot|amp`,
          build: createPotentiometer,
          at: K(18, `e`),
          apply: (e, t) => X_(e, t.vin ?? 30),
          interact: {
            type: `knob`,
            param: `vin`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
        rf: {
          key: `rf|${e.rf}|standing`,
          build: () => createUprightResistor(e.rf, PIN_PITCH),
          at: K(11.5, `a`),
        },
        rg: {
          key: `rg|10000|standing`,
          build: () => createUprightResistor(10000),
          at: K(13, `b`),
        },
      },
      wires: [t.gnd, t.link, t.vcc, n, r, i],
      probes: {
        red: U_(K(11, `d`)),
        black: U_(K(9, `d`)),
      },
      flows: [
        {
          current: `pot`,
          points: [
            ...Y(3, `+F`, 17, `+F`),
            ...X(a, o, 5),
            ...Y(17, `a`, 17, `e`),
            ...X(K(17, `e`), K(19, `e`), 8),
            ...Y(19, `e`, 19, `a`),
            ...n.path(),
            ...Y(19, `-F`, 1, `-F`),
          ],
        },
        {
          current: `fb`,
          points: [
            ...t.toOut(),
            ...Y(11, `e`, 11, `a`),
            ...X(K(11, `a`), K(12, `a`), 10),
            ...Y(12, `a`, 12, `b`),
            ...X(K(12, `b`), K(14, `b`), 11),
            ...Y(14, `b`, 14, `a`),
            ...t.toGround(),
          ],
        },
      ],
    };
  },
};
