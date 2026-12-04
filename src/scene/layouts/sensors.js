import { createDeskLamp, setDeskLamp } from "../components/controls-and-sensors.js";
import { setReedSwitch } from "../components/discrete.js";
import { createBenchMeter, createLead, tu } from "../components/meter.js";
import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, Th, gh, hh, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { magnetSpec, setKnobAngle } from "./controls.js";
import { Ih, Lh, Ph, zh } from "./transistors.js";

export function qh(e, t) {
  let n = t.clone().setY(t.y + 3 + 14.399999999999999);
  let r = e.clone().sub(t);
  let i = [0, Math.atan2(r.x, r.z), 0];
  return {
    key: `lamp`,
    build: createDeskLamp,
    at: e,
    rot: i,
    apply: (t, r) =>
      setDeskLamp(t, n, {
        at: e,
        rot: i,
        on: r.light > 0,
        level: r.light / 100,
        floorY: e.y,
      }),
  };
}
var Jh = 1.3;
var Yh = hh * 36;
export function Xh(e, t, n, r, i = {}) {
  e.place.meter = {
    key: `big-meter`,
    build: () => {
      let e = createBenchMeter();
      e.scale.setScalar(Jh);
      return e;
    },
    at: t,
    rot: [0, Yh, 0],
    ...i,
  };
  let a = (e) => tu[e].clone().multiplyScalar(Jh).applyAxisAngle(gh, Yh).add(t);
  let o = B(Math.sin(Yh), 0, Math.cos(Yh));
  let s = (e, t) => {
    let n = e
      .clone()
      .addScaledVector(o, 4)
      .add(B(0, 3.4, 0));
    let r = B(t.x, H, t.z - 10);
    return [
      e,
      e.clone().add(B(0, 2, 0)),
      n,
      n
        .clone()
        .lerp(r, 0.45)
        .setY(H + 1.2),
      r,
      B(t.x, t.y + 3, t.z - 4.2),
      B(t.x, t.y + 1.4, t.z - 1),
      t.clone().add(B(0, 0.6, 0)),
    ];
  };
  for (let [t, i, o, c] of [
    [`meter-red`, a(`v`), r, `#d64a3a`],
    [`meter-black`, a(`com`), n, `#2a2d38`],
  ]) {
    e.wires.push({
      id: t,
      key: t,
      wire: true,
      build: () => createLead(s(i, o), c, 0.6),
    });
  }
}
function Zh(e, t, { top: n, bottom: r, topAt: i = V(-20, 4), bottomAt: a = V(40, 4), feedTop: o }) {
  let s = e.part(`t1`, `npn`, V(22, Ih), Ph());
  let c = B(58, H, 4);
  let l = e.wire(`w-back`, U.green, c, [[58, t.minus.z]], t.minus);
  e.flow(
    `main`,
    ...zh(e, t, s),
    s.path(`c`, `e`),
    e.wire(`w-e`, U.green, s.t(`e`), [[58, Ih]], c),
    l,
    t.inside,
  );
  let u = e.part(n.id, n.kind, i, n.spec);
  let d = e.part(r.id, r.kind, a, r.spec);
  let f = B(22, H, 4);
  let p = o ? o(u) : [e.wire(`w-top`, U.red, t.j, [[-42, 4]], u.t(`a`)), u.path(`a`, `b`)];
  e.flow(
    `divider`,
    ...p,
    e.wire(`w-mid`, U.green, p.out ?? u.t(`b`), [], f),
    e.wire(`w-bottom`, U.green, f, [], d.t(`a`)),
    d.path(`a`, `b`),
    e.wire(`w-bottom-out`, U.green, d.t(`b`), [], c),
  );
  e.flow(`base`, e.wire(`w-base`, U.green, f, [], s.t(`b`)), s.path(`b`, `e`));
}
export var sensorLayouts = {
  "ldr-meter": () => {
    let e = new CircuitBuilder();
    let t = V(0, 6);
    let n = e.part(`ldr`, `ldr`, t, {
      key: `ldr-block`,
      build: om.ldr,
    });
    Xh(e, V(2, -22), n.t(`a`), n.t(`b`), {
      interact: {
        type: `switch`,
      },
    });
    e.place.lamp = qh(V(-34, -14), t);
    return e.done();
  },
  "night-light": () => {
    let e = new CircuitBuilder();
    let t = Lh(e, 3, 24);
    let n = V(40, 4);
    Zh(e, t, {
      top: {
        id: `rb`,
        kind: `resistor`,
        spec: Ch(100000),
      },
      bottom: {
        id: `ldr`,
        kind: `ldr`,
        spec: {
          key: `ldr-block`,
          build: om.ldr,
        },
      },
      bottomAt: n,
    });
    e.place.lamp = qh(V(56, -36), n);
    return e.done();
  },
  thermistor: () => {
    let e = new CircuitBuilder();
    let t = e.battery(3, V(0, 16), Math.PI);
    let n = e.part(
      `therm`,
      `therm`,
      V(14, -8),
      {
        key: `therm-block`,
        build: om.therm,
        interact: {
          type: `press`,
          input: `button`,
        },
      },
      Math.PI,
    );
    let r = e.part(`r1`, `resistor`, V(-14, -8), Ch(10000), Math.PI);
    e.flow(
      `main`,
      e.wire(
        `w-1`,
        U.red,
        t.plus,
        [
          [34, 16],
          [34, -8],
        ],
        n.t(`a`),
      ),
      n.path(`a`, `b`),
      e.wire(`w-2`, U.green, n.t(`b`), [], r.t(`a`)),
      r.path(`a`, `b`),
      e.wire(
        `w-3`,
        U.green,
        r.t(`b`),
        [
          [-34, -8],
          [-34, 16],
        ],
        t.minus,
      ),
      t.inside,
    );
    Xh(e, V(-16, -36), r.t(`b`), r.t(`a`));
    return e.done();
  },
  reed: (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    let r = t.part(`r1`, `resistor`, V(-28, -12), Ch(220));
    let i = t.part(`led-red`, `led`, V(-2, -12), wh(`red`));
    let a = t.part(`reed`, `reed`, V(34, -12), {
      key: `reed-block`,
      build: om.reed,
      apply: (e, t) => setReedSwitch(e, !!t.magnet),
    });
    t.flow(
      `main`,
      Th(
        t,
        n,
        [
          {
            h: r,
          },
          {
            h: i,
          },
          {
            h: a,
          },
        ],
        {
          left: -46,
          right: 62,
        },
      ),
    );
    t.place.magnet = magnetSpec(
      e.magnet ? V(34, -28) : V(56, 30),
      e.magnet ? 0 : 0.5,
      `magnet`,
      `Click it to bring it up to the reed switch, or take it away again.`,
    );
    return t.done();
  },
  "heat-alarm": () => {
    let e = new CircuitBuilder();
    Zh(e, Lh(e, 3, 24), {
      top: {
        id: `therm`,
        kind: `therm`,
        spec: {
          key: `therm-block`,
          build: om.therm,
          interact: {
            type: `press`,
            input: `button`,
          },
        },
      },
      bottom: {
        id: `rb`,
        kind: `resistor`,
        spec: Ch(2400),
      },
    });
    return e.done();
  },
  "night-set": () => {
    let e = new CircuitBuilder();
    let t = Lh(e, 3, 30);
    let n = V(40, 4);
    Zh(e, t, {
      top: {
        id: `trim`,
        kind: `trim`,
        spec: {
          key: `trim-block`,
          build: om.trim,
          apply: (e, t) => setKnobAngle(e, t.trim ?? 50),
          interact: {
            type: `knob`,
            param: `trim`,
            min: 0,
            max: 100,
            sweep: 270,
          },
        },
      },
      topAt: V(-30, 4),
      bottom: {
        id: `ldr`,
        kind: `ldr`,
        spec: {
          key: `ldr-block`,
          build: om.ldr,
        },
      },
      bottomAt: n,
      feedTop: (n) => {
        let r = e.part(`r2`, `resistor`, V(-1, 4), Ch(10000));
        let i = n.t(`w`);
        let a = [
          e.wire(`w-top`, U.red, t.j, [[i.x, 20]], i),
          n.path(`w`, `b`),
          e.wire(`w-ten`, U.green, n.t(`b`), [], r.t(`a`)),
          r.path(`a`, `b`),
        ];
        a.out = r.t(`b`);
        return a;
      },
    });
    e.place.lamp = qh(V(56, -36), n);
    return e.done();
  },
  hall: (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    let r = B(-32, H, 16);
    let i = t.wire(`w-plus`, U.red, n.plus, [], r);
    let a = t.part(`r1`, `resistor`, V(-30, -12), Ch(220));
    let o = t.part(`led-red`, `led`, V(-4, -12), wh(`red`));
    let s = t.part(`hall`, `hall`, V(24, -12), {
      key: `hall-block`,
      build: om.hall,
    });
    let c = t.wire(`w-gnd`, U.green, s.t(`gnd`), [[24, 16]], n.minus);
    t.flow(
      `main`,
      t.wire(
        `w-1`,
        U.red,
        r,
        [
          [-46, 16],
          [-46, -12],
        ],
        a.t(`a`),
      ),
      a.path(`a`, `b`),
      t.wire(`w-2`, U.green, a.t(`b`), [], o.t(`a`)),
      o.path(`a`, `b`),
      t.wire(`w-3`, U.green, o.t(`b`), [], s.t(`out`)),
      s.path(`out`, `gnd`),
    );
    t.flow(
      `chip`,
      i,
      t.wire(
        `w-vcc`,
        U.red,
        r,
        [
          [-32, 32],
          [42, 32],
          [42, -12],
        ],
        s.t(`vcc`),
      ),
      s.path(`vcc`, `gnd`),
      c,
      n.inside,
    );
    let l = e.magnet !== `away`;
    t.place.magnet = magnetSpec(
      l ? V(24, -36) : V(66, 10),
      l ? (e.magnet === `south` ? Math.PI / 2 : -Math.PI / 2) : 0.5,
      `magnet`,
      `Click it to move it: away, its south pole to the chip, or its north pole.`,
    );
    return t.done();
  },
};
