import {
  createBandedResistor,
  createResistor,
  setResistorBands,
  setResistorHeat,
} from "../../scene/components/discrete.js";
import { createLead } from "../../scene/components/meter.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { B_, H_, K, L_, R_, U_, V_, W_, b_, q, v_, z_ } from "../shared.js";
import { J, X, Y, Z, nv, rv } from "../wire-routing.js";
import { av } from "./leds.js";

export var resistorBoardLayouts = {
  resistor: (e) => {
    let t = J(`w-plus`, K(14, `+F`), K(14, `a`), q.red, {
      arch: 5,
    });
    let n = H_(B_(`plus`), K(19, `a`));
    let r = H_(B_(`minus`), K(22, `-F`));
    return {
      place: {
        r1: {
          key: `r1|${e.ohms}|1W`,
          build: () =>
            createResistor(e.ohms, PIN_PITCH * 5, {
              size: 1.45,
              watts: 1,
            }),
          at: K(16.5, `c`),
        },
        motor: {
          key: `motor`,
          build: V_,
          at: R_,
          rot: z_,
        },
      },
      wires: [
        t,
        {
          id: `motor-red`,
          key: `motor-red`,
          wire: true,
          build: () => createLead(n, q.red, 0.6),
        },
        {
          id: `motor-black`,
          key: `motor-black`,
          wire: true,
          build: () => createLead(r, q.black, 0.6),
        },
      ],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 14, `+F`),
            ...t.path(),
            ...Y(14, `a`, 14, `c`),
            ...X(K(14, `c`), K(19, `c`), 5.6),
            ...Y(19, `c`, 19, `a`),
            ...nv(n).reverse(),
            b_(v_(-2, 19, -6).multiplyScalar(L_), R_, z_),
            b_(v_(2, 19, -6).multiplyScalar(L_), R_, z_),
            ...nv(r),
            ...Y(22, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  "colour-code": (e) => {
    let t = [e.band1, e.band2, e.mult, e.tol];
    return {
      place: {
        r1: {
          key: `r1|bands`,
          build: () => createBandedResistor(t, PIN_PITCH * 4),
          apply: (e, t) => setResistorBands(e, [t.band1, t.band2, t.mult, t.tol], `Resistor`),
          at: K(15, `c`),
        },
      },
      probes: {
        red: U_(K(17, `e`)),
        black: U_(K(13, `e`)),
      },
      power: `meter`,
    };
  },
  series: (e) => {
    let t = J(`w-plus`, K(5, `+F`), K(5, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(14, `a`), K(14, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|${e.r1}`,
          build: () => createResistor(e.r1),
          at: K(7, `b`),
        },
        r2: {
          key: `r2|${e.r2}`,
          build: () => createResistor(e.r2),
          at: K(11, `c`),
        },
        "led-red": {
          at: K(13.5, `e`),
        },
      },
      wires: [t, n],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 5, `+F`),
            ...t.path(),
            ...Y(5, `a`, 5, `b`),
            ...X(K(5, `b`), K(9, `b`), 4.8),
            ...Y(9, `b`, 9, `c`),
            ...X(K(9, `c`), K(13, `c`), 4.8),
            ...Y(13, `c`, 13, `e`),
            ...X(K(13, `e`), K(14, `e`), 12),
            ...Y(14, `e`, 14, `a`),
            ...n.path(),
            ...Y(14, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  parallel: (e) => {
    let t = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|${e.r1}`,
          build: () => createResistor(e.r1),
          at: K(10, `b`),
        },
        r2: {
          key: `r2|${e.r2}`,
          build: () => createResistor(e.r2),
          at: K(10, `d`),
        },
        "led-red": {
          at: K(12.5, `e`),
        },
      },
      wires: [t, n],
      flows: [
        {
          current: `main`,
          points: [...rv(), ...Y(3, `+F`, 8, `+F`), ...t.path(), ...Y(8, `a`, 8, `b`)],
        },
        {
          current: `a`,
          points: [...X(K(8, `b`), K(12, `b`), 4.8), ...Y(12, `b`, 12, `e`)],
        },
        {
          current: `b`,
          points: [...Y(8, `b`, 8, `d`), ...X(K(8, `d`), K(12, `d`), 4.8), ...Y(12, `d`, 12, `e`)],
        },
        {
          current: `main`,
          points: [
            ...X(K(12, `e`), K(13, `e`), 12),
            ...Y(13, `e`, 13, `a`),
            ...n.path(),
            ...Y(13, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  divider: (e) => {
    let t = J(`w-plus`, K(16, `+F`), K(16, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(7, `a`), K(7, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|${e.r1}`,
          build: () => createResistor(e.r1),
          at: K(14, `b`),
        },
        r2: {
          key: `r2|${e.r2}|5`,
          build: () => createResistor(e.r2, PIN_PITCH * 5),
          at: K(9.5, `c`),
        },
      },
      wires: [t, n],
      probes: {
        red: U_(K(16, `e`)),
        black: W_(K(12, `d`), 1),
      },
      probes2: {
        red: W_(K(12, `e`), -1),
        black: U_(K(7, `e`)),
      },
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 16, `+F`),
            ...t.path(),
            ...Y(16, `a`, 16, `b`),
            ...X(K(16, `b`), K(12, `b`), 4.8),
            ...Y(12, `b`, 12, `c`),
            ...X(K(12, `c`), K(7, `c`), 4.8),
            ...Y(7, `c`, 7, `a`),
            ...n.path(),
            ...Y(7, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  power: (e) => {
    let t = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let r = e.watts >= 1;
    return {
      place: {
        battery: av(e),
        r1: {
          key: `r1|${e.ohms}|${e.watts}|power`,
          build: () =>
            createResistor(
              e.ohms,
              PIN_PITCH * 5,
              r
                ? {
                    size: 1.45,
                    watts: 1,
                  }
                : {
                    watts: `¼`,
                  },
            ),
          at: K(10.5, `c`),
          apply: (e) => {
            e.userData.tick = (t) => setResistorHeat(e, t.resHeat ?? 0);
          },
        },
      },
      wires: [t, n],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 8, `+F`),
            ...t.path(),
            ...Y(8, `a`, 8, `c`),
            ...X(K(8, `c`), K(13, `c`), r ? 6.4 : 4.8),
            ...Y(13, `c`, 13, `a`),
            ...n.path(),
            ...Y(13, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  bridge: (e) => {
    let t = J(`w-plus`, K(5, `+F`), K(5, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-plus-2`, K(15, `+F`), K(15, `a`), q.red, {
      arch: 5,
    });
    let i = J(`w-minus-2`, K(20, `a`), K(20, `-F`), q.black, {
      arch: 4,
    });
    let a = J(`w-link`, K(16, `c`), K(22, `c`), q.yellow);
    return {
      place: {
        r1: {
          key: `r1|1000`,
          build: () => createResistor(1000),
          at: K(7, `b`),
        },
        r2: {
          key: `r2|1000`,
          build: () => createResistor(1000),
          at: K(11, `c`),
        },
        pot: {
          key: `pot|bridge`,
          at: K(16, `e`),
          interact: {
            type: `knob`,
            param: `pot`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
        rx: {
          key: `rx|${e.rx}`,
          build: () => createResistor(e.rx),
          at: K(18, `b`),
        },
      },
      wires: [t, n, r, i, a],
      probes: {
        red: U_(K(22, `e`)),
        black: U_(K(9, `e`)),
      },
      flows: [
        {
          current: `left`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 5, `+F`),
            ...t.path(),
            ...Y(5, `a`, 5, `b`),
            ...X(K(5, `b`), K(9, `b`), 4.8),
            ...Y(9, `b`, 9, `c`),
            ...X(K(9, `c`), K(13, `c`), 4.8),
            ...Y(13, `c`, 13, `a`),
            ...n.path(),
            ...Y(13, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `right`,
          points: [
            ...Y(5, `+F`, 15, `+F`),
            ...r.path(),
            ...Y(15, `a`, 15, `e`),
            ...X(K(15, `e`), K(16, `e`), 7),
            ...Y(16, `e`, 16, `b`),
            ...X(K(16, `b`), K(20, `b`), 4.8),
            ...Y(20, `b`, 20, `a`),
            ...i.path(),
            ...Y(20, `-F`, 13, `-F`),
          ],
        },
      ],
    };
  },
  pot: (e) => {
    let t = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(14, `a`), K(14, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        pot: {
          at: K(9, `e`),
          interact: {
            type: `knob`,
            param: `pot`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(11, `b`),
        },
        "led-red": {
          at: K(13.5, `d`),
        },
      },
      wires: [t, n],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 8, `+F`),
            ...t.path(),
            ...Y(8, `a`, 8, `e`),
            ...X(K(8, `e`), K(9, `e`), 7),
            ...Y(9, `e`, 9, `b`),
            ...X(K(9, `b`), K(13, `b`), 4.8),
            ...Y(13, `b`, 13, `d`),
            ...X(K(13, `d`), K(14, `d`), 12),
            ...Y(14, `d`, 14, `a`),
            ...n.path(),
            ...Y(14, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
};
