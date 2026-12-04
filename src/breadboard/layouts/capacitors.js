import {
  createCeramicCapacitor,
  createDiode,
  createElectrolyticCapacitor,
  createResistor,
} from "../../scene/components/discrete.js";
import { createPowerSupply } from "../../scene/components/power-supply.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { K, Y_, g_, h_, q } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";

export var lv = (e) => K(e, `e`).setZ(g_.z);
var uv = (e, t) => ({
  key: `c1|${e.uf}`,
  build: () => createElectrolyticCapacitor(e.uf),
  at: t,
});
export var capacitorBoardLayouts = {
  "cap-charge": (e) => {
    let t = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-button`, K(12, `b`), K(17, `b`), q.yellow, {
      arch: 5,
    });
    let i = J(`w-button-minus`, K(19, `a`), K(19, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|${e.ohms}`,
          build: () => createResistor(e.ohms),
          at: K(10, `c`),
        },
        c1: uv(e, K(12.5, `e`)),
        button: {
          at: lv(18),
        },
      },
      wires: [t, n, r, i],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 8, `+F`),
            ...t.path(),
            ...Y(8, `a`, 8, `c`),
            ...X(K(8, `c`), K(12, `c`), 4.8),
            ...Y(12, `c`, 12, `e`),
            ...X(K(12, `e`), K(13, `e`), 14),
            ...Y(13, `e`, 13, `a`),
            ...n.path(),
            ...Y(13, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `button`,
          points: [
            ...Y(12, `e`, 12, `b`),
            ...r.path(),
            ...Y(17, `b`, 17, `e`),
            ...X(K(17, `e`), K(19, `e`), 8),
            ...Y(19, `e`, 19, `a`),
            ...i.path(),
            ...Y(19, `-F`, 13, `-F`),
            ...n.path().reverse(),
            ...Y(13, `a`, 13, `e`),
            ...X(K(13, `e`), K(12, `e`), 14),
          ],
        },
      ],
    };
  },
  "cap-pair": (e) => {
    let t = e.pair === `series`;
    let n = e.pair === `parallel`;
    let r = t ? 16 : n ? 14 : 13;
    let i = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let a = J(`w-minus`, K(r, `a`), K(r, `-F`), q.black, {
      arch: 4,
    });
    let o = t
      ? J(`w-link`, K(13, `a`), K(15, `a`), q.green, {
          arch: 5,
        })
      : n
        ? J(`w-link`, K(13, `d`), K(14, `d`), q.green, {
            arch: 3,
          })
        : null;
    let s = J(`w-button`, K(12, `b`), K(18, `b`), q.yellow, {
      arch: 5,
    });
    let c = J(`w-button-minus`, K(20, `a`), K(20, `-F`), q.black, {
      arch: 4,
    });
    let l = (e, t) => ({
      key: `${e}|470`,
      build: () => createElectrolyticCapacitor(470),
      at: t,
    });
    let u = [
      ...rv(),
      ...Y(3, `+F`, 8, `+F`),
      ...i.path(),
      ...Y(8, `a`, 8, `c`),
      ...X(K(8, `c`), K(12, `c`), 4.8),
    ];
    let d = [...a.path(), ...Y(r, `-F`, 1, `-F`), ...Z()];
    let f = [...Y(12, `c`, 12, `e`), ...X(K(12, `e`), K(13, `e`), 14)];
    let p = t
      ? [...Y(15, `a`, 15, `e`), ...X(K(15, `e`), K(16, `e`), 14)]
      : [...Y(12, `c`, 12, `a`), ...X(K(12, `a`), K(13, `a`), 14)];
    let m = [
      ...s.path(),
      ...Y(18, `b`, 18, `e`),
      ...X(K(18, `e`), K(20, `e`), 8),
      ...Y(20, `e`, 20, `a`),
      ...c.path(),
      ...Y(20, `-F`, r, `-F`),
      ...a.path().reverse(),
    ];
    let h = (e) => [...e].reverse();
    let ee;
    if (t) {
      let e = [
        ...X(K(12, `e`), K(13, `e`), 14),
        ...Y(13, `e`, 13, `a`),
        ...o.path(),
        ...p,
        ...Y(16, `e`, 16, `a`),
      ];
      ee = [
        {
          current: `main`,
          points: [...u, ...Y(12, `c`, 12, `e`), ...e, ...d],
        },
        {
          current: `button`,
          points: [...Y(12, `e`, 12, `b`), ...m, ...h(e)],
        },
      ];
    } else if (n) {
      let e = [...o.path(), ...Y(14, `d`, 14, `a`)];
      let t = [...Y(14, `a`, 14, `d`), ...h(o.path())];
      ee = [
        {
          current: `main`,
          points: u,
        },
        {
          current: `a`,
          points: [...f, ...Y(13, `e`, 13, `d`), ...e],
        },
        {
          current: `b`,
          points: [...p, ...Y(13, `a`, 13, `d`), ...e],
        },
        {
          current: `main`,
          points: d,
        },
        {
          current: `ba`,
          points: [
            ...Y(12, `e`, 12, `b`),
            ...m,
            ...t,
            ...Y(13, `d`, 13, `e`),
            ...X(K(13, `e`), K(12, `e`), 14),
          ],
        },
        {
          current: `bb`,
          points: [
            ...Y(12, `a`, 12, `b`),
            ...m,
            ...t,
            ...Y(13, `d`, 13, `a`),
            ...X(K(13, `a`), K(12, `a`), 14),
          ],
        },
      ];
    } else {
      ee = [
        {
          current: `main`,
          points: [...u, ...f, ...Y(13, `e`, 13, `a`), ...d],
        },
        {
          current: `button`,
          points: [...Y(12, `e`, 12, `b`), ...m, ...Y(13, `a`, 13, `e`), ...X(K(13, `e`), K(12, `e`), 14)],
        },
      ];
    }
    return {
      place: {
        r1: {
          key: `r1|4700`,
          build: () => createResistor(4700),
          at: K(10, `c`),
        },
        c1: l(`c1`, K(12.5, `e`)),
        ...(t && {
          c2: l(`c2`, K(15.5, `e`)),
        }),
        ...(n && {
          c2: l(`c2`, K(12.5, `a`)),
        }),
        button: {
          at: lv(19),
        },
      },
      wires: [i, a, ...(o ? [o] : []), s, c],
      flows: ee,
    };
  },
  "cap-smooth": (e) => {
    let t = J(`w-led-minus`, K(11, `a`), K(11, `-F`), q.black, {
      arch: 4,
    });
    let n =
      e.smooth &&
      J(`w-minus`, K(7, `a`), K(7, `-F`), q.black, {
        arch: 4,
      });
    let r = K(5, `+F`);
    let i = K(6, `a`);
    let a = i.clone().sub(r);
    return {
      place: {
        battery: {
          key: `battery|ac6`,
          build: () =>
            createPowerSupply(6, {
              mode: `ac`,
            }),
        },
        d1: {
          key: `d1|stand`,
          build: () => createDiode(Math.hypot(a.x, a.z)),
          at: r.clone().lerp(i, 0.5),
          rot: [0, Math.atan2(-a.z, a.x), 0],
        },
        ...(e.smooth && {
          c1: {
            key: `c1|${e.smooth}`,
            build: () => createElectrolyticCapacitor(e.smooth),
            at: K(6.5, `c`),
          },
        }),
        r1: {
          key: `r1|470`,
          build: () => createResistor(470),
          at: K(8, `e`),
        },
        "led-red": {
          at: K(10.5, `d`),
        },
      },
      wires: n ? [n, t] : [t],
      flows: [
        {
          current: `main`,
          points: [...rv(), ...Y(3, `+F`, 5, `+F`), ...X(r, i, 4.8), ...Y(6, `a`, 6, `c`)],
        },
        ...(n
          ? [
              {
                current: `cap`,
                points: [
                  ...X(K(6, `c`), K(7, `c`), 13),
                  ...Y(7, `c`, 7, `a`),
                  ...n.path(),
                  ...Y(7, `-F`, 1, `-F`),
                  ...Z(),
                ],
              },
            ]
          : []),
        {
          current: `led`,
          points: [
            ...Y(6, `c`, 6, `e`),
            ...X(K(6, `e`), K(10, `e`), 4.8),
            ...Y(10, `e`, 10, `d`),
            ...X(K(10, `d`), K(11, `d`), 12),
            ...Y(11, `d`, 11, `a`),
            ...t.path(),
            ...Y(11, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  "cap-delay": (e) => {
    let t = J(`w-plus`, K(9, `+F`), K(9, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(16, `a`), K(16, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-plus-2`, K(21, `+F`), K(21, `a`), q.red, {
      arch: 5,
    });
    let i = K(15, `b`);
    let a = K(15, `-F`);
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(11, `d`),
        },
        "led-red": {
          at: K(13.5, `e`),
        },
        t1: {
          at: K(15, `d`),
        },
        rb: {
          key: `rb|10000`,
          build: () => createResistor(10000),
          at: K(17, `c`),
        },
        rbe: {
          key: `rbe|33000`,
          build: () => createResistor(33000, PIN_PITCH * 3),
          at: i.clone().lerp(a, 0.5),
          rot: [0, Math.PI / 2, 0],
        },
        button: {
          at: lv(20),
        },
        c1: {
          key: `c1|${e.uf}|bent`,
          build: () =>
            createElectrolyticCapacitor(e.uf, {
              minusTo: K(20, `-F`).sub(K(20, `a`)),
            }),
          at: K(19.5, `a`),
        },
      },
      wires: [t, n, r],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 9, `+F`),
            ...t.path(),
            ...Y(9, `a`, 9, `d`),
            ...X(K(9, `d`), K(13, `d`), 4.8),
            ...Y(13, `d`, 13, `e`),
            ...X(K(13, `e`), K(14, `e`), 12),
            ...Y(14, `e`, 14, `d`),
            ...X(K(14, `d`), K(16, `d`), 6),
            ...Y(16, `d`, 16, `a`),
            ...n.path(),
            ...Y(16, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `press`,
          points: [
            ...Y(9, `+F`, 21, `+F`),
            ...r.path(),
            ...Y(21, `a`, 21, `e`),
            ...X(K(21, `e`), K(19, `e`), 9),
            ...Y(19, `e`, 19, `c`),
          ],
        },
        {
          current: `cap`,
          points: [...Y(19, `c`, 19, `a`), ...X(K(19, `a`), K(20, `-F`), 14), ...Y(20, `-F`, 16, `-F`)],
        },
        {
          current: `rb`,
          points: X(K(19, `c`), K(15, `c`), 4.8),
        },
        {
          current: `base`,
          points: [...Y(15, `c`, 15, `d`), ...X(K(15, `d`), K(16, `d`), 6)],
        },
        {
          current: `rbe`,
          points: [...Y(15, `c`, 15, `b`), ...X(i, a, 4.8)],
        },
      ],
    };
  },
  "cap-fade": (e) => {
    let t = J(`w-plus`, K(10, `+F`), K(10, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(11, `a`), K(11, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-led-minus`, K(15, `a`), K(15, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        c1: uv(e, K(10.5, `c`)),
        r1: {
          key: `r1|470`,
          build: () => createResistor(470),
          at: K(12, `e`),
        },
        "led-red": {
          at: K(14.5, `d`),
        },
      },
      wires: [t, n, r],
      flows: [
        {
          current: `battery`,
          points: [...rv(), ...Y(3, `+F`, 10, `+F`), ...t.path(), ...Y(10, `a`, 10, `c`)],
        },
        {
          current: `cap`,
          points: [...X(K(10, `c`), K(11, `c`), 13), ...Y(11, `c`, 11, `a`), ...n.path()],
        },
        {
          current: `led`,
          points: [
            ...Y(10, `c`, 10, `e`),
            ...X(K(10, `e`), K(14, `e`), 4.8),
            ...Y(14, `e`, 14, `d`),
            ...X(K(14, `d`), K(15, `d`), 12),
            ...Y(15, `d`, 15, `a`),
            ...r.path(),
            ...Y(15, `-F`, 11, `-F`),
          ],
        },
        {
          current: `battery`,
          points: [...Y(11, `-F`, 1, `-F`), ...Z()],
        },
      ],
    };
  },
  "cap-flash": (e) => {
    let t = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-link`, K(13, `c`), K(16, `c`), q.yellow, {
      arch: 4,
    });
    let r = J(`w-minus`, K(17, `a`), K(17, `-F`), q.black, {
      arch: 4,
    });
    let i = J(`w-button`, K(16, `b`), K(20, `b`), q.green, {
      arch: 5,
    });
    let a = J(`w-button-minus`, K(22, `a`), K(22, `-F`), q.black, {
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
          at: K(12.5, `e`),
        },
        c1: uv(e, K(16.5, `e`)),
        button: {
          at: lv(21),
        },
      },
      wires: [t, n, r, i, a],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 8, `+F`),
            ...t.path(),
            ...Y(8, `a`, 8, `c`),
            ...X(K(8, `c`), K(12, `c`), 4.8),
            ...Y(12, `c`, 12, `e`),
            ...X(K(12, `e`), K(13, `e`), 12),
            ...Y(13, `e`, 13, `c`),
            ...n.path(),
            ...Y(16, `c`, 16, `e`),
            ...X(K(16, `e`), K(17, `e`), 16),
            ...Y(17, `e`, 17, `a`),
            ...r.path(),
            ...Y(17, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `button`,
          points: [
            ...Y(16, `e`, 16, `b`),
            ...i.path(),
            ...Y(20, `b`, 20, `e`),
            ...X(K(20, `e`), K(22, `e`), 8),
            ...Y(22, `e`, 22, `a`),
            ...a.path(),
            ...Y(22, `-F`, 17, `-F`),
            ...r.path().reverse(),
            ...Y(17, `a`, 17, `e`),
            ...X(K(17, `e`), K(16, `e`), 16),
          ],
        },
      ],
    };
  },
  flasher: (e) => {
    let t = J(`w-minus`, K(8, `a`), K(8, `-F`), q.black, {
      arch: 4,
    });
    let n = J(`w-minus-2`, K(18, `a`), K(19, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-c1-plus`, K(6, `b`), K(10, `b`), q.yellow);
    let i = J(`w-c1-minus`, K(11, `b`), K(17, `b`), q.blue);
    let a = J(`w-c2-plus`, K(16, `d`), K(14, `d`), q.yellow);
    let o = J(`w-c2-minus`, K(13, `e`), K(7, `e`), q.blue);
    let s = (e, t, n) => ({
      key: e,
      build: () => createResistor(t, PIN_PITCH * 3),
      at: K(n, `+F`).lerp(K(n, `a`), 0.5),
      rot: [0, Math.PI / 2, 0],
    });
    let c = (e) => X(K(e, `+F`), K(e, `a`), 4.8);
    let l = [...X(K(6, `c`), K(8, `c`), 6), ...Y(8, `c`, 8, `a`), ...t.path()];
    let u = [...X(K(16, `c`), K(18, `c`), 6), ...Y(18, `c`, 18, `a`), ...n.path(), ...Y(19, `-F`, 8, `-F`)];
    return {
      place: {
        r1: s(`r1|220|lying`, 220, 5),
        rb: s(`rb|47000|lying`, 47000, 7),
        "led-red": {
          at: K(5.5, `e`),
        },
        t1: {
          at: K(7, `c`),
        },
        c1: {
          key: `c1|${e.c1}`,
          build: () => createElectrolyticCapacitor(e.c1),
          at: K(10.5, `c`),
        },
        c2: {
          key: `c2|${e.c2}|flasher`,
          build: () => createElectrolyticCapacitor(e.c2),
          apply: null,
          at: K(13.5, `c`),
          rot: Y_,
        },
        r2: s(`r2|220|lying`, 220, 15),
        rb2: s(`rb2|47000|lying`, 47000, 17),
        "led-green": {
          at: K(15.5, `e`),
        },
        t2: {
          at: K(17, `c`),
        },
      },
      wires: [t, n, r, i, a, o],
      flows: [
        {
          current: `led1`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 5, `+F`),
            ...c(5),
            ...Y(5, `a`, 5, `e`),
            ...X(K(5, `e`), K(6, `e`), 12),
            ...Y(6, `e`, 6, `c`),
            ...l,
            ...Y(8, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `led2`,
          points: [
            ...Y(5, `+F`, 15, `+F`),
            ...c(15),
            ...Y(15, `a`, 15, `e`),
            ...X(K(15, `e`), K(16, `e`), 12),
            ...Y(16, `e`, 16, `c`),
            ...u,
          ],
        },
        {
          current: `rb1`,
          points: [...Y(5, `+F`, 7, `+F`), ...c(7), ...Y(7, `a`, 7, `c`), ...X(K(7, `c`), K(8, `c`), 6)],
        },
        {
          current: `rb2`,
          points: [
            ...Y(15, `+F`, 17, `+F`),
            ...c(17),
            ...Y(17, `a`, 17, `c`),
            ...X(K(17, `c`), K(18, `c`), 6),
          ],
        },
        {
          current: `rb1c`,
          points: [
            ...Y(5, `+F`, 7, `+F`),
            ...c(7),
            ...Y(7, `a`, 7, `e`),
            ...o.path().reverse(),
            ...Y(13, `e`, 13, `c`),
            ...X(K(13, `c`), K(14, `c`), 11),
            ...Y(14, `c`, 14, `d`),
            ...a.path().reverse(),
            ...Y(16, `d`, 16, `c`),
            ...u,
          ],
        },
        {
          current: `rb2c`,
          points: [
            ...Y(15, `+F`, 17, `+F`),
            ...c(17),
            ...Y(17, `a`, 17, `b`),
            ...i.path().reverse(),
            ...Y(11, `b`, 11, `c`),
            ...X(K(11, `c`), K(10, `c`), 11),
            ...Y(10, `c`, 10, `b`),
            ...r.path().reverse(),
            ...Y(6, `b`, 6, `c`),
            ...l,
            ...Y(8, `-F`, 1, `-F`),
          ],
        },
      ],
    };
  },
  "cap-code": (e) => ({
    place: {
      c1: {
        key: `c1|470`,
        build: () => createElectrolyticCapacitor(470),
        at: K(10.5, `c`),
      },
      c2: {
        key: `c2|facing`,
        build: () =>
          createCeramicCapacitor(`104`, {
            turn: h_ * 36,
            lean: h_ * 14,
          }),
        at: K(15.5, `c`),
      },
    },
  }),
};
