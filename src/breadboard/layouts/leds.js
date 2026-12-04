import { createDiode, createResistor, createWireLink } from "../../scene/components/discrete.js";
import { createPowerSupply } from "../../scene/components/power-supply.js";
import { K, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";

export var av = (e) => ({
  key: `battery|${e.cells * 1.5}`,
  build: () => createPowerSupply(e.cells * 1.5),
});
function ov(e, { r1: t, led: n = {}, battery: r } = {}) {
  let i = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
    arch: 5,
  });
  let a = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
    arch: 4,
  });
  return {
    place: {
      ...(r && {
        battery: r,
      }),
      r1: {
        at: K(10, `c`),
        ...t,
      },
      "led-red": {
        at: K(12.5, `e`),
        ...n,
      },
    },
    wires: [i, a],
    flows: [
      {
        current: `main`,
        points: [
          ...rv(),
          ...Y(3, `+F`, 8, `+F`),
          ...i.path(),
          ...Y(8, `a`, 8, `c`),
          ...X(K(8, `c`), K(12, `c`), 4.8),
          ...Y(12, `c`, 12, `e`),
          ...X(K(12, `e`), K(13, `e`), 12),
          ...Y(13, `e`, 13, `a`),
          ...a.path(),
          ...Y(13, `-F`, 1, `-F`),
          ...Z(),
        ],
      },
    ],
  };
}
export var ledBoardLayouts = {
  "led-polarity": (e) =>
    ov(e, {
      r1: {
        key: `r1|220`,
        build: () => createResistor(220),
      },
      led: {
        rot: e.flip === `reverse` ? Y_ : undefined,
      },
    }),
  "led-colours": (e) =>
    ov(e, {
      r1: {
        key: `r1|100`,
        build: () => createResistor(100),
      },
      battery: av(e),
    }),
  "led-burn": (e) =>
    ov(e, {
      r1: {
        key: `r1|${e.ohms}`,
        build: () => (e.ohms ? createResistor(e.ohms) : createWireLink()),
      },
      led: {
        key: e.ohms ? `led-red` : `led-red|doomed`,
      },
    }),
  diode: (e) => {
    let t = J(`w-plus`, K(5, `+F`), K(5, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(14, `a`), K(14, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|100`,
          build: () => createResistor(100),
          at: K(7, `c`),
        },
        d1: {
          at: K(11, `b`),
          rot: e.dir === `reverse` ? Y_ : undefined,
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
            ...Y(5, `a`, 5, `c`),
            ...X(K(5, `c`), K(9, `c`), 4.8),
            ...Y(9, `c`, 9, `b`),
            ...X(K(9, `b`), K(13, `b`), 4.2),
            ...Y(13, `b`, 13, `e`),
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
  rectifier: (e) => {
    let t = e.build !== `one`;
    let n = (e, t, n) => {
      let r = n.clone().sub(t);
      let i = Math.hypot(r.x, r.z);
      return {
        key: `${e}|stand|${i.toFixed(2)}`,
        build: () => createDiode(i),
        at: t.clone().lerp(n, 0.5),
        rot: [0, Math.atan2(-r.z, r.x), 0],
      };
    };
    let r = [...X(K(9, `d`), K(13, `d`), 4.8), ...Y(13, `d`, 13, `e`), ...X(K(13, `e`), K(14, `e`), 12)];
    let i = {
      battery: {
        key: `battery|ac6`,
        build: () =>
          createPowerSupply(6, {
            mode: `ac`,
          }),
      },
      d1: n(`d1`, K(8, `+F`), K(9, `a`)),
      r1: {
        key: `r1|470`,
        build: () => createResistor(470),
        at: K(11, `d`),
      },
      "led-red": {
        at: K(13.5, `e`),
      },
    };
    let a = [...rv(), ...Y(3, `+F`, 8, `+F`), ...X(K(8, `+F`), K(9, `a`), 4.8), ...Y(9, `a`, 9, `d`), ...r];
    if (!t) {
      let e = J(`w-minus`, K(14, `a`), K(14, `-F`), q.black, {
        arch: 4,
      });
      return {
        place: i,
        wires: [e],
        flows: [
          {
            current: `pos`,
            points: [...a, ...Y(14, `e`, 14, `a`), ...e.path(), ...Y(14, `-F`, 1, `-F`), ...Z()],
          },
        ],
      };
    }
    i.d3 = n(`d3`, K(10, `-F`), K(9, `b`));
    i.d4 = n(`d4`, K(14, `a`), K(13, `-F`));
    i.d2 = n(`d2`, K(14, `b`), K(16, `+F`));
    let o = (e) => [...e].reverse();
    return {
      place: i,
      wires: [],
      flows: [
        {
          current: `pos`,
          points: [
            ...a,
            ...Y(14, `e`, 14, `a`),
            ...X(K(14, `a`), K(13, `-F`), 4.8),
            ...Y(13, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `neg`,
          points: [
            ...o(Z()),
            ...Y(1, `-F`, 10, `-F`),
            ...X(K(10, `-F`), K(9, `b`), 4.8),
            ...Y(9, `b`, 9, `d`),
            ...r,
            ...Y(14, `e`, 14, `b`),
            ...X(K(14, `b`), K(16, `+F`), 4.8),
            ...Y(16, `+F`, 3, `+F`),
            ...o(rv()),
          ],
        },
      ],
    };
  },
  "led-series": (e) => {
    let t = J(`w-plus`, K(7, `+F`), K(7, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-link`, K(12, `b`), K(14, `b`), q.yellow, {
      arch: 3,
    });
    let r = J(`w-minus`, K(15, `a`), K(15, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        battery: av(e),
        r1: {
          key: `r1|47`,
          build: () => createResistor(47),
          at: K(9, `b`),
        },
        "led-red": {
          at: K(11.5, `d`),
        },
        "led-red-2": {
          at: K(14.5, `d`),
        },
      },
      wires: [t, n, r],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 7, `+F`),
            ...t.path(),
            ...Y(7, `a`, 7, `b`),
            ...X(K(7, `b`), K(11, `b`), 4.8),
            ...Y(11, `b`, 11, `d`),
            ...X(K(11, `d`), K(12, `d`), 12),
            ...Y(12, `d`, 12, `b`),
            ...n.path(),
            ...Y(14, `b`, 14, `d`),
            ...X(K(14, `d`), K(15, `d`), 12),
            ...Y(15, `d`, 15, `a`),
            ...r.path(),
            ...Y(15, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
};
