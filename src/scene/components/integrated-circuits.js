import {
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CurvePath,
  CylinderGeometry,
  Group,
  LatheGeometry,
  LineCurve3,
  Mesh,
  PlaneGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { encodeResistorBands, formatResistance, ledColours, resistorBandColours } from "../../electronics.js";
import {
  PIN_PITCH,
  addAnchor,
  boxMesh,
  createCanvasTexture,
  createGlowSprite,
  createMaterial,
} from "../primitives.js";

export function createUprightResistor(t, n = PIN_PITCH * 2) {
  let r = new Group();
  let o = createMaterial(`#e6cfa4`, 0.55);
  let s = 6.4;
  let c = -n / 2;
  let l = [
    [0, -6.4 / 2 - 0.4],
    [0.75, -6.4 / 2 - 0.35],
    [1.25, -6.4 / 2],
    [1.3, -2.1],
    [1.08, -6.4 / 2 + 1.7],
    [1.08, s / 2 - 1.7],
    [1.3, s / 2 - 1.1],
    [1.25, s / 2],
    [0.75, 3.5500000000000003],
    [0, 3.6],
  ].map(([e, t]) => new Vector2(e, t));
  let u = new Group();
  u.position.set(c, 5, 0);
  u.add(new Mesh(new LatheGeometry(l, 32), o));
  let d = encodeResistorBands(t).map((e, t) => {
    let n = t === 0 || t === 3 ? 1.33 : 1.12;
    let r = new Mesh(
      new CylinderGeometry(n, n, 0.5, 32, 1, true),
      createMaterial(resistorBandColours[e], 0.5),
    );
    r.position.y = [-2, -1, 0, 1.9][t];
    u.add(r);
    return r;
  });
  r.add(u);
  let f = createMaterial(`#d4d0c8`, 0.3, 0.65);
  r.add(
    new Mesh(
      new TubeGeometry(
        new LineCurve3(new Vector3(c, 1.7999999999999998, 0), new Vector3(c, -0.5, 0)),
        2,
        0.3,
        6,
        false,
      ),
      f,
    ),
  );
  let p = new CatmullRomCurve3([
    new Vector3(c, 8.000000000000002, 0),
    new Vector3(c, 9.200000000000001, 0),
    new Vector3(c + n * 0.5, 10.100000000000001, 0),
    new Vector3(n / 2, 9.000000000000002, 0),
    new Vector3(n / 2, 7.000000000000002, 0),
    new Vector3(n / 2, -0.5, 0),
  ]);
  r.add(new Mesh(new TubeGeometry(p, 40, 0.3, 6, false), f));
  r.userData.bands = d;
  r.userData.bodyMat = o;
  r.userData.part = {
    name: `${formatResistance(t)} resistor`,
    desc: `Resists the flow of current: the higher its value, the less current gets through. This one stands on end, to fit between two holes close together.`,
  };
  addAnchor(r, 0, 10.600000000000001, 0);
  return r;
}
var il = [`OUT A`, `IN− A`, `IN+ A`, `GND`, `IN+ B`, `IN− B`, `OUT B`, `V+`];
export function createChip(e = `MCP6002`, { names: t = il, part: n = null } = {}) {
  let r = t.length;
  let i = r / 2;
  let a = new Group();
  let o = i * PIN_PITCH - 0.55;
  let s = 6.3;
  let c = boxMesh(o, 3.2, s, createMaterial(`#22242c`, 0.55), 0, 1, 0);
  a.add(c);
  let u = createCanvasTexture(Math.round((o * 512) / 9.6), 336, (t, n, r) => {
    t.fillStyle = `#22242c`;
    t.fillRect(0, 0, n, r);
    t.fillStyle = `rgba(214, 214, 224, 0.82)`;
    t.textAlign = `center`;
    t.textBaseline = `middle`;
    t.font = `700 ${e.length > 7 ? 84 : 96}px "Barlow Semi Condensed", sans-serif`;
    t.fillText(e, n / 2 + 18, r * 0.48);
    t.fillStyle = `#121318`;
    t.beginPath();
    t.arc(0, r / 2, 46, -Math.PI / 2, Math.PI / 2);
    t.fill();
    t.beginPath();
    t.arc(52, r - 52, 18, 0, Math.PI * 2);
    t.fill();
  });
  let d = new Mesh(
    new PlaneGeometry(o, s),
    createMaterial(`#ffffff`, 0.55, 0, {
      map: u,
    }),
  );
  d.rotation.x = -Math.PI / 2;
  d.position.y = 4.21;
  a.add(d);
  let f = createMaterial(`#cfcac0`, 0.3, 0.7);
  let p = [];
  let m = (i - 1) / 2;
  for (let e = 0; e < r; e++) {
    let n = e < i;
    let r = (n ? e - m : m - (e - i)) * PIN_PITCH;
    let o = n ? 1 : -1;
    a.add(boxMesh(0.9, 0.35, 0.7, f, r, 2, o * 3.4499999999999997));
    a.add(boxMesh(0.5, 2.4, 0.3, f, r, -0.4, o * 3.81));
    p.push([r, o * 3.81, t[e]]);
  }
  a.userData.pinAt = (e, t) =>
    p.reduce((n, r) => (Math.hypot(r[0] - e, r[1] - t) < Math.hypot(n[0] - e, n[1] - t) ? r : n))[2];
  a.userData.part = n ?? {
    name: `${e} op-amp`,
    desc: `Two op-amps in one chip. Each compares the voltages on its two inputs and drives its output hard towards + or −, whichever way the + input is ahead.`,
  };
  addAnchor(a, 0, 5.2, 0);
  return a;
}
export var TIMER_555_PINS = [`GND`, `TRIG`, `OUT`, `RESET`, `CTRL`, `THR`, `DIS`, `VCC`];
export var LOGIC_GATE_PINS = [
  `1A`,
  `1B`,
  `1Y`,
  `2A`,
  `2B`,
  `2Y`,
  `GND`,
  `3Y`,
  `3A`,
  `3B`,
  `4Y`,
  `4A`,
  `4B`,
  `VCC`,
];
export var INVERTER_PINS = [
  `1A`,
  `1Y`,
  `2A`,
  `2Y`,
  `3A`,
  `3Y`,
  `GND`,
  `4Y`,
  `4A`,
  `5Y`,
  `5A`,
  `6Y`,
  `6A`,
  `VCC`,
];
export var COUNTER_PINS = [
  `1CP`,
  `1MR`,
  `1Q0`,
  `1Q1`,
  `1Q2`,
  `1Q3`,
  `GND`,
  `2Q3`,
  `2Q2`,
  `2Q1`,
  `2Q0`,
  `2MR`,
  `2CP`,
  `VCC`,
];
export function createSmallLed(t = ledColours.red, { height: n = 7 } = {}) {
  let r = new Group();
  let o = createMaterial(t, 0.25, 0, {
    transparent: true,
    opacity: 0.88,
    emissive: t,
    emissiveIntensity: 0.05,
  });
  let s = [
    [0, 0],
    [1.75, 0],
    [1.75, 0.7],
    [1.5, 0.7],
    [1.5, 3.2],
  ].map(([e, t]) => new Vector2(e, t));
  for (let e = 1; e <= 10; e++) {
    let t = (e / 10) * (Math.PI / 2);
    s.push(new Vector2(Math.cos(t) * 1.5, 3.2 + Math.sin(t) * 1.5));
  }
  let c = new Mesh(new LatheGeometry(s, 32), o);
  c.position.y = n;
  r.add(c);
  let l = createMaterial(`#d2cfc8`, 0.35, 0.6);
  for (let t of [1, -1]) {
    let a = new CurvePath();
    let o = new Vector3(0, n, t * 0.6);
    let s = new Vector3(0, n - 2.2, t * 3.81);
    let c = new Vector3(0, -0.5, t * 3.81);
    a.add(new LineCurve3(o, s));
    a.add(new LineCurve3(s, c));
    r.add(new Mesh(new TubeGeometry(a, 8, 0.22, 6, false), l));
  }
  let u = createGlowSprite(t, 16);
  u.position.y = n + 2.6;
  r.add(u);
  r.userData.light = {
    lens: o,
    glow: u,
  };
  r.userData.pinAt = (e, t) => (t > 0 ? `+` : `−`);
  r.userData.part = {
    name: `3 mm LED`,
    desc: `A small LED, its legs bent apart to straddle the channel: the long leg (+) at the front.`,
  };
  addAnchor(r, 0, n + 5, 0);
  return r;
}
var dl = [`e`, `d`, `COM`, `c`, `DP`, `b`, `a`, `COM`, `f`, `g`];
var fl = {
  a: [0, -6.4, true],
  b: [3.25, -3.2, false],
  c: [3.25, 3.2, false],
  d: [0, 6.4, true],
  e: [-3.25, 3.2, false],
  f: [-3.25, -3.2, false],
  g: [0, 0, true],
};
export function createSevenSegmentDisplay() {
  let e = new Group();
  e.add(boxMesh(12.6, 7.8, 19, createMaterial(`#2a2c33`, 0.6), 0, 0.6000000000000005, 0));
  e.add(boxMesh(11.4, 0.08, 17.6, createMaterial(`#1d1f25`, 0.75), 0, 8.4, 0));
  let t = createMaterial(`#cfcac0`, 0.3, 0.7);
  for (let n = 0; n < 5; n++) {
    for (let r of [1, -1]) {
      e.add(boxMesh(0.5, 1.6, 0.3, t, (n - 2) * PIN_PITCH, -0.9, r * 8.89));
    }
  }
  let n = new Color(`#5a5650`);
  let r = new Color(`#ff3b2a`);
  let i = {};
  let a = (t, n, r, a, o) => {
    let s = new Mesh(
      new BoxGeometry(n, 0.14, r),
      createMaterial(`#5a5650`, 0.45, 0, {
        emissive: `#ff2a1a`,
        emissiveIntensity: 0,
      }),
    );
    s.position.set(a, 8.5, o);
    e.add(s);
    let c = createGlowSprite(`#ff3b2a`, 4.2);
    c.position.set(a, 9.200000000000001, o);
    e.add(c);
    i[t] = {
      mesh: s,
      glow: c,
    };
  };
  for (let [e, [t, n, r]] of Object.entries(fl)) {
    a(e, r ? 5 : 1.5, r ? 1.5 : 5, t, n);
  }
  a(`dp`, 1.3, 1.3, 5.1, 6.9);
  e.userData.segments = {
    segs: i,
    unlit: n,
    red: r,
  };
  let o = dl.map((e, t) => [(t < 5 ? t - 2 : 7 - t) * PIN_PITCH, t < 5 ? 8.89 : -8.89, e]);
  e.userData.pinAt = (e, t) =>
    o.reduce((n, r) => (Math.hypot(r[0] - e, r[1] - t) < Math.hypot(n[0] - e, n[1] - t) ? r : n))[2];
  e.userData.part = {
    name: `7-segment display`,
    desc: `Seven LEDs shaped as an 8, a to g, and a decimal point, their − legs joined: give a segment + through a resistor and it lights.`,
  };
  addAnchor(e, 0, 12, 0);
  return e;
}
export function setDisplaySegments(e, t = ``) {
  let { segs: n, unlit: r, red: i } = e.userData.segments ?? {};
  if (n) {
    for (let [e, { mesh: a, glow: o }] of Object.entries(n)) {
      let n = e !== `dp` && t.includes(e);
      a.material.color.copy(n ? i : r);
      a.material.emissiveIntensity = n ? 1.1 : 0;
      o.material.opacity = n ? 0.28 : 0;
    }
  }
}
