import { m_, unlockAudio } from "../../audio.js";
import { createPiezoBuzzer, createPotentiometer } from "../../scene/components/controls-and-sensors.js";
import {
  createCeramicCapacitor,
  createDiode,
  createElectrolyticCapacitor,
  createResistor,
} from "../../scene/components/discrete.js";
import {
  TIMER_555_PINS,
  createChip,
  createUprightResistor,
} from "../../scene/components/integrated-circuits.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { K, X_, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";
import { lv } from "./capacitors.js";
import { cv } from "./diodes.js";

var yv = lv(12.5);
var bv = () => ({
  key: `u1|TLC555`,
  build: () =>
    createChip(`TLC555`, {
      names: TIMER_555_PINS,
      part: {
        name: `TLC555 timer`,
        desc: `The 555 timer, the CMOS kind (happy on 3 V): two comparators and a latch. Its output goes high when its trigger falls below ⅓ of the supply, low when its threshold passes ⅔.`,
      },
    }),
  at: yv,
});
function xv({ minusBack: e = false } = {}) {
  let t = J(`w-gnd`, K(11, `a`), K(11, `-F`), q.black, {
    arch: 4,
  });
  let n = J(`w-reset`, K(14, `a`), K(14, `+F`), q.red, {
    arch: 5,
  });
  let r = J(`w-link`, K(23, `+F`), K(23, `+B`), q.red);
  let i = J(`w-vcc`, K(11, `j`), K(11, `+B`), q.red, {
    arch: 4,
  });
  let a = e ? J(`w-link-minus`, K(22, `-F`), K(22, `-B`), q.black) : null;
  let o = () => [
    ...rv(),
    ...Y(3, `+F`, 23, `+F`),
    ...r.path(),
    ...Y(23, `+B`, 11, `+B`),
    ...i.path().reverse(),
  ];
  let s = (e = `c`) => [...Y(11, e, 11, `a`), ...t.path(), ...Y(11, `-F`, 1, `-F`), ...Z()];
  return {
    wires: [t, n, r, i, ...(a ? [a] : [])],
    gnd: t,
    reset: n,
    link: r,
    vcc: i,
    linkMinus: a,
    supply: o,
    toGround: s,
  };
}
function Sv() {
  let e = J(`w-led-minus`, K(16, `a`), K(16, `-F`), q.black, {
    arch: 4,
  });
  return {
    place: {
      r3: {
        key: `r3|220`,
        build: () => createResistor(220),
        at: K(15, `b`),
      },
      "led-red": {
        at: K(16.5, `d`),
        rot: Y_,
      },
    },
    wires: [e],
    flow: () => [
      ...Y(11, `j`, 11, `f`),
      ...X(K(11, `f`), K(13, `e`), 5.5),
      ...Y(13, `e`, 13, `b`),
      ...X(K(13, `b`), K(17, `b`), 4.8),
      ...Y(17, `b`, 17, `d`),
      ...X(K(17, `d`), K(16, `d`), 12),
      ...Y(16, `d`, 16, `a`),
      ...e.path(),
      ...Y(16, `-F`, 1, `-F`),
      ...Z(),
    ],
  };
}
function Cv() {
  let e = J(`w-vcc`, K(14, `a`), K(14, `+F`), q.red, {
    arch: 5,
  });
  let t = J(`w-reset`, K(11, `j`), K(11, `+B`), q.red, {
    arch: 4,
  });
  let n = J(`w-gnd`, K(14, `j`), K(14, `-B`), q.black, {
    arch: 4,
  });
  let r = J(`w-link`, K(23, `+F`), K(23, `+B`), q.red);
  let i = J(`w-link-minus`, K(22, `-F`), K(22, `-B`), q.black);
  return {
    wires: [e, t, n, r, i],
    linkMinus: i,
    supply: () => [...rv(), ...Y(3, `+F`, 14, `+F`), ...e.path().reverse()],
    toOut: () => [...Y(14, `a`, 14, `e`), ...X(K(14, `e`), K(12, `f`), 5.5)],
    toGround: () => [
      ...Y(14, `h`, 14, `j`),
      ...n.path(),
      ...Y(14, `-B`, 22, `-B`),
      ...i.path().reverse(),
      ...Y(22, `-F`, 1, `-F`),
      ...Z(),
    ],
  };
}
export var timerBoardLayouts = {
  astable: (e) => {
    let t = xv();
    let n = Sv();
    let r = J(`w-bridge`, K(13, `g`), K(12, `d`), q.yellow, {
      minLevel: 4,
    });
    return {
      place: {
        u1: bv(),
        r1: {
          key: `r1|${e.r1}|standing`,
          build: () => createUprightResistor(e.r1, PIN_PITCH),
          at: K(11.5, `g`),
        },
        r2: {
          key: `r2|${e.r2}|standing`,
          build: () => createUprightResistor(e.r2, PIN_PITCH),
          at: K(12.5, `h`),
        },
        c1: {
          key: `c1|${e.uf}|555`,
          build: () => createElectrolyticCapacitor(e.uf),
          at: K(11.5, `c`),
          rot: Y_,
        },
        ...n.place,
      },
      wires: [...t.wires, ...n.wires, r],
      flows: [
        {
          current: `supply`,
          points: t.supply(),
        },
        {
          current: `led`,
          points: n.flow(),
        },
        {
          current: `charge`,
          points: [
            ...Y(11, `j`, 11, `g`),
            ...X(K(11, `g`), K(12, `g`), 10),
            ...Y(12, `g`, 12, `h`),
            ...X(K(12, `h`), K(13, `h`), 10),
            ...Y(13, `h`, 13, `g`),
            ...r.path(),
            ...Y(12, `d`, 12, `c`),
            ...X(K(12, `c`), K(11, `c`), 9),
            ...t.toGround(),
          ],
        },
        {
          current: `r1`,
          points: [
            ...Y(11, `j`, 11, `g`),
            ...X(K(11, `g`), K(12, `g`), 10),
            ...Y(12, `g`, 12, `f`),
            ...X(K(12, `f`), K(11, `e`), 5.5),
            ...t.toGround(`e`),
          ],
        },
        {
          current: `discharge`,
          points: [
            ...Y(12, `c`, 12, `d`),
            ...r.path().reverse(),
            ...Y(13, `g`, 13, `h`),
            ...X(K(13, `h`), K(12, `h`), 10),
            ...Y(12, `h`, 12, `f`),
            ...X(K(12, `f`), K(11, `e`), 5.5),
            ...Y(11, `e`, 11, `c`),
          ],
        },
      ],
    };
  },
  monostable: (e) => {
    let t = xv({
      minusBack: true,
    });
    let n = Sv();
    let r = J(`w-join`, K(12, `h`), K(13, `h`), q.yellow);
    let i = J(`w-trig`, K(12, `d`), K(7, `d`), q.yellow);
    let a = J(`w-button-minus`, K(5, `a`), K(5, `-F`), q.black, {
      arch: 4,
    });
    let o = K(13.5, `i`);
    return {
      place: {
        u1: bv(),
        r1: {
          key: `r1|${e.r}|standing`,
          build: () => createUprightResistor(e.r, PIN_PITCH),
          at: K(11.5, `g`),
        },
        c1: {
          key: `c1|${e.uf}|555-back`,
          build: () =>
            createElectrolyticCapacitor(e.uf, {
              minusTo: K(14, `-B`).sub(K(14, `i`)),
            }),
          at: o,
        },
        r2: {
          key: `r2|10000|lying`,
          build: () => createResistor(10000, PIN_PITCH * 3),
          at: K(7, `+F`).lerp(K(7, `a`), 0.5),
          rot: cv,
        },
        button: {
          at: lv(6),
        },
        ...n.place,
      },
      wires: [...t.wires, ...n.wires, r, i, a],
      flows: [
        {
          current: `supply`,
          points: t.supply(),
        },
        {
          current: `led`,
          points: n.flow(),
        },
        {
          current: `charge`,
          points: [
            ...Y(11, `j`, 11, `g`),
            ...X(K(11, `g`), K(12, `g`), 10),
            ...Y(12, `g`, 12, `h`),
            ...r.path(),
            ...Y(13, `h`, 13, `i`),
            ...X(K(13, `i`), K(14, `-B`), 8),
            ...Y(14, `-B`, 22, `-B`),
            ...t.linkMinus.path().reverse(),
            ...Y(22, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `pull`,
          points: [
            ...Y(3, `+F`, 7, `+F`),
            ...X(K(7, `+F`), K(7, `a`), 5),
            ...Y(7, `a`, 7, `e`),
            ...X(K(7, `e`), K(5, `e`), 9),
            ...Y(5, `e`, 5, `a`),
            ...a.path(),
            ...Y(5, `-F`, 1, `-F`),
          ],
        },
      ],
    };
  },
  tone: () => {
    let e = Cv();
    let t = J(`w-wiper`, K(8, `c`), K(12, `c`), q.yellow);
    let n = J(`w-bridge`, K(12, `d`), K(13, `g`), q.yellow, {
      minLevel: 4,
    });
    let r = J(`w-out`, K(12, `i`), K(19, `i`), q.green);
    let i = J(`w-buzzer-minus`, K(19, `a`), K(19, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        u1: {
          ...bv(),
          rot: Y_,
        },
        r1: {
          key: `r1|1000|standing`,
          build: () => createUprightResistor(1000, PIN_PITCH),
          at: K(13.5, `c`),
        },
        r2: {
          key: `r2|1000|tone`,
          build: () => createResistor(1000),
          at: K(11, `b`),
        },
        pot: {
          key: `pot|tone`,
          build: createPotentiometer,
          at: K(8, `e`),
          apply: (e, t) => X_(e, t.pot ?? 50),
          interact: {
            type: `knob`,
            param: `pot`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
        c1: {
          key: `c1|ceramic|104`,
          build: () => createCeramicCapacitor(`104`),
          apply: null,
          at: K(13.5, `h`),
        },
        buzzer: {
          key: `buzzer`,
          build: createPiezoBuzzer,
          at: lv(19),
          rot: [0, Math.PI / 2, 0],
          apply: (e) => {
            e.userData.tick = (e) => (e.sound ? unlockAudio(e.freq) : m_());
            e.userData.rest = () => m_();
          },
        },
      },
      wires: [...e.wires, t, n, r, i],
      flows: [
        {
          current: `supply`,
          points: e.supply(),
        },
        {
          current: `out`,
          points: [
            ...e.toOut(),
            ...Y(12, `f`, 12, `i`),
            ...r.path(),
            ...Y(19, `i`, 19, `f`),
            ...X(K(19, `f`), K(19, `e`), 12),
            ...Y(19, `e`, 19, `a`),
            ...i.path(),
            ...Y(19, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `timing`,
          points: [
            ...Y(14, `a`, 14, `c`),
            ...X(K(14, `c`), K(13, `c`), 10),
            ...Y(13, `c`, 13, `b`),
            ...X(K(13, `b`), K(9, `b`), 4.8),
            ...Y(9, `b`, 9, `e`),
            ...X(K(9, `e`), K(8, `e`), 8),
            ...Y(8, `e`, 8, `c`),
            ...t.path(),
            ...Y(12, `c`, 12, `d`),
            ...n.path(),
            ...Y(13, `g`, 13, `h`),
            ...X(K(13, `h`), K(14, `h`), 7),
            ...e.toGround(),
          ],
        },
      ],
    };
  },
  pwm: () => {
    let e = Cv();
    let t = J(`w-wiper`, K(13, `b`), K(8, `b`), q.yellow);
    let n = J(`w-bridge`, K(12, `d`), K(13, `g`), q.yellow, {
      minLevel: 4,
    });
    let r = J(`w-led-minus`, K(17, `j`), K(17, `-B`), q.black, {
      arch: 4,
    });
    return {
      place: {
        u1: {
          ...bv(),
          rot: Y_,
        },
        r1: {
          key: `r1|1000|standing`,
          build: () => createUprightResistor(1000, PIN_PITCH),
          at: K(13.5, `c`),
        },
        pot: {
          key: `pot|pwm`,
          build: createPotentiometer,
          at: K(8, `e`),
          apply: (e, t) => X_(e, t.pot ?? 40),
          interact: {
            type: `knob`,
            param: `pot`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
        d1: {
          key: `d1|pwm`,
          build: () => createDiode(PIN_PITCH * 5),
          at: K(9.5, `c`),
        },
        d2: {
          key: `d2|pwm`,
          build: () => createDiode(PIN_PITCH * 3),
          at: K(10.5, `a`),
          rot: Y_,
        },
        c1: {
          key: `c1|ceramic|104`,
          build: () => createCeramicCapacitor(`104`),
          apply: null,
          at: K(13.5, `h`),
        },
        r3: {
          key: `r3|220|back`,
          build: () => createResistor(220),
          at: K(14, `i`),
        },
        "led-red": {
          at: K(16.5, `g`),
        },
      },
      wires: [...e.wires, t, n, r],
      flows: [
        {
          current: `supply`,
          points: e.supply(),
        },
        {
          current: `led`,
          points: [
            ...e.toOut(),
            ...Y(12, `f`, 12, `i`),
            ...X(K(12, `i`), K(16, `i`), 4.8),
            ...Y(16, `i`, 16, `g`),
            ...X(K(16, `g`), K(17, `g`), 12),
            ...Y(17, `g`, 17, `j`),
            ...r.path(),
            ...Y(17, `-B`, 22, `-B`),
            ...e.linkMinus.path().reverse(),
            ...Y(22, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `timing`,
          points: [
            ...Y(14, `a`, 14, `c`),
            ...X(K(14, `c`), K(13, `c`), 10),
            ...Y(13, `c`, 13, `b`),
            ...t.path(),
            ...Y(8, `b`, 8, `e`),
            ...X(K(8, `e`), K(7, `e`), 8),
            ...Y(7, `e`, 7, `c`),
            ...X(K(7, `c`), K(12, `c`), 4.2),
            ...Y(12, `c`, 12, `d`),
            ...n.path(),
            ...Y(13, `g`, 13, `h`),
            ...X(K(13, `h`), K(14, `h`), 7),
            ...e.toGround(),
          ],
        },
      ],
    };
  },
};
