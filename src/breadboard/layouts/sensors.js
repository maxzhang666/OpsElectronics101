import { setDeskLamp } from "../../scene/components/controls-and-sensors.js";
import { createMagnet, createResistor, createThermistor } from "../../scene/components/discrete.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { C_, E_, K, S_, T_, U_, q, v_ } from "../shared.js";
import { J, X, Y, Z, rv } from "../wire-routing.js";

function pv(e, t) {
  return [
    ...rv(),
    ...Y(3, `+F`, 5, `+F`),
    ...e.path(),
    ...Y(6, `b`, 6, `a`),
    ...X(K(6, `a`), K(10, `a`), 4.8),
    ...Y(10, `a`, 10, `c`),
    ...X(K(10, `c`), K(11, `c`), 12),
    ...Y(11, `c`, 11, `b`),
    ...X(K(11, `b`), K(13, `b`), 6),
    ...Y(13, `b`, 13, `a`),
    ...t.path(),
    ...Y(13, `-F`, 1, `-F`),
    ...Z(),
  ];
}
export var mv = v_(-S_ + 12, -4, E_ - 19);
export function hv(e) {
  let t = e.clone().setY(e.y + 7);
  let n = mv.clone().sub(e);
  let r = [0, Math.atan2(n.x, n.z), 0];
  return {
    at: mv,
    rot: r,
    apply: (e, n) =>
      setDeskLamp(e, t, {
        at: mv,
        rot: r,
        on: n.light > 0,
        level: n.light / 100,
        floorY: C_,
      }),
  };
}
export var sensorBoardLayouts = {
  "ldr-meter": () => {
    let e = K(14.5, `c`);
    return {
      place: {
        ldr: {
          at: e,
        },
        lamp: hv(e),
      },
      probes: {
        red: U_(K(15, `e`)),
        black: U_(K(14, `e`)),
      },
    };
  },
  "night-light": () => {
    let e = K(12.5, `e`);
    let t = J(`w-plus`, K(5, `+F`), K(6, `b`), q.red, {
      arch: 5,
    });
    let n = J(`w-plus-2`, K(8, `+F`), K(8, `e`), q.red, {
      arch: 8,
    });
    let r = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let i = [...r.path(), ...Y(13, `-F`, 1, `-F`), ...Z()];
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(8, `a`),
        },
        rb: {
          key: `rb|100000`,
          build: () => createResistor(100000),
          at: K(10, `d`),
        },
        "led-red": {
          at: K(10.5, `c`),
        },
        t1: {
          at: K(12, `b`),
        },
        ldr: {
          at: e,
        },
        lamp: hv(e),
      },
      wires: [t, n, r],
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 5, `+F`),
            ...t.path(),
            ...Y(6, `b`, 6, `a`),
            ...X(K(6, `a`), K(10, `a`), 4.8),
            ...Y(10, `a`, 10, `c`),
            ...X(K(10, `c`), K(11, `c`), 12),
            ...Y(11, `c`, 11, `b`),
            ...X(K(11, `b`), K(13, `b`), 6),
            ...Y(13, `b`, 13, `a`),
            ...i,
          ],
        },
        {
          current: `divider`,
          points: [
            ...Y(5, `+F`, 8, `+F`),
            ...n.path(),
            ...Y(8, `e`, 8, `d`),
            ...X(K(8, `d`), K(12, `d`), 4.8),
            ...Y(12, `d`, 12, `e`),
            ...X(K(12, `e`), K(13, `e`), 7),
            ...Y(13, `e`, 13, `a`),
          ],
        },
        {
          current: `base`,
          points: [...Y(12, `d`, 12, `b`), ...X(K(12, `b`), K(13, `b`), 6)],
        },
      ],
    };
  },
  thermistor: () => {
    let e = J(`w-plus`, K(14, `+F`), K(14, `a`), q.red, {
      arch: 5,
    });
    let t = J(`w-minus`, K(9, `a`), K(9, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        therm: {
          at: K(13.5, `c`),
        },
        r1: {
          key: `r1|10000`,
          build: () => createResistor(10000),
          at: K(11, `b`),
        },
      },
      wires: [e, t],
      probes: {
        red: U_(K(13, `e`)),
        black: U_(K(9, `e`)),
      },
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 14, `+F`),
            ...e.path(),
            ...Y(14, `a`, 14, `c`),
            ...X(K(14, `c`), K(13, `c`), 8),
            ...Y(13, `c`, 13, `b`),
            ...X(K(13, `b`), K(9, `b`), 4.8),
            ...Y(9, `b`, 9, `a`),
            ...t.path(),
            ...Y(9, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  "heat-alarm": () => {
    let e = J(`w-plus`, K(5, `+F`), K(6, `b`), q.red, {
      arch: 5,
    });
    let t = J(`w-plus-2`, K(14, `+F`), K(14, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let r = J(`w-minus-2`, K(8, `e`), K(8, `-F`), q.black, {
      arch: 8,
    });
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(8, `a`),
        },
        rb: {
          key: `rb|2400`,
          build: () => createResistor(2400),
          at: K(10, `d`),
        },
        "led-red": {
          at: K(10.5, `c`),
        },
        t1: {
          at: K(12, `b`),
        },
        therm: {
          key: `therm|wide`,
          build: () => createThermistor(PIN_PITCH * 2),
          at: K(13, `e`),
        },
      },
      wires: [e, t, n, r],
      flows: [
        {
          current: `main`,
          points: pv(e, n),
        },
        {
          current: `divider`,
          points: [
            ...Y(5, `+F`, 14, `+F`),
            ...t.path(),
            ...Y(14, `a`, 14, `e`),
            ...X(K(14, `e`), K(12, `e`), 6.2),
            ...Y(12, `e`, 12, `d`),
            ...X(K(12, `d`), K(8, `d`), 4.8),
            ...Y(8, `d`, 8, `e`),
            ...r.path(),
          ],
        },
        {
          current: `base`,
          points: [...Y(12, `d`, 12, `b`), ...X(K(12, `b`), K(13, `b`), 6)],
        },
      ],
    };
  },
  "night-set": () => {
    let e = K(12.5, `e`);
    let t = J(`w-plus`, K(5, `+F`), K(6, `b`), q.red, {
      arch: 5,
    });
    let n = J(`w-plus-2`, K(17, `+F`), K(17, `a`), q.red, {
      arch: 5,
    });
    let r = J(`w-minus`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(8, `a`),
        },
        rb: {
          key: `rb|10000`,
          build: () => createResistor(10000),
          at: K(14, `c`),
        },
        "led-red": {
          at: K(10.5, `c`),
        },
        t1: {
          at: K(12, `b`),
        },
        trim: {
          at: K(16, `e`),
        },
        ldr: {
          at: e,
        },
        lamp: hv(e),
      },
      wires: [t, n, r],
      flows: [
        {
          current: `main`,
          points: pv(t, r),
        },
        {
          current: `divider`,
          points: [
            ...Y(5, `+F`, 17, `+F`),
            ...n.path(),
            ...Y(17, `a`, 17, `e`),
            ...X(K(17, `e`), K(16, `e`), 5),
            ...Y(16, `e`, 16, `c`),
            ...X(K(16, `c`), K(12, `c`), 4.8),
            ...Y(12, `c`, 12, `e`),
            ...X(K(12, `e`), K(13, `e`), 7),
            ...Y(13, `e`, 13, `a`),
          ],
        },
        {
          current: `base`,
          points: [...Y(12, `c`, 12, `b`), ...X(K(12, `b`), K(13, `b`), 6)],
        },
      ],
    };
  },
  hall: (e) => {
    let t = J(`w-plus`, K(7, `+F`), K(7, `b`), q.red, {
      arch: 5,
    });
    let n = J(`w-vcc`, K(14, `+F`), K(14, `a`), q.red, {
      arch: 5,
    });
    let r = J(`w-gnd`, K(13, `a`), K(13, `-F`), q.black, {
      arch: 4,
    });
    let i = K(13, `d`);
    let a = i.z - 0.8 - 1.2;
    let o = e.magnet !== `away`;
    return {
      place: {
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(9, `a`),
        },
        "led-red": {
          at: K(11.5, `b`),
        },
        hall: {
          at: i,
          rot: [0, Math.PI, 0],
        },
        magnet: {
          key: `magnet|hall`,
          build: () => {
            let e = createMagnet();
            e.userData.part = {
              name: `Magnet`,
              desc: `Click it to move it: away, its south pole to the chip, or its north pole.`,
            };
            return e;
          },
          at: o ? v_(i.x, C_, a - 8) : v_(16, -4, T_ + 8),
          rot: o ? [0, e.magnet === `south` ? Math.PI / 2 : -Math.PI / 2, 0] : [0, 0.5, 0],
        },
      },
      wires: [t, n, r],
      flows: [
        {
          current: `chip`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 14, `+F`),
            ...n.path(),
            ...Y(14, `a`, 14, `d`),
            ...X(K(14, `d`), K(13, `d`), 5),
            ...Y(13, `d`, 13, `a`),
            ...r.path(),
            ...Y(13, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
        {
          current: `main`,
          points: [
            ...t.path(),
            ...Y(7, `b`, 7, `a`),
            ...X(K(7, `a`), K(11, `a`), 4.8),
            ...Y(11, `a`, 11, `b`),
            ...X(K(11, `b`), K(12, `b`), 12),
            ...Y(12, `b`, 12, `d`),
            ...X(K(12, `d`), K(13, `d`), 5),
          ],
        },
      ],
    };
  },
  reed: (e) => {
    let t = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(19, `a`), K(19, `-F`), q.black, {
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
        reed: {
          at: K(16, `b`),
        },
        magnet: {
          at: e.magnet ? K(16, `c`).setZ(7.6) : v_(11, -4, T_ + 8),
          rot: e.magnet ? [0, 0, 0] : [0, 0.5, 0],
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
            ...X(K(8, `c`), K(12, `c`), 4.8),
            ...Y(12, `c`, 12, `e`),
            ...X(K(12, `e`), K(13, `e`), 12),
            ...Y(13, `e`, 13, `b`),
            ...X(K(13, `b`), K(19, `b`), 4.4),
            ...Y(19, `b`, 19, `a`),
            ...n.path(),
            ...Y(19, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
};
