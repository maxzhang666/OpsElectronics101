import { createPotentiometer } from "../../scene/components/controls-and-sensors.js";
import { createResistor, createTransistor } from "../../scene/components/discrete.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { K, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";
import { lv } from "./capacitors.js";
import { av } from "./leds.js";

function fv({ base: e, rb: t = 47000, pnp: n = false }) {
  let r = e === `button`;
  let i = e === `pot`;
  let a = r ? 21 : 19;
  let o = i ? 20 : 19;
  let s = {
    r1: {
      key: `r1|220`,
      build: () => createResistor(220),
      at: K(11, `d`),
    },
    "led-red": {
      at: K(13.5, `e`),
      ...(n && {
        rot: Y_,
      }),
    },
    t1: n
      ? {
          key: `t1|pnp`,
          build: () =>
            createTransistor(`BC557`, {
              pnp: true,
            }),
          at: K(15, `c`),
        }
      : {
          at: K(15, `c`),
        },
    rb: i
      ? {
          key: `rb|${t}|5`,
          build: () => createResistor(t, PIN_PITCH * 5),
          at: K(17.5, `b`),
        }
      : {
          key: `rb|${t}`,
          build: () => createResistor(t),
          at: K(17, `b`),
        },
    ...(r && {
      button: {
        at: lv(20),
      },
    }),
    ...(i && {
      pot: {
        key: `pot|1M`,
        build: () =>
          createPotentiometer({
            ohms: `1 MΩ`,
          }),
        at: K(20, `e`),
        interact: {
          type: `knob`,
          param: `pot`,
          min: 0,
          max: 100,
          sweep: 270,
        },
      },
    }),
  };
  if (n) {
    let e = J(`w-minus`, K(9, `a`), K(9, `-F`), q.black, {
      arch: 5,
    });
    let t = J(`w-plus`, K(16, `+F`), K(16, `a`), q.red, {
      arch: 4,
    });
    let n = J(`w-minus-2`, K(a, `a`), K(a, `-F`), q.black, {
      arch: 5,
    });
    return {
      place: s,
      wires: [e, t, n],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 16, `+F`),
            ...t.path(),
            ...Y(16, `a`, 16, `c`),
            ...X(K(16, `c`), K(14, `c`), 6),
            ...Y(14, `c`, 14, `e`),
            ...X(K(14, `e`), K(13, `e`), 12),
            ...Y(13, `e`, 13, `d`),
            ...X(K(13, `d`), K(9, `d`), 4.8),
            ...Y(9, `d`, 9, `a`),
            ...e.path(),
            ...Y(9, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `base`,
          points: [
            ...X(K(16, `c`), K(15, `c`), 6),
            ...Y(15, `c`, 15, `b`),
            ...X(K(15, `b`), K(19, `b`), 4.8),
            ...Y(19, `b`, 19, `e`),
            ...X(K(19, `e`), K(21, `e`), 9),
            ...Y(21, `e`, 21, `a`),
            ...n.path(),
            ...Y(21, `-F`, 9, `-F`),
          ],
        },
      ],
    };
  }
  let c = J(`w-plus`, K(9, `+F`), K(9, `a`), q.red, {
    arch: 5,
  });
  let l = J(`w-minus`, K(16, `a`), K(16, `-F`), q.black, {
    arch: 4,
  });
  let u = J(`w-plus-2`, K(a, `+F`), K(a, `a`), q.red, {
    arch: 5,
  });
  return {
    place: s,
    wires: [c, l, u],
    flows: [
      {
        current: `main`,
        points: [
          ...rv(),
          ...Y(3, `+F`, 9, `+F`),
          ...c.path(),
          ...Y(9, `a`, 9, `d`),
          ...X(K(9, `d`), K(13, `d`), 4.8),
          ...Y(13, `d`, 13, `e`),
          ...X(K(13, `e`), K(14, `e`), 12),
          ...Y(14, `e`, 14, `c`),
          ...X(K(14, `c`), K(16, `c`), 6),
          ...Y(16, `c`, 16, `a`),
          ...l.path(),
          ...Y(16, `-F`, 1, `-F`),
          ...Z(),
        ],
      },
      {
        current: `base`,
        points: [
          ...Y(9, `+F`, a, `+F`),
          ...u.path(),
          ...Y(a, `a`, a, r || i ? `e` : `b`),
          ...(r ? [...X(K(21, `e`), K(19, `e`), 9), ...Y(19, `e`, 19, `b`)] : []),
          ...(i ? [...X(K(19, `e`), K(20, `e`), 7), ...Y(20, `e`, 20, `b`)] : []),
          ...X(K(o, `b`), K(15, `b`), 4.8),
          ...Y(15, `b`, 15, `c`),
          ...X(K(15, `c`), K(16, `c`), 6),
        ],
      },
    ],
  };
}
export var transistorBoardLayouts = {
  "transistor-control": () =>
    fv({
      base: `pot`,
      rb: 100000,
    }),
  "transistor-switch": () =>
    fv({
      base: `button`,
    }),
  "npn-pnp": (e) =>
    fv({
      base: `button`,
      pnp: e.kind === `pnp`,
    }),
  "transistor-gain": (e) =>
    fv({
      base: `wire`,
      rb: e.rb,
    }),
  darlington: (e) => {
    let t = e.pair === `two`;
    let n = J(`w-plus`, K(5, `+F`), K(5, `a`), q.red, {
      arch: 5,
    });
    let r = J(`w-c`, K(10, `b`), K(14, `b`), q.yellow, {
      arch: 5,
    });
    let i = J(`w-plus-2`, K(21, `+F`), K(21, `a`), q.red, {
      arch: 5,
    });
    let a = t
      ? J(`w-minus`, K(12, `a`), K(11, `-F`), q.black, {
          arch: 4,
        })
      : J(`w-minus`, K(16, `a`), K(16, `-F`), q.black, {
          arch: 4,
        });
    let o = J(`w-e`, K(16, `e`), K(11, `e`), q.green, {
      arch: 6,
    });
    let s = [
      ...rv(),
      ...Y(3, `+F`, 5, `+F`),
      ...n.path(),
      ...Y(5, `a`, 5, `d`),
      ...X(K(5, `d`), K(9, `d`), 4.8),
      ...Y(9, `d`, 9, `e`),
      ...X(K(9, `e`), K(10, `e`), 12),
    ];
    let c = [...Y(10, `e`, 10, `b`), ...r.path(), ...Y(14, `b`, 14, `c`), ...X(K(14, `c`), K(16, `c`), 6)];
    let l = [...a.path(), ...Y(t ? 11 : 16, `-F`, 1, `-F`), ...Z()];
    return {
      place: {
        battery: av({
          cells: 3,
        }),
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(7, `d`),
        },
        "led-red": {
          at: K(9.5, `e`),
        },
        t1: {
          at: K(15, `c`),
        },
        ...(t && {
          t2: {
            at: K(11, `c`),
          },
        }),
        rb: {
          key: `rb|1000|5`,
          build: () => createResistor(1000, PIN_PITCH * 5),
          at: K(17.5, `b`),
        },
        touch: {
          at: K(20.5, `c`),
        },
      },
      wires: t ? [n, r, i, a, o] : [n, r, i, a],
      flows: [
        t
          ? {
              current: `main`,
              points: [
                ...s,
                ...Y(10, `e`, 10, `c`),
                ...X(K(10, `c`), K(12, `c`), 6),
                ...Y(12, `c`, 12, `a`),
                ...l,
              ],
            }
          : {
              current: `main`,
              points: [...s, ...c, ...Y(16, `c`, 16, `a`), ...l],
            },
        ...(t
          ? [
              {
                current: `mid`,
                points: [
                  ...c,
                  ...Y(16, `c`, 16, `e`),
                  ...o.path(),
                  ...Y(11, `e`, 11, `c`),
                  ...X(K(11, `c`), K(12, `c`), 6),
                ],
              },
            ]
          : []),
        {
          current: `base`,
          points: [
            ...Y(5, `+F`, 21, `+F`),
            ...i.path(),
            ...Y(21, `a`, 21, `c`),
            ...X(K(21, `c`), K(20, `c`), 8),
            ...Y(20, `c`, 20, `b`),
            ...X(K(20, `b`), K(15, `b`), 4.8),
            ...Y(15, `b`, 15, `c`),
            ...X(K(15, `c`), K(16, `c`), 6),
          ],
        },
      ],
    };
  },
  "transistor-not": () => {
    let e = J(`w-plus`, K(9, `+F`), K(9, `a`), q.red, {
      arch: 5,
    });
    let t = J(`w-minus`, K(12, `a`), K(11, `-F`), q.black, {
      arch: 4,
    });
    let n = J(`w-minus-2`, K(15, `a`), K(15, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-plus-2`, K(20, `+F`), K(20, `a`), q.red, {
      arch: 5,
    });
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(11, `d`),
        },
        "led-red": {
          at: K(12.5, `e`),
          rot: Y_,
        },
        t1: {
          at: K(14, `c`),
        },
        rb: {
          key: `rb|47000`,
          build: () => createResistor(47000),
          at: K(16, `b`),
        },
        button: {
          at: lv(19),
        },
      },
      wires: [e, t, n, r],
      flows: [
        {
          current: `in`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 9, `+F`),
            ...e.path(),
            ...Y(9, `a`, 9, `d`),
            ...X(K(9, `d`), K(13, `d`), 4.8),
          ],
        },
        {
          current: `led`,
          points: [
            ...Y(13, `d`, 13, `e`),
            ...X(K(13, `e`), K(12, `e`), 12),
            ...Y(12, `e`, 12, `a`),
            ...t.path(),
            ...Y(11, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `tr`,
          points: [
            ...Y(13, `d`, 13, `c`),
            ...X(K(13, `c`), K(15, `c`), 6),
            ...Y(15, `c`, 15, `a`),
            ...n.path(),
            ...Y(15, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `base`,
          points: [
            ...Y(9, `+F`, 20, `+F`),
            ...r.path(),
            ...Y(20, `a`, 20, `e`),
            ...X(K(20, `e`), K(18, `e`), 9),
            ...Y(18, `e`, 18, `b`),
            ...X(K(18, `b`), K(14, `b`), 4.8),
            ...Y(14, `b`, 14, `c`),
            ...X(K(14, `c`), K(15, `c`), 6),
          ],
        },
      ],
    };
  },
};
