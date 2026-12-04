import { createResistor, createTransistor } from "../../scene/components/discrete.js";
import { K, U_, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";
import { lv } from "./capacitors.js";

export var extraResistorBoardLayouts = {
  e12: (e) => {
    let t = e.join !== `parallel`;
    let n = (t) => ({
      key: `r1|${e.r1}`,
      build: () => createResistor(e.r1),
      at: t,
    });
    let r = (t) => ({
      key: `r2|${e.r2}`,
      build: () => createResistor(e.r2),
      at: t,
    });
    if (t) {
      return {
        place: {
          r1: n(K(9, `b`)),
          r2: r(K(13, `c`)),
        },
        probes: {
          red: U_(K(15, `e`)),
          black: U_(K(7, `e`)),
        },
      };
    } else {
      return {
        place: {
          r1: n(K(11, `b`)),
          r2: r(K(11, `d`)),
        },
        probes: {
          red: U_(K(13, `e`)),
          black: U_(K(9, `e`)),
        },
      };
    }
  },
  pullup: (e) => {
    let t = e.pull === `up`;
    let n = J(`w-plus`, K(20, `+F`), K(20, `a`), q.red, {
      arch: 5,
    });
    let r = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let i = J(`w-button`, K(16, t ? `-F` : `+F`), K(16, `a`), t ? q.black : q.red, {
      arch: t ? 4 : 5,
    });
    let a =
      e.pull === `none`
        ? null
        : J(`w-pull`, K(8, `a`), K(8, t ? `+F` : `-F`), t ? q.red : q.black, {
            arch: t ? 5 : 4,
          });
    let o = [
      {
        current: `main`,
        points: [
          ...rv(),
          ...Y(3, `+F`, 20, `+F`),
          ...n.path(),
          ...Y(20, `a`, 20, `b`),
          ...X(K(20, `b`), K(19, `b`), 12),
          ...Y(19, `b`, 19, `c`),
          ...X(K(19, `c`), K(15, `c`), 4.8),
          ...Y(15, `c`, 15, `b`),
          ...X(K(15, `b`), K(13, `b`), 6),
          ...Y(13, `b`, 13, `a`),
          ...r.path(),
          ...Y(13, `-F`, 1, `-F`),
          ...Z(),
        ],
      },
    ];
    if (a && !t) {
      o.push({
        current: `pull`,
        points: [
          ...Y(3, `+F`, 16, `+F`),
          ...i.path(),
          ...Y(16, `a`, 16, `e`),
          ...X(K(16, `e`), K(14, `e`), 9),
          ...Y(14, `e`, 14, `d`),
          ...X(K(14, `d`), K(8, `d`), 4.8),
          ...Y(8, `d`, 8, `a`),
          ...a.path(),
          ...Y(8, `-F`, 1, `-F`),
        ],
      });
    }
    if (t) {
      o.push({
        current: `pull`,
        points: [
          ...Y(3, `+F`, 8, `+F`),
          ...a.path().reverse(),
          ...Y(8, `a`, 8, `d`),
          ...X(K(8, `d`), K(14, `d`), 4.8),
          ...Y(14, `d`, 14, `e`),
          ...X(K(14, `e`), K(16, `e`), 9),
          ...Y(16, `e`, 16, `a`),
          ...i.path().reverse(),
          ...Y(16, `-F`, 1, `-F`),
        ],
      });
    }
    return {
      place: {
        "led-red": {
          at: K(19.5, `b`),
          rot: Y_,
        },
        r1: {
          key: `r1|220|c`,
          build: () => createResistor(220),
          at: K(17, `c`),
        },
        t1: {
          key: `t1|2N7000`,
          build: () =>
            createTransistor(`2N7000`, {
              mosfet: true,
            }),
          at: K(14, `b`),
        },
        button: {
          at: lv(15),
        },
        ...(a && {
          rp: {
            key: `rp|10000|6`,
            build: () => createResistor(10000, 15.24),
            at: K(11, `d`),
          },
        }),
      },
      wires: [n, r, i, ...(a ? [a] : [])],
      flows: o,
    };
  },
};
