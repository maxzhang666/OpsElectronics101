import { createPotentiometer, createRgbLed, setRgbLed } from "../../scene/components/controls-and-sensors.js";
import { createDiode, createResistor } from "../../scene/components/discrete.js";
import { createPowerSupply } from "../../scene/components/power-supply.js";
import { PIN_PITCH } from "../../scene/primitives.js";
import { K, U_, X_, Y_, q } from "../shared.js";
import { J, X, Y, Z, rv, tv } from "../wire-routing.js";

var sv = [
  {
    k: `r`,
    ohms: 150,
    end: 2,
    from: K(3, `b`),
    to: K(19, `b`),
    leg: 19,
    color: q.red,
  },
  {
    k: `g`,
    ohms: 100,
    end: 7,
    from: K(8, `c`),
    to: K(21, `d`),
    leg: 21,
    color: q.green,
  },
  {
    k: `b`,
    ohms: 100,
    end: 13,
    from: K(14, `a`),
    to: K(22, `a`),
    leg: 22,
    color: q.blue,
  },
];
export var cv = [0, Math.PI / 2, 0];
export var diodeBoardLayouts = {
  zener: (e) => {
    let t = J(`w-plus`, K(17, `+F`), K(17, `a`), q.red, {
      arch: 5,
    });
    let n = J(`w-minus`, K(9, `a`), K(9, `-F`), q.black, {
      arch: 4,
    });
    return {
      place: {
        battery: {
          key: `battery|${e.volts}`,
          build: () => createPowerSupply(e.volts),
        },
        r1: {
          key: `r1|220`,
          build: () => createResistor(220),
          at: K(15, `b`),
        },
        d1: {
          key: `d1|zener`,
          build: () =>
            createDiode(PIN_PITCH * 4, {
              zener: 4.7,
            }),
          at: K(11, `c`),
          rot: e.dir === `forward` ? Y_ : undefined,
        },
      },
      wires: [t, n],
      probes: {
        red: U_(K(13, `e`)),
        black: U_(K(9, `e`)),
      },
      flows: [
        {
          current: `main`,
          points: [
            ...rv(),
            ...Y(3, `+F`, 17, `+F`),
            ...t.path(),
            ...Y(17, `a`, 17, `b`),
            ...X(K(17, `b`), K(13, `b`), 4.8),
            ...Y(13, `b`, 13, `c`),
            ...X(K(13, `c`), K(9, `c`), 4.2),
            ...Y(9, `c`, 9, `a`),
            ...n.path(),
            ...Y(9, `-F`, 1, `-F`),
            ...Z(),
          ],
        },
      ],
    };
  },
  rgb: () => {
    let e = {
      battery: {
        key: `battery|4.5`,
        build: () => createPowerSupply(4.5),
      },
      rgb: {
        key: `rgb`,
        build: () => createRgbLed(),
        at: K(20.5, `c`),
        apply: (e) => {
          e.userData.tick = (t) =>
            t.mix && setRgbLed(e, t.mix.r.level * 255, t.mix.g.level * 255, t.mix.b.level * 255);
        },
      },
    };
    let t = [];
    let n = [
      {
        current: `all`,
        points: rv(),
      },
      {
        current: `gb`,
        points: Y(3, `+F`, 7, `+F`),
      },
    ];
    let r = J(`w-minus`, K(20, `b`), K(20, `-F`), q.black, {
      arch: 4,
    });
    sv.forEach(({ k: r, ohms: i, end: a, from: o, to: s, leg: c, color: l }, u) => {
      let d = K(a, `+F`);
      let f = K(a, `a`);
      e[`r${u + 1}`] = {
        key: `r${u + 1}|${i}|standing`,
        build: () => createResistor(i, PIN_PITCH * 3),
        at: d.clone().lerp(f, 0.5),
        rot: cv,
      };
      e[`pot-${r}`] = {
        key: `pot-${r}`,
        build: createPotentiometer,
        at: K(a + 1, `e`),
        apply: (e, t) => X_(e, t[r] ?? 50),
        interact: {
          type: `knob`,
          param: r,
          min: 0,
          max: 100,
          sweep: 270,
        },
      };
      let p = J(`w-${r}`, o, s, l);
      t.push(p);
      n.push({
        current: r,
        points: [
          ...[Y(3, `+F`, 2, `+F`), [], Y(7, `+F`, 13, `+F`)][u],
          ...X(d, f, 5),
          ...Y(a, `a`, a, `e`),
          ...X(K(a, `e`), K(a + 1, `e`), 7),
          ...tv(K(a + 1, `e`), o),
          ...p.path(),
          ...tv(s, K(c, `c`)),
          ...X(K(c, `c`), K(20, `c`), 12),
        ],
      });
    });
    t.push(r);
    n.push({
      current: `all`,
      points: [...Y(20, `c`, 20, `b`), ...r.path(), ...Y(20, `-F`, 1, `-F`), ...Z()],
    });
    return {
      place: e,
      wires: t,
      flows: n,
    };
  },
};
