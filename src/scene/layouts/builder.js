import { Vector3 } from "three";
import { ledColours } from "../../electronics.js";
import { createBenchBattery, createMountedResistor, qu } from "../components/bench-parts.js";
import { setLedColour } from "../components/controls-and-sensors.js";
import { B, G, Qd, U, V, Zd, ef, rf } from "./basics.js";
import { $p, Qp, Tm, am, im, om } from "./component-adapters.js";

export var hh = Math.PI / 180;
export var gh = new Vector3(0, 1, 0);
var _h = (e, t, n = 0) => e.clone().applyAxisAngle(gh, n).add(t);
var vh = [qu.resistor.a, B(-7.4, 11.8, 0), B(7.4, 11.8, 0), qu.resistor.b];
var yh = [qu.led.a, B(-2.54, 4, 0), B(-2.54, 18, 0), B(2.54, 18, 0), B(2.54, 4, 0), qu.led.b];
var bh = [
  qu.pot.a,
  B(-3.8, 4.2, 5),
  B(-3.8, 4.2, -2),
  B(-3.8, 9, -2),
  B(0, 9, -2),
  B(0, 4.2, -2),
  B(0, 4.2, 5),
  qu.pot.b,
];
var xh = {
  resistor: {
    terms: qu.resistor,
    path: vh,
  },
  led: {
    terms: qu.led,
    path: yh,
  },
  pot: {
    terms: qu.pot,
    path: bh,
  },
};
export var CircuitBuilder = class {
  constructor() {
    this.place = {};
    this.wires = [];
    this.flows = [];
    this.extent = [];
  }
  battery(e = 3, t = V(0, 16), n = 0) {
    this.place.battery = {
      key: `big-battery|${e}|${n}`,
      build: () =>
        createBenchBattery(e, {
          turned: n !== 0,
        }),
      at: t,
      rot: [0, n, 0],
      interact: {
        type: `switch`,
      },
    };
    return {
      plus: _h(qu.battery.plus, t, n),
      minus: _h(qu.battery.minus, t, n),
      inside: ef(rf, t, n),
    };
  }
  supply(e, t, n = false) {
    this.place.battery = {
      key: `big-supply|${e}|${+!!n}`,
      build: () => om.supply(e, n),
      at: t,
      rot: [0, 0, 0],
      interact: {
        type: `switch`,
      },
    };
    return {
      plus: _h(im(`plus`, n), t),
      minus: _h(im(`minus`, n), t),
      inside: ef(am(n), t),
    };
  }
  part(e, t, n, r, i = 0) {
    this.place[e] = {
      ...r,
      at: n,
      rot: [0, i, 0],
    };
    let a = xh[t];
    return {
      t: (e) => _h(a ? a.terms[e] : Qp(t, e), n, i),
      path: (e, r) => {
        if (a) {
          let t = a.path.map((e) => _h(e, n, i));
          if (e === `a`) {
            return t;
          } else {
            return t.reverse();
          }
        }
        return $p(t, e, r).map((e) => _h(e, n, i));
      },
    };
  }
  wire(e, t, n, r, i) {
    let a = G(n, r, i);
    this.wires.push(Zd(e, t, a));
    this.extent.push(...a);
    return Qd(a);
  }
  flow(e, ...t) {
    this.flows.push({
      current: e,
      points: t.flat(),
    });
  }
  done(e = {}) {
    return {
      bench: false,
      place: this.place,
      wires: this.wires,
      flows: this.flows,
      extent: this.extent,
      ...e,
    };
  }
};
export var Ch = (e) => ({
  key: `resistor-block|${e}`,
  build: () => createMountedResistor(e),
});
export var wh = (e, { flip: t = false, key: n = `` } = {}) => ({
  key: `led-holder|${+!!t}${n}`,
  build: () =>
    Tm(ledColours[e] ?? ledColours.red, {
      flip: t,
    }),
  apply: (t) => setLedColour(t, ledColours[e] ?? ledColours.red),
});
export function Th(e, t, n, { left: r = -44, right: i = 44, row: a = -12 } = {}) {
  let o = [];
  let s = t.plus;
  let c = [
    [r, t.plus.z],
    [r, a],
  ];
  n.forEach(({ h: t, into: n = `a`, out: r = `b` }, i) => {
    o.push(...e.wire(`w-${i}`, i ? U.green : U.red, s, c, t.t(n)), ...t.path(n, r));
    s = t.t(r);
    c = [];
  });
  o.push(
    ...e.wire(
      `w-${n.length}`,
      U.green,
      s,
      [
        [i, a],
        [i, t.minus.z],
      ],
      t.minus,
    ),
    ...t.inside,
  );
  return o;
}
