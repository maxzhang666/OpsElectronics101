import { createResistor, setSlideSwitch } from "../../scene/components/discrete.js";
import { K, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";
import { lv } from "./capacitors.js";

export var dv = (e, t, n) => ({
  at: e,
  apply: (e, r) => setSlideSwitch(e, n(r[t])),
  interact: {
    type: `toggle`,
    param: t,
  },
});
export var switchBoardLayouts = {
  "push-button": () => {
    let e = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let t = J(`w-minus`, K(15, `a`), K(15, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(10, `c`),
        },
        "led-red": {
          at: K(12.5, `b`),
        },
        button: {
          at: lv(14),
        },
      },
      wires: [e, t],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 8, `+F`),
            ...e.path(),
            ...Y(8, `a`, 8, `c`),
            ...X(K(8, `c`), K(12, `c`), 4.8),
            ...Y(12, `c`, 12, `b`),
            ...X(K(12, `b`), K(13, `b`), 12),
            ...Y(13, `b`, 13, `e`),
            ...X(K(13, `e`), K(15, `e`), 9),
            ...Y(15, `e`, 15, `a`),
            ...t.path(),
            ...Y(15, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  "slide-switch": () => {
    let e = J(`w-plus`, K(14, `+F`), K(14, `a`), q.red, {
      arch: 5,
    });
    let t = J(`w-minus`, K(8, `a`), K(8, `-F`), q.black, {
      arch: 4,
    });
    let n = J(`w-minus-2`, K(20, `a`), K(20, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        s1: dv(K(14, `c`), `sw`, (e) => e === `green`),
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(11, `e`),
        },
        r2: {
          key: `r2|220`,
          build: () => createResistor(220),
          at: K(17, `e`),
        },
        "led-red": {
          at: K(8.5, `d`),
          rot: Y_,
        },
        "led-green": {
          at: K(19.5, `d`),
        },
      },
      wires: [e, t, n],
      flows: [
        {
          current: `main`,
          points: [...rv(), ...Y(3, `+F`, 14, `+F`), ...e.path(), ...Y(14, `a`, 14, `c`)],
        },
        {
          current: `red`,
          points: [
            ...X(K(14, `c`), K(13, `c`), 4),
            ...Y(13, `c`, 13, `e`),
            ...X(K(13, `e`), K(9, `e`), 4.8),
            ...Y(9, `e`, 9, `d`),
            ...X(K(9, `d`), K(8, `d`), 12),
            ...Y(8, `d`, 8, `a`),
            ...t.path(),
            ...Y(8, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `green`,
          points: [
            ...X(K(14, `c`), K(15, `c`), 4),
            ...Y(15, `c`, 15, `e`),
            ...X(K(15, `e`), K(19, `e`), 4.8),
            ...Y(19, `e`, 19, `d`),
            ...X(K(19, `d`), K(20, `d`), 12),
            ...Y(20, `d`, 20, `a`),
            ...n.path(),
            ...Y(20, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  "and-or": (e) => {
    let t = e.wiring === `parallel`;
    let n = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let r = J(`w-plus-2`, K(14, `+F`), K(14, `a`), q.red, {
      arch: 5,
    });
    let i = J(`w-link`, K(9, `e`), K(t ? 15 : 14, `e`), q.yellow, {
      arch: 5,
    });
    let a = J(`w-minus`, K(20, `a`), K(20, `-F`), q.black, {
      arch: 4,
    });
    let o = [
      ...Y(15, `e`, 15, `b`),
      ...X(K(15, `b`), K(19, `b`), 4.8),
      ...Y(19, `b`, 19, `d`),
      ...X(K(19, `d`), K(20, `d`), 12),
      ...Y(20, `d`, 20, `a`),
      ...a.path(),
      ...Y(20, `-F`, 1, `-F`),
      ...Z(),
    ];
    let s = [
      ...n.path(),
      ...Y(8, `a`, 8, `c`),
      ...X(K(8, `c`), K(9, `c`), 4),
      ...Y(9, `c`, 9, `e`),
      ...i.path(),
    ];
    return {
      place: {
        s1: dv(K(8, `c`), `s1`, (e) => !!e),
        s2: dv(K(14, `c`), `s2`, (e) => !!e),
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(17, `b`),
        },
        "led-red": {
          at: K(19.5, `d`),
        },
      },
      wires: t ? [n, r, i, a] : [n, i, a],
      flows: t
        ? [
            {
              current: `main`,
              points: [...rv(), ...Y(3, `+F`, 8, `+F`)],
            },
            {
              current: `a`,
              points: s,
            },
            {
              current: `b`,
              points: [
                ...Y(8, `+F`, 14, `+F`),
                ...r.path(),
                ...Y(14, `a`, 14, `c`),
                ...X(K(14, `c`), K(15, `c`), 4),
                ...Y(15, `c`, 15, `e`),
              ],
            },
            {
              current: `main`,
              points: o,
            },
          ]
        : [
            {
              current: `main`,
              points: [
                ...rv(),
                ...Y(3, `+F`, 8, `+F`),
                ...s,
                ...Y(14, `e`, 14, `c`),
                ...X(K(14, `c`), K(15, `c`), 4),
                ...Y(15, `c`, 15, `e`),
                ...o,
              ],
            },
          ],
    };
  },
  "two-way": () => {
    let e = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let t = J(`w-trav-a`, K(7, `a`), K(15, `a`), q.yellow, {
      arch: 12,
    });
    let n = J(`w-trav-b`, K(9, `e`), K(17, `e`), q.green, {
      arch: 7,
    });
    let r = J(`w-minus`, K(21, `a`), K(21, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        s1: dv(K(8, `c`), `s1`, (e) => e === `right`),
        s2: dv(K(16, `c`), `s2`, (e) => e === `right`),
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(18, `b`),
        },
        "led-red": {
          at: K(20.5, `d`),
        },
      },
      wires: [e, t, n, r],
      flows: [
        {
          current: `main`,
          points: [...rv(), ...Y(3, `+F`, 8, `+F`), ...e.path(), ...Y(8, `a`, 8, `c`)],
        },
        {
          current: `left`,
          points: [
            ...X(K(8, `c`), K(7, `c`), 4),
            ...Y(7, `c`, 7, `a`),
            ...t.path(),
            ...Y(15, `a`, 15, `c`),
            ...X(K(15, `c`), K(16, `c`), 4),
          ],
        },
        {
          current: `right`,
          points: [
            ...X(K(8, `c`), K(9, `c`), 4),
            ...Y(9, `c`, 9, `e`),
            ...n.path(),
            ...Y(17, `e`, 17, `c`),
            ...X(K(17, `c`), K(16, `c`), 4),
          ],
        },
        {
          current: `main`,
          points: [
            ...Y(16, `c`, 16, `b`),
            ...X(K(16, `b`), K(20, `b`), 4.8),
            ...Y(20, `b`, 20, `d`),
            ...X(K(20, `d`), K(21, `d`), 12),
            ...Y(21, `d`, 21, `a`),
            ...r.path(),
            ...Y(21, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
};
