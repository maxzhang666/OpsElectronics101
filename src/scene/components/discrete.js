import {
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CurvePath,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  LineCurve3,
  Matrix4,
  Mesh,
  PlaneGeometry,
  QuadraticBezierCurve3,
  SRGBColorSpace,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { encodeResistorBands, formatResistance, resistorBandColours } from "../../electronics.js";
import {
  PIN_PITCH,
  addAnchor,
  boxMesh,
  createCanvasTexture,
  createGlowSprite,
  createMaterial,
} from "../primitives.js";

export function createLed(e = `#e8392e`, { height: t = 9 } = {}) {
  let n = new Group();
  let r = createMaterial(e, 0.22, 0, {
    emissive: e,
    emissiveIntensity: 0.05,
  });
  let i = [
    [0, 0],
    [2.95, 0],
    [2.95, 1.1],
    [2.5, 1.1],
    [2.5, 5.6],
  ].map(([e, t]) => new Vector2(e, t));
  for (let e = 1; e <= 12; e++) {
    let t = (e / 12) * (Math.PI / 2);
    i.push(new Vector2(Math.cos(t) * 2.5, 5.6 + Math.sin(t) * 2.5));
  }
  let o = new Mesh(new LatheGeometry(i, 48), r);
  o.position.y = t;
  n.add(o);
  let s = createMaterial(`#d2cfc8`, 0.35, 0.6);
  for (let e of [-1.27, 1.27]) {
    n.add(boxMesh(0.55, t, 0.55, s, e, 0, 0));
  }
  let c = createGlowSprite(e, 26);
  c.position.y = t + 4.5;
  n.add(c);
  n.userData.light = {
    lens: r,
    glow: c,
  };
  n.userData.pins = [`+`, `−`];
  n.userData.part = {
    name: `5 mm LED`,
    desc: `Lights when current flows from the long leg (anode) to the short leg.`,
  };
  addAnchor(n, 0, t + 8.2, 0);
  return n;
}
export function createBandedResistor(
  e = [`red`, `red`, `brown`, `gold`],
  t = PIN_PITCH * 4,
  { lift: n = 3.4, name: r = `220 Ω resistor`, size: i = 1 } = {},
) {
  let o = new Group();
  let s = new Group();
  s.position.y = n;
  s.scale.setScalar(i);
  o.add(s);
  let c = createMaterial(`#e6cfa4`, 0.55);
  let l = [];
  let u = 6.4;
  let d = [
    [0, -6.4 / 2 - 0.4],
    [0.75, -6.4 / 2 - 0.35],
    [1.25, -6.4 / 2],
    [1.3, -2.1],
    [1.08, -6.4 / 2 + 1.7],
    [1.08, u / 2 - 1.7],
    [1.3, u / 2 - 1.1],
    [1.25, u / 2],
    [0.75, 3.5500000000000003],
    [0, 3.6],
  ];
  for (let [e, t] of d) {
    l.push(new Vector2(e, t));
  }
  let f = new Mesh(new LatheGeometry(l, 32), c);
  f.rotation.z = Math.PI / 2;
  s.add(f);
  let p = [-2, -1, 0, 1.9];
  let m = e.map((e, t) => {
    let n = Math.abs(p[t]) > 1.6 ? 1.33 : 1.12;
    let r = new Mesh(
      new CylinderGeometry(n, n, 0.5, 32, 1, true),
      createMaterial(resistorBandColours[e], 0.5),
    );
    r.rotation.z = Math.PI / 2;
    r.position.set(p[t], 0, 0);
    s.add(r);
    return r;
  });
  o.userData.bands = m;
  o.userData.bodyMat = c;
  o.userData.lift = n;
  o.userData.scorch = () => burnResistor(o);
  addAxialLeads(o, (u / 2) * i, t, n);
  o.userData.part = {
    name: r,
    desc: `Resists the flow of current: the higher its value, the less current gets through.`,
  };
  addAnchor(o, 0, n + i * 1.3, 0);
  return o;
}
var Pc = new Color(`#ff4a1c`);
export function setResistorHeat(e, t) {
  let n = e.userData.resistor ?? e;
  let r = n.userData.bodyMat;
  if (!r) {
    return;
  }
  let i = Math.max(0, Math.min(1, t));
  r.emissive.copy(Pc);
  r.emissiveIntensity = i * 0.85;
  let a = n.userData.heatGlow;
  if (!a && i > 0.01) {
    a = createGlowSprite(`#ff6a2a`, 18 / Math.sqrt(n.userData.drawnAt ?? 1));
    a.position.set(0, n.userData.lift ?? 3.4, 0);
    n.add(a);
    n.userData.heatGlow = a;
  }
  if (a) {
    a.material.opacity = Math.min(1, i * 2) * 0.9;
  }
}
var Ic = new Color(`#2e2622`);
function burnResistor(e) {
  e.userData.bodyMat.color.lerp(Ic, 0.85);
  for (let t of e.userData.bands ?? []) {
    t.material.color.lerp(Ic, 0.75);
  }
}
function addAxialLeads(t, n, r, a, { radius: o = 0.3, mat: s = createMaterial(`#d4d0c8`, 0.3, 0.65) } = {}) {
  for (let c of [-1, 1]) {
    let l = new CurvePath();
    let u = new Vector3(c * n, a, 0);
    let d = new Vector3((c * r) / 2 - c * 0.6, a, 0);
    let p = new Vector3((c * r) / 2, a - 0.6, 0);
    let m = new Vector3((c * r) / 2, -0.5, 0);
    l.add(new LineCurve3(u, d));
    l.add(new QuadraticBezierCurve3(d, new Vector3((c * r) / 2, a, 0), p));
    l.add(new LineCurve3(p, m));
    t.add(new Mesh(new TubeGeometry(l, 24, o, 6, false), s));
  }
}
export function createDiode(e = PIN_PITCH * 4, { lift: t = 3, zener: n = null } = {}) {
  let r = new Group();
  let i = 4.2;
  let a = new Mesh(
    new CapsuleGeometry(0.95, 2.3000000000000003, 6, 20),
    createMaterial(n ? `#c8483a` : `#e8823a`, 0.25, 0, {
      transparent: true,
      opacity: 0.92,
    }),
  );
  a.rotation.z = Math.PI / 2;
  a.position.y = t;
  r.add(a);
  let o = new Mesh(new CylinderGeometry(1, 1, 0.7, 24, 1, true), createMaterial(`#24262e`, 0.5));
  o.rotation.z = Math.PI / 2;
  o.position.set(i / 2 - 0.9, t, 0);
  r.add(o);
  let s = new Mesh(new CylinderGeometry(0.42, 0.42, 3, 12), createMaterial(`#cfcac0`, 0.3, 0.7));
  s.rotation.z = Math.PI / 2;
  s.position.y = t;
  r.add(s);
  addAxialLeads(r, i / 2, e, t);
  r.userData.pins = [`+`, `−`];
  r.userData.part = n
    ? {
        name: `${n} V zener diode`,
        desc: `Forwards, an ordinary diode. Turned round, it lets go at ${n} V and holds that voltage across itself.`,
      }
    : {
        name: `1N4148 diode`,
        desc: `A one-way valve for current: it flows towards the black band (the cathode), never back.`,
      };
  addAnchor(r, 0, t + 1.1, 0);
  return r;
}
export function createWireLink(e = PIN_PITCH * 4, t = `#3d6fc4`) {
  let n = new Group();
  addAxialLeads(n, 0, e, 2.2, {
    radius: 0.5,
    mat: createMaterial(t, 0.42),
  });
  n.userData.part = {
    name: `Wire link`,
    desc: `Just a wire: it lets through as much current as the circuit will take.`,
  };
  addAnchor(n, 0, 2.8, 0);
  return n;
}
var Vc = {
  10: [2, 5.2],
  22: [2.2, 6],
  47: [2.5, 6.5],
  100: [2.5, 7],
  470: [3, 9],
  2200: [3.6, 11.5],
};
export function createElectrolyticCapacitor(t = 470, { volts: n = 16, minusTo: r = null } = {}) {
  let i = new Group();
  let [a, o] = Vc[t] ?? Vc[470];
  let s = createCanvasTexture(512, 256, (e, r, i) => {
    e.fillStyle = `#2d4f8a`;
    e.fillRect(0, 0, r, i);
    e.fillStyle = `#dfe3ea`;
    e.fillRect(r * 0.19, 0, r * 0.16, i);
    e.fillStyle = `#2d4f8a`;
    e.font = `700 44px "Barlow Semi Condensed", sans-serif`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    for (let t of [0.25, 0.5, 0.75]) {
      e.fillText(`−`, r * 0.27, i * t);
    }
    e.save();
    e.translate(r * 0.1, i * 0.5);
    e.rotate(-Math.PI / 2);
    e.fillStyle = `#e8ecf2`;
    e.font = `700 38px "Barlow Semi Condensed", sans-serif`;
    e.fillText(`${t}µF ${n}V`, 0, 0);
    e.restore();
  });
  let c = createMaterial(`#cfd3d8`, 0.35, 0.6);
  let l = new Mesh(new CylinderGeometry(a, a, o, 36), [
    createMaterial(`#ffffff`, 0.45, 0, {
      map: s,
    }),
    c,
    createMaterial(`#2a2d38`, 0.6),
  ]);
  l.position.y = 2.6 + o / 2;
  i.add(l);
  let u = createMaterial(`#9aa0a8`, 0.4, 0.5);
  i.add(boxMesh(a * 1.3, 0.12, 0.3, u, 0, 2.6 + o, 0));
  i.add(boxMesh(0.3, 0.12, a * 1.3, u, 0, 2.6 + o, 0));
  let d = createMaterial(`#d2cfc8`, 0.35, 0.6);
  for (let e of r ? [-1.27] : [-1.27, 1.27]) {
    i.add(boxMesh(0.5, 3.2, 0.5, d, e, -0.6, 0));
  }
  if (r) {
    let t = new Vector3(1.27, -2.2, 0).add(r);
    let n = new CatmullRomCurve3([
      new Vector3(1.27, 2.6, 0),
      new Vector3(1.27, 1.2, 0),
      new Vector3(1.27 + r.x * 0.5, 0.75, r.z * 0.5),
      new Vector3(t.x, 0.6, t.z),
      t,
    ]);
    i.add(new Mesh(new TubeGeometry(n, 20, 0.25, 8, false), d));
  }
  i.userData.pins = [`+`, `−`];
  i.userData.part = {
    name: `${t} µF capacitor`,
    desc: `Two plates and a thin insulator, rolled up in a can: it stores charge. The stripe marks the − leg.`,
  };
  addAnchor(i, 0, 2.6 + o + 0.4, 0);
  return i;
}
export function createCeramicCapacitor(t = `104`, { turn: n = 0, lean: r = 0 } = {}) {
  let i = new Group();
  let a = document.createElement(`canvas`);
  a.width = a.height = 128;
  let o = new CanvasTexture(a);
  o.colorSpace = SRGBColorSpace;
  o.anisotropy = 8;
  let s = createMaterial(`#d9893c`, 0.4);
  let c = new Vector3(0, 1.2, 0);
  let l = new Group();
  l.position.copy(c);
  l.rotation.set(-r, n, 0, `YXZ`);
  let u = new Mesh(new CylinderGeometry(3.1, 3.1, 1.6, 36), [
    s,
    createMaterial(`#ffffff`, 0.4, 0, {
      map: o,
    }),
    s,
  ]);
  u.rotation.x = Math.PI / 2;
  u.position.y = 6.1 - c.y;
  l.add(u);
  i.add(l);
  let d = createMaterial(`#d2cfc8`, 0.35, 0.6);
  for (let t of [-1.27, 1.27]) {
    let n = new Vector3(t, 2.4, 0).applyEuler(l.rotation).add(c);
    let r = new Vector3(t * 0.95, 0.9, 0).applyEuler(l.rotation).add(c);
    let a = new CatmullRomCurve3([new Vector3(t, -2.4, 0), new Vector3(t, 0.4, 0), r, n]);
    i.add(new Mesh(new TubeGeometry(a, 16, 0.23, 8, false), d));
  }
  i.userData.code = {
    canvas: a,
    texture: o,
  };
  i.userData.part = {
    name: `Ceramic capacitor`,
    desc: `Small and not fussy about polarity. Its value is printed as a three-digit code, in picofarads.`,
  };
  addAnchor(i, 0, 9.6, 0);
  setCapacitorCode(i, t);
  return i;
}
export function setCapacitorCode(e, t) {
  let n = e.userData.code;
  if (!n || n.shown === t) {
    return;
  }
  n.shown = t;
  let r = n.canvas.getContext(`2d`);
  r.fillStyle = `#d9893c`;
  r.fillRect(0, 0, 128, 128);
  r.fillStyle = `#3a2412`;
  r.font = `700 58px "Barlow Semi Condensed", sans-serif`;
  r.textAlign = `center`;
  r.textBaseline = `middle`;
  r.save();
  r.translate(64, 64);
  r.rotate(-Math.PI / 2);
  r.fillText(t, 0, 2);
  r.restore();
  n.texture.needsUpdate = true;
}
export function createSlideSwitch() {
  let e = new Group();
  let t = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let n of [-2.54, 0, PIN_PITCH]) {
    e.add(boxMesh(0.6, 3.4, 0.4, t, n, -0.6, 0));
  }
  e.userData.pins = [`1`, `COM`, `2`];
  e.add(boxMesh(8.6, 2.2, 4, createMaterial(`#2a2d38`, 0.5), 0, 0.2, 0));
  e.add(boxMesh(8.8, 1.6, 4.2, createMaterial(`#cfd3d8`, 0.32, 0.6), 0, 2.4, 0));
  e.add(boxMesh(5.6, 0.1, 1.8, createMaterial(`#16171c`, 0.8), 0, 4, 0));
  let n = boxMesh(2.4, 3, 1.6, createMaterial(`#2a2d38`, 0.45), 0, 4, 0);
  e.add(n);
  e.userData.slider = n;
  e.userData.part = {
    name: `Slide switch`,
    desc: `Push the slider left or right: the middle leg connects to the leg on that side, and stays there.`,
  };
  addAnchor(e, 0, 7.4, 0);
  return e;
}
export function setSlideSwitch(e, t) {
  let n = e.userData.slider;
  if (n) {
    n.position.x = t ? 1.6 : -1.6;
  }
}
export function createTransistor(t = `BC547`, { pnp: n = false, mosfet: r = false } = {}) {
  let a = new Group();
  let o = createMaterial(`#25272f`, 0.5);
  let s = 2.4;
  let c = 4.8;
  let u = new Mesh(new CylinderGeometry(s, s, c, 28, 1, false, Math.PI / 2, Math.PI), o);
  u.position.set(0, 5.6, 1);
  a.add(u);
  let d = createCanvasTexture(256, 256, (e, n, i) => {
    e.fillStyle = `#25272f`;
    e.fillRect(0, 0, n, i);
    e.fillStyle = `rgba(220, 220, 230, 0.75)`;
    e.textAlign = `center`;
    e.font = `700 64px "Barlow Semi Condensed", sans-serif`;
    e.fillText(t, n / 2, i * 0.46);
    e.font = `600 44px "Barlow Semi Condensed", sans-serif`;
    e.fillText(r ? `S  G  D` : `C  B  E`, n / 2, i * 0.82);
  });
  let f = new Mesh(
    new PlaneGeometry(s * 2, c),
    createMaterial(`#ffffff`, 0.5, 0, {
      map: d,
    }),
  );
  f.position.set(0, 5.6, 1.01);
  a.add(f);
  let p = createMaterial(`#d2cfc8`, 0.35, 0.6);
  [-1, 0, 1].forEach((t) => {
    let n = new CurvePath();
    let r = new Vector3(t * 1.27, 3.2, 0);
    let o = new Vector3(t * PIN_PITCH, 1.6, 0);
    let s = new Vector3(t * PIN_PITCH, -0.5, 0);
    n.add(new LineCurve3(r, o));
    n.add(new LineCurve3(o, s));
    a.add(new Mesh(new TubeGeometry(n, 6, 0.24, 6, false), p));
  });
  a.userData.pins = r ? [`S`, `G`, `D`] : [`C`, `B`, `E`];
  a.userData.part = r
    ? {
        name: `${t} MOSFET`,
        desc: `A transistor worked by voltage alone: its gate (the middle leg) takes no current, and a few volts on it let current flow from its drain to its source.`,
      }
    : n
      ? {
          name: `${t} transistor`,
          desc: `A PNP transistor: a small current out of its base (the middle leg) lets a much bigger current flow from its emitter to its collector.`,
        }
      : {
          name: `${t} transistor`,
          desc: `An NPN transistor: a small current into its base (the middle leg) lets a much bigger current flow from its collector to its emitter.`,
        };
  addAnchor(a, 0, 8.4, 0);
  return a;
}
function Jc() {
  let t = new Group();
  let n = new Vector3(0.78, 0.55, -0.3).normalize();
  let r = new Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize();
  let i = new Mesh(new CapsuleGeometry(2.7, 20, 6, 20), createMaterial(`#e7ae88`, 0.6));
  i.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), n);
  i.position.copy(n).multiplyScalar(12.7);
  t.add(i);
  let a = new Mesh(new SphereGeometry(1.9, 16, 10), createMaterial(`#f3d3c6`, 0.35));
  a.scale.set(1, 0.3, 1.4);
  a.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(r, n), r, n));
  a.position.copy(n).multiplyScalar(4.6).addScaledVector(r, 2.45);
  t.add(a);
  t.visible = false;
  return t;
}
export function createTouchPad() {
  let e = new Group();
  let t = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let n of [-1.27, 1.27]) {
    e.add(boxMesh(0.5, 4.2, 0.5, t, n, -0.6, 0));
  }
  let n = createCanvasTexture(256, 220, (e, t, n) => {
    e.fillStyle = `#2f6b4a`;
    e.fillRect(0, 0, t, n);
    e.fillStyle = `#e0b44a`;
    e.fillRect(12, 10, 18, n - 20);
    e.fillRect(t - 30, 10, 18, n - 20);
    for (let n of [16, 76, 136, 196]) {
      e.fillRect(12, n - 8, t - 60, 16);
    }
    for (let n of [46, 106, 166]) {
      e.fillRect(48, n - 8, t - 60, 16);
    }
  });
  let r = createMaterial(`#2a5a3e`, 0.6);
  let i = new Mesh(new BoxGeometry(7.4, 1, 6.4), [
    r,
    r,
    createMaterial(`#ffffff`, 0.4, 0.2, {
      map: n,
    }),
    r,
    r,
    r,
  ]);
  i.position.y = 4.1;
  e.add(i);
  let a = Jc();
  a.position.y = 4.6;
  a.visible = false;
  e.add(a);
  e.userData.onPress = (e) => {
    a.visible = e;
  };
  e.userData.part = {
    name: `Touch pad`,
    desc: `Two copper combs that never quite meet. Put your finger across them and a tiny current flows through your skin.`,
  };
  addAnchor(e, 0, 4.8, 0);
  return e;
}
export function createThermistor(t = PIN_PITCH) {
  let n = new Group();
  let r = createMaterial(`#d4d0c8`, 0.3, 0.65);
  if (t <= 2.55) {
    for (let e of [-1.27, 1.27]) {
      n.add(boxMesh(0.45, 4.8, 0.45, r, e, -0.6, 0));
    }
  } else {
    for (let a of [-1, 1]) {
      let o = new CurvePath();
      let s = new Vector3(a * 1, 4.6, 0);
      let c = new Vector3((a * t) / 2, 2.4, 0);
      let l = new Vector3((a * t) / 2, -0.6, 0);
      o.add(new LineCurve3(s, c));
      o.add(new LineCurve3(c, l));
      n.add(new Mesh(new TubeGeometry(o, 8, 0.22, 6, false), r));
    }
  }
  let a = new Mesh(new SphereGeometry(2.1, 24, 16), createMaterial(`#2a2d38`, 0.3));
  a.scale.set(1.15, 1.25, 0.8);
  a.position.y = 6.2;
  n.add(a);
  let o = Jc();
  o.position.y = 8.8;
  n.add(o);
  n.userData.onPress = (e) => {
    o.visible = e;
  };
  n.userData.part = {
    name: `10 kΩ thermistor`,
    desc: `An NTC thermistor: its resistance falls as it warms up. Hold your finger on it to warm it.`,
  };
  addAnchor(n, 0, 9, 0);
  return n;
}
export function createTrimmer() {
  let e = new Group();
  let t = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let n of [-2.54, 0, PIN_PITCH]) {
    e.add(boxMesh(0.5, 3.2, 0.4, t, n, -0.6, 0));
  }
  let n = createCanvasTexture(200, 140, (e, t, n) => {
    e.fillStyle = `#3b62b3`;
    e.fillRect(0, 0, t, n);
    e.fillStyle = `rgba(240, 240, 248, 0.9)`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.font = `700 70px "Barlow Semi Condensed", sans-serif`;
    e.fillText(`104`, t / 2, n / 2 + 4);
  });
  let r = createMaterial(`#3b62b3`, 0.5);
  let i = createMaterial(`#ffffff`, 0.5, 0, {
    map: n,
  });
  let a = new Mesh(new BoxGeometry(6.6, 4.4, 6.6), [r, r, r, r, i, r]);
  a.position.set(0, 4.800000000000001, -1);
  e.add(a);
  let o = new Group();
  o.position.set(0, 7, -1);
  let s = new Mesh(new CylinderGeometry(2.6, 2.6, 0.8, 28), createMaterial(`#f1eee6`, 0.45));
  s.position.y = 0.4;
  o.add(s);
  let c = createMaterial(`#5d5a54`, 0.6);
  o.add(boxMesh(4, 0.3, 0.7, c, 0, 0.62, 0), boxMesh(0.7, 0.3, 4, c, 0, 0.62, 0));
  e.add(o);
  e.userData.knob = o;
  e.userData.pins = [`1`, `2`, `3`];
  e.userData.part = {
    name: `100 kΩ trimmer`,
    desc: `A small adjustable resistor. Turn its screw to change the resistance between its middle leg and an end one.`,
  };
  addAnchor(e, 0, 8.4, -1);
  return e;
}
export function createHallSwitch() {
  let t = new Group();
  let n = 3.4;
  let r = new Shape();
  [
    [-2.05, -0.8],
    [2.05, -0.8],
    [2.05, 0.35],
    [1.6, 0.8],
    [-1.6, 0.8],
    [-2.05, 0.35],
  ].forEach(([e, t], n) => (n ? r.lineTo(e, -t) : r.moveTo(e, -t)));
  r.closePath();
  let a = new Mesh(
    new ExtrudeGeometry(r, {
      depth: 3,
      bevelEnabled: false,
    }),
    createMaterial(`#25272f`, 0.5),
  );
  a.rotation.x = -Math.PI / 2;
  a.position.y = n;
  t.add(a);
  let o = (e, t) =>
    createCanvasTexture(256, 180, (n, r, i) => {
      n.fillStyle = `#25272f`;
      n.fillRect(0, 0, r, i);
      n.fillStyle = `rgba(220, 220, 230, 0.8)`;
      n.textAlign = `center`;
      n.font = `700 64px "Barlow Semi Condensed", sans-serif`;
      n.fillText(e, r / 2, i * 0.48);
      n.font = `600 40px "Barlow Semi Condensed", sans-serif`;
      n.fillText(t, r / 2, i * 0.86);
    });
  let c = new Mesh(
    new PlaneGeometry(3.2, 3),
    createMaterial(`#ffffff`, 0.5, 0, {
      map: o(`HALL`, ``),
    }),
  );
  c.position.set(0, 4.9, 0.81);
  t.add(c);
  let u = new Mesh(
    new PlaneGeometry(4.1, 3),
    createMaterial(`#ffffff`, 0.5, 0, {
      map: o(``, `OUT GND V+`),
    }),
  );
  u.position.set(0, 4.9, -0.81);
  u.rotation.y = Math.PI;
  t.add(u);
  let d = createMaterial(`#d2cfc8`, 0.35, 0.6);
  [-1, 0, 1].forEach((r) => {
    let a = new CurvePath();
    let o = new Vector3(r * 1.27, n, 0);
    let s = new Vector3(r * PIN_PITCH, 1.7999999999999998, 0);
    let c = new Vector3(r * PIN_PITCH, -0.5, 0);
    a.add(new LineCurve3(o, s));
    a.add(new LineCurve3(s, c));
    t.add(new Mesh(new TubeGeometry(a, 6, 0.22, 6, false), d));
  });
  t.userData.pins = [`V+`, `GND`, `OUT`];
  t.userData.part = {
    name: `Hall-effect switch`,
    desc: `A magnet sensor chip with legs for power, ground and its output. A south pole held up to its printed face turns the output on.`,
  };
  addAnchor(t, 0, 6.8, 0);
  return t;
}
export function createReedSwitch(e = PIN_PITCH * 6) {
  let t = new Group();
  let n = 2.6;
  let r = new Mesh(
    new CapsuleGeometry(1.3, 10.4, 6, 20),
    createMaterial(`#dfeeea`, 0.08, 0, {
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
  );
  r.rotation.z = Math.PI / 2;
  r.position.y = n;
  r.renderOrder = 1;
  t.add(r);
  let i = createMaterial(`#c9a54a`, 0.35, 0.6);
  let a = (e, n, r) => {
    let a = new Group();
    a.position.set(e, r, 0);
    let o = Math.abs(n - e);
    let s = new Mesh(new BoxGeometry(o, 0.22, 0.9), i);
    s.position.x = Math.sign(n - e) * (o / 2);
    a.add(s);
    t.add(a);
    return a;
  };
  let o = a(-13 / 2, 1.2, 2.88);
  a(13 / 2, -1.2, 2.3200000000000003);
  t.userData.reed = o;
  addAxialLeads(t, 6.8, e, n);
  t.userData.part = {
    name: `Reed switch`,
    desc: `Two thin iron reeds sealed in glass. A magnet nearby pulls them together and closes the circuit.`,
  };
  addAnchor(t, 0, 4.2, 0);
  return t;
}
export function setReedSwitch(e, t) {
  let n = e.userData.reed;
  if (n) {
    n.rotation.z = t ? -0.072 : 0;
  }
}
export function createMagnet() {
  let e = new Group();
  let t = createMaterial(`#ffffff`, 0.45, 0, {
    map: createCanvasTexture(320, 100, (e, t, n) => {
      e.fillStyle = `#3d6fc4`;
      e.fillRect(0, 0, t / 2, n);
      e.fillStyle = `#d64a3a`;
      e.fillRect(t / 2, 0, t / 2, n);
      e.fillStyle = `rgba(255, 255, 255, 0.92)`;
      e.font = `700 64px "Barlow Semi Condensed", sans-serif`;
      e.textAlign = `center`;
      e.textBaseline = `middle`;
      e.fillText(`S`, t / 4, n / 2 + 3);
      e.fillText(`N`, (t * 3) / 4, n / 2 + 3);
    }),
  });
  let n = [
    createMaterial(`#d64a3a`, 0.45),
    createMaterial(`#3d6fc4`, 0.45),
    t,
    createMaterial(`#2a2d38`, 0.6),
    t,
    t,
  ];
  e.add(new Mesh(new BoxGeometry(16, 4, 5), n));
  e.children[0].position.y = 2;
  e.userData.part = {
    name: `Magnet`,
    desc: `Click it to bring it up to the reed switch, or take it away again.`,
  };
  addAnchor(e, 0, 4.4, 0);
  return e;
}
export function setResistorBands(e, t, n) {
  e.userData.bands?.forEach((e, n) =>
    e.material.color.set(resistorBandColours[t[n]] ?? resistorBandColours.black),
  );
  if (n && e.userData.part) {
    e.userData.part = {
      ...e.userData.part,
      name: n,
    };
  }
}
export function createResistor(e, t = PIN_PITCH * 4, { lift: n, size: r, watts: i } = {}) {
  return createBandedResistor(encodeResistorBands(e), t, {
    name: `${formatResistance(e)} resistor${i ? `, ${i} W` : ``}`,
    lift: n,
    size: r,
  });
}
