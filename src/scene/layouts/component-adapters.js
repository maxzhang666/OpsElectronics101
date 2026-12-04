import {
  Box3,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Shape,
  TorusGeometry,
  Vector3,
} from "three";
import { Xu } from "../components/bench-parts.js";
import {
  createLdr,
  createMotor,
  createPushButton,
  createRgbLed,
} from "../components/controls-and-sensors.js";
import {
  createDiode,
  createElectrolyticCapacitor,
  createHallSwitch,
  createLed,
  createReedSwitch,
  createSlideSwitch,
  createThermistor,
  createTouchPad,
  createTransistor,
  createTrimmer,
  createWireLink,
} from "../components/discrete.js";
import { createLead } from "../components/meter.js";
import { createPowerSupply } from "../components/power-supply.js";
import { PIN_PITCH, addAnchor, boxMesh, createCanvasTexture, createMaterial } from "../primitives.js";

var Wp = (t, n, r) => new Vector3(t, n, r);
var Gp = createMaterial(`#c99a62`, 0.75);
var Kp = createMaterial(`#5b3a26`, 0.7);
var qp = createMaterial(`#c9a24a`, 0.32, 0.8);
var Jp = 3;
var Yp = 4.2;
var Xp = PIN_PITCH;
var Zp = {
  diode: {
    w: 20,
    d: 8,
    scale: 2.4,
    foot: 0.5,
    legs: {
      a: [-3.1, 0],
      b: [3.1, 0],
    },
    terms: {
      a: [-7.5, 0],
      b: [7.5, 0],
    },
    body: 7.2,
  },
  link: {
    w: 20,
    d: 8,
    scale: 2.4,
    foot: 0.5,
    legs: {
      a: [-3.1, 0],
      b: [3.1, 0],
    },
    terms: {
      a: [-7.5, 0],
      b: [7.5, 0],
    },
    body: 5.3,
  },
  cap: {
    w: 18,
    d: 9,
    scale: 2.2,
    foot: 0.6,
    legs: {
      a: [-1.27, 0],
      b: [1.27, 0],
    },
    terms: {
      a: [-6.5, 0],
      b: [6.5, 0],
    },
    body: 14,
  },
  button: {
    w: 26,
    d: 19,
    scale: 1.5,
    foot: 0.6,
    legs: {
      a: [-2.54, 0],
      b: [2.54, 0],
    },
    terms: {
      a: [-10.5, 0],
      b: [10.5, 0],
    },
    body: 5,
  },
  touch: {
    w: 24,
    d: 16,
    scale: 2.4,
    foot: 0.6,
    legs: {
      a: [-1.27, 0],
      b: [1.27, 0],
    },
    terms: {
      a: [-9.5, 0],
      b: [9.5, 0],
    },
    body: 9,
  },
  ldr: {
    w: 18,
    d: 10,
    scale: 2.4,
    foot: 0,
    legs: {
      a: [-1.27, 0],
      b: [1.27, 0],
    },
    terms: {
      a: [-6.5, 0],
      b: [6.5, 0],
    },
    body: 12,
  },
  therm: {
    w: 18,
    d: 10,
    scale: 2.4,
    foot: 0.6,
    legs: {
      a: [-1.27, 0],
      b: [1.27, 0],
    },
    terms: {
      a: [-6.5, 0],
      b: [6.5, 0],
    },
    body: 14,
  },
  reed: {
    w: 40,
    d: 10,
    scale: 2.2,
    foot: 0.5,
    legs: {
      a: [Xp * -3, 0],
      b: [Xp * 3, 0],
    },
    terms: {
      a: [-17.5, 0],
      b: [17.5, 0],
    },
    body: 5.7,
  },
  slide: {
    w: 24,
    d: 14,
    scale: 2.2,
    foot: 0.6,
    legs: {
      l: [-Xp, 0],
      m: [0, 0],
      r: [Xp, 0],
    },
    terms: {
      l: [-9.5, 0],
      m: [0, 5.2],
      r: [9.5, 0],
    },
    body: 6,
  },
  npn: {
    w: 24,
    d: 14,
    scale: 2.2,
    foot: 0.5,
    legs: {
      c: [-Xp, 0],
      b: [0, 0],
      e: [Xp, 0],
    },
    terms: {
      c: [-9.5, 0],
      b: [0, 5.2],
      e: [9.5, 0],
    },
    body: 11,
  },
  hall: {
    w: 24,
    d: 14,
    scale: 2.2,
    foot: 0.5,
    legs: {
      out: [-Xp, 0],
      gnd: [0, 0],
      vcc: [Xp, 0],
    },
    terms: {
      out: [-9.5, 0],
      gnd: [0, 5.2],
      vcc: [9.5, 0],
    },
    body: 10,
    turned: true,
  },
  trim: {
    w: 24,
    d: 22,
    z: -2,
    scale: 2.2,
    foot: 0.6,
    legs: {
      a: [-Xp, 0],
      w: [0, 0],
      b: [Xp, 0],
    },
    terms: {
      a: [-9.5, 0],
      w: [0, 7.5],
      b: [9.5, 0],
    },
    body: 9,
  },
  rgb: {
    w: 40,
    d: 30,
    z: 2,
    scale: 2.2,
    foot: 0,
    legs: {
      r: [Xp * -1.5, 0],
      k: [Xp * -0.5, 0],
      g: [Xp * 0.5, 0],
      b: [Xp * 1.5, 0],
    },
    terms: {
      r: [-17, -8],
      g: [-17, 3],
      b: [-17, 13],
      k: [17, -8],
    },
    body: 16,
  },
  gate: {
    w: 34,
    d: 22,
    scale: 1,
    foot: 0,
    legs: {
      a: [-9, -5.5],
      b: [-9, 5.5],
      y: [11, 0],
    },
    terms: {
      a: [-14, -5.5],
      b: [-14, 5.5],
      y: [14.5, 0],
    },
    body: 3.6,
  },
  notgate: {
    w: 34,
    d: 22,
    scale: 1,
    foot: 0,
    legs: {
      a: [-8, 0],
      y: [11, 0],
    },
    terms: {
      a: [-14, 0],
      y: [14.5, 0],
    },
    body: 3.6,
  },
  opamp: {
    w: 36,
    d: 30,
    scale: 1,
    foot: 0,
    legs: {
      m: [-10, -6],
      p: [-10, 6],
      out: [12, 0],
    },
    terms: {
      m: [-15.5, -6],
      p: [-15.5, 6],
      out: [16.5, 0],
    },
    body: 3.6,
  },
  opampPlus: {
    w: 36,
    d: 30,
    scale: 1,
    foot: 0,
    legs: {
      p: [-10, -6],
      m: [-10, 6],
      out: [12, 0],
    },
    terms: {
      p: [-15.5, -6],
      m: [-15.5, 6],
      out: [16.5, 0],
    },
    body: 3.6,
  },
};
export var Qp = (e, t) => {
  let [n, r] = Zp[e].terms[t];
  return Wp(n, Yp, r);
};
export function $p(e, t, n) {
  let r = Zp[e];
  let i = (e) => {
    let [t, n] = r.legs[e];
    return [t * r.scale, n * r.scale];
  };
  let [a, o] = i(t);
  let [s, c] = i(n);
  let l = Jp + r.body;
  return [Qp(e, t), Wp(a, 3.5, o), Wp(a, l, o), Wp(s, l, c), Wp(s, 3.5, c), Qp(e, n)];
}
function em(e, t, n, r, i) {
  if (Math.abs(i - n) > 0.05) {
    e.add(boxMesh(1.2, 0.45, Math.abs(i - n) + 1.2, qp, t, Jp, (n + i) / 2));
  }
  if (Math.abs(r - t) > 0.05) {
    e.add(boxMesh(Math.abs(r - t) + 1.2, 0.45, 1.2, qp, (t + r) / 2, Jp, i));
  }
}
function tm(e, t, { base: n = Gp } = {}) {
  let r = Zp[e];
  let i = new Group();
  i.add(boxMesh(r.w, Jp, r.d, n, 0, 0, r.z ?? 0));
  t.scale.setScalar(r.scale);
  t.position.y = Jp + r.foot * r.scale;
  if (r.turned) {
    t.rotation.y = Math.PI;
  }
  i.add(t);
  for (let [e, [t, n]] of Object.entries(r.terms)) {
    Xu(i, t, Jp, n);
    let [a, o] = r.legs[e];
    em(i, a * r.scale, o * r.scale, t, n);
  }
  for (let e of [
    `light`,
    `slider`,
    `sliderX`,
    `sliderAt`,
    `sliderDir`,
    `reed`,
    `knob`,
    `cap`,
    `capY`,
    `onPress`,
    `code`,
  ]) {
    if (t.userData[e] !== undefined) {
      i.userData[e] = t.userData[e];
    }
  }
  i.userData.terminals = Object.fromEntries(Object.keys(r.terms).map((t) => [t, Qp(e, t)]));
  i.userData.part = t.userData.part;
  let a = new Box3();
  i.updateMatrixWorld(true);
  t.traverseVisible((e) => {
    if (e.isMesh && e.geometry) {
      a.expandByObject(e, false);
    }
  });
  addAnchor(i, 0, a.max.y + 1, 0);
  return i;
}
var nm = (e, t) => {
  if (t) {
    e.rotation.y = Math.PI;
  }
  return e;
};
var rm = {
  plus: Wp(-5.6, 7.5, 0),
  minus: Wp(5.6, 7.5, 0),
};
export var im = (e, t = false) => (t ? rm[e].clone().setX(-rm[e].x) : rm[e]);
export var am = (e = false) => [
  im(`minus`, e),
  Wp(e ? -5.6 : 5.6, 3, 0),
  Wp(e ? 5.6 : -5.6, 3, 0),
  im(`plus`, e),
];
export var om = {
  diode: (e) => tm(`diode`, nm(createDiode(6.2), e)),
  zener: (e, t) =>
    tm(
      `diode`,
      nm(
        createDiode(6.2, {
          zener: t,
        }),
        e,
      ),
    ),
  link: () => tm(`link`, createWireLink(6.2)),
  cap: (e) => tm(`cap`, createElectrolyticCapacitor(e)),
  button: (e) => tm(`button`, createPushButton(e)),
  touch: () => tm(`touch`, createTouchPad()),
  ldr: () => tm(`ldr`, createLdr()),
  therm: () => tm(`therm`, createThermistor()),
  reed: () => tm(`reed`, createReedSwitch(PIN_PITCH * 6)),
  slide: () => tm(`slide`, createSlideSwitch()),
  npn: (e, t) => tm(`npn`, createTransistor(e, t)),
  hall: () => tm(`hall`, createHallSwitch()),
  trim: () => tm(`trim`, createTrimmer()),
  rgb: () => tm(`rgb`, createRgbLed()),
  gate: (e) => hm(e),
  supply: (e = 3, t = false) => {
    let n = createPowerSupply(e, {
      boots: false,
    });
    for (let [e, r] of [
      [`plus`, `#d64a3a`],
      [`minus`, `#2a2d38`],
    ]) {
      let i = im(e, t);
      let a = new Mesh(new CylinderGeometry(1.9, 1.9, 0.3, 20), createMaterial(r, 0.5));
      a.position.set(i.x, 6.15, i.z);
      n.add(a);
      Xu(n, i.x, 6.3, i.z);
    }
    return n;
  },
  opamp: (e) => gm(e),
};
var sm = new Color(`#3b4458`);
var cm = new Color(`#1f9a8c`);
function lm(e) {
  let t = [];
  let n = new Shape();
  if (e === `and` || e === `nand`) {
    n.moveTo(-9, -8);
    n.lineTo(1, -8);
    n.absarc(1, 0, 8, -Math.PI / 2, Math.PI / 2, false);
    n.lineTo(-9, 8);
    n.lineTo(-9, -8);
  } else if (e === `or` || e === `xor`) {
    let r = e === `xor` ? 1.5 : 0;
    n.moveTo(-9 + r, -8);
    n.quadraticCurveTo(3 + r, -8, 11 + r, 0);
    n.quadraticCurveTo(3 + r, 8, -9 + r, 8);
    n.quadraticCurveTo(-5 + r, 0, -9 + r, -8);
    if (r) {
      let e = new Shape();
      e.moveTo(-11.3, -8);
      e.quadraticCurveTo(-7.3, 0, -11.3, 8);
      e.lineTo(-10.1, 8);
      e.quadraticCurveTo(-6.1, 0, -10.1, -8);
      e.lineTo(-11.3, -8);
      t.push(e);
    }
  } else if (e === `not`) {
    n.moveTo(-8, -8);
    n.lineTo(7, 0);
    n.lineTo(-8, 8);
    n.lineTo(-8, -8);
  } else {
    n.moveTo(-10, -12);
    n.lineTo(12, 0);
    n.lineTo(-10, 12);
    n.lineTo(-10, -12);
  }
  t.push(n);
  return t;
}
var um = {
  not: 7,
  and: 9,
  nand: 9,
  or: 11,
  xor: 12.5,
  opamp: 12,
};
var dm = {
  not: -8,
  and: -9,
  nand: -9,
  or: -7.9,
  xor: -6.4,
  opamp: -10,
};
function fm(e, n, { text: r = ``, signs: i = null } = {}) {
  let a = new Group();
  let o = Zp[n];
  a.add(boxMesh(o.w, Jp, o.d, Gp));
  let s = createMaterial(`#3b4458`, 0.45);
  let c = new ExtrudeGeometry(lm(e), {
    depth: 2.6,
    bevelEnabled: true,
    bevelThickness: 0.35,
    bevelSize: 0.35,
    bevelSegments: 2,
    curveSegments: 24,
  });
  c.rotateX(-Math.PI / 2);
  let u = new Mesh(c, s);
  u.position.y = 3.5;
  a.add(u);
  let d = um[e];
  if (e === `nand` || e === `not`) {
    let e = new Mesh(new TorusGeometry(1.5, 0.55, 10, 24), s);
    e.rotation.x = Math.PI / 2;
    e.position.set(d + 1.9, 5.86, 0);
    a.add(e);
    d += 3.6;
  }
  let f = createCanvasTexture(512, 512, (t, n, a) => {
    t.clearRect(0, 0, n, a);
    t.fillStyle = `rgba(240, 236, 226, 0.92)`;
    t.textAlign = `center`;
    t.textBaseline = `middle`;
    if (i) {
      t.font = `700 120px "Barlow Semi Condensed", sans-serif`;
      for (let [e, r] of i) {
        t.fillText(e, n * 0.29, a / 2 + (a / 32) * r);
      }
    } else {
      let i = e === `not`;
      let o = e === `xor`;
      t.font = `700 ${i ? 64 : o || r.length > 3 ? 92 : 108}px "Barlow Semi Condensed", sans-serif`;
      t.fillText(r, n * (i ? 0.4 : o ? 0.55 : 0.45), a / 2 + 4);
    }
  });
  let p = new Mesh(
    new PlaneGeometry(32, 32),
    new MeshBasicMaterial({
      map: f,
      transparent: true,
      depthWrite: false,
    }),
  );
  p.rotation.x = -Math.PI / 2;
  p.position.set(0, 6.4799999999999995, 0);
  p.layers.set(1);
  a.add(p);
  for (let [t, [n, r]] of Object.entries(o.terms)) {
    Xu(a, n, Jp, r);
    let i = t === `y` || t === `out` ? d : dm[e];
    a.add(boxMesh(Math.abs(n - i) + 1.2, 0.45, 1.2, qp, (n + i) / 2, Jp, r));
  }
  a.userData.plate = u;
  a.userData.terminals = Object.fromEntries(Object.keys(o.terms).map((e) => [e, Qp(n, e)]));
  addAnchor(a, 0, 8.46, 0);
  return a;
}
export function pm(e, t) {
  let n = e.userData.plate?.material;
  if (n) {
    n.color.copy(t ? cm : sm);
  }
}
var mm = {
  not: [
    `NOT gate`,
    `A NOT gate (an inverter) drawn as its symbol — the bubble means NOT: its output is always the opposite of its input. (Its power, from the same battery, is left out, as in the circuit diagram.)`,
  ],
  and: [
    `AND gate`,
    `A logic gate drawn as its symbol: its output is 1 only while both inputs are 1. (Its power, from the same battery, is left out, as in the circuit diagram.)`,
  ],
  nand: [
    `NAND gate`,
    `A NAND gate drawn as its symbol — an AND with its answer turned round (the bubble): its output is 0 only while both inputs are 1. (Its power, from the same battery, is left out, as in the circuit diagram.)`,
  ],
  or: [
    `OR gate`,
    `A logic gate drawn as its symbol: its output is 1 while either input (or both) is 1. (Its power, from the same battery, is left out, as in the circuit diagram.)`,
  ],
  xor: [
    `XOR gate`,
    `A logic gate drawn as its symbol: its output is 1 while its inputs differ. (Its power, from the same battery, is left out, as in the circuit diagram.)`,
  ],
};
function hm(e) {
  let t = fm(e, e === `not` ? `notgate` : `gate`, {
    text: e.toUpperCase(),
  });
  let [n, r] = mm[e];
  t.userData.part = {
    name: n,
    desc: r,
  };
  return t;
}
function gm({ plusTop: e = false } = {}) {
  let t = fm(`opamp`, e ? `opampPlus` : `opamp`, {
    signs: e
      ? [
          [`+`, -6],
          [`−`, 6],
        ]
      : [
          [`−`, -6],
          [`+`, 6],
        ],
  });
  t.userData.part = {
    name: `Op-amp`,
    desc: `The op-amp drawn as its symbol, a triangle: it compares its + and − inputs and drives its output towards + or −, whichever way the + input is ahead. (Its power, from the same battery, is left out, as in the circuit diagram.)`,
  };
  return t;
}
var _m = -6;
var vm = 8;
var ym = 13.5;
export var bm = {
  terms: {
    a: Wp(-13.5, Yp, vm),
    b: Wp(ym, Yp, vm),
  },
};
var xm = -22.6;
var Sm = (e) => {
  let t = Math.sign(e);
  return [
    Wp(t * 4.5, 23, xm),
    Wp(t * 4.5, 24.5, -24.1),
    Wp(t * 11, 12, -20.1),
    Wp(e, 7, -8),
    Wp(e, 6, 4),
    Wp(e, 4.6000000000000005, vm),
  ];
};
export function Cm() {
  let e = new Group();
  e.add(boxMesh(32, Jp, 35, Gp, 0, 0, -6.5));
  let t = createMotor();
  t.position.set(0, Jp, _m);
  e.add(t);
  for (let [t, n] of [
    [-13.5, `#d64a3a`],
    [ym, `#2a2d38`],
  ]) {
    Xu(e, t, Jp, vm);
    e.add(createLead(Sm(t), n, 0.55));
  }
  e.userData.tick = t.userData.tick;
  e.userData.rest = t.userData.rest;
  e.userData.reach = t.userData.reach;
  e.userData.part = t.userData.part;
  addAnchor(e, 8, 32, _m);
  return e;
}
export var wm = [Wp(-13.5, Yp, vm), ...Sm(-13.5).reverse(), Wp(0, 22, -8), ...Sm(ym), Wp(ym, Yp, vm)];
export function Tm(e, { flip: t = false } = {}) {
  let n = new Group();
  n.add(boxMesh(18, 3.2, 10, Kp));
  Xu(n, -6.5, 3.2, 0);
  Xu(n, 6.5, 3.2, 0);
  for (let e of [-1, 1]) {
    n.add(boxMesh(4.96, 0.5, 1.4, qp, (e * 9.04) / 2, 3.2, 0));
  }
  let r = new Group();
  let i = createLed(e);
  i.scale.setScalar(2);
  i.position.y = 3.2;
  if (t) {
    i.rotation.y = Math.PI;
  }
  r.add(i);
  n.add(r);
  n.userData.light = i.userData.light;
  n.userData.terminals = {
    a: Wp(-6.5, 4.4, 0),
    b: Wp(6.5, 4.4, 0),
  };
  n.userData.part = i.userData.part;
  addAnchor(n, 0, 32, 0);
  return n;
}
