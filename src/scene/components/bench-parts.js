import {
  BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { translate } from "../../i18n.js";
import {
  PIN_PITCH,
  addAnchor,
  boxMesh,
  createCanvasTexture,
  createGlowSprite,
  createMaterial,
} from "../primitives.js";
import { createContacts, createMaterialSample, createPotentiometer } from "./controls-and-sensors.js";
import { createLed, createResistor } from "./discrete.js";
import { _l } from "./jumpers.js";
import { createLead } from "./meter.js";

var Vu = Math.PI / 180;
var Hu = createMaterial(`#c9a24a`, 0.32, 0.8);
var Uu = createMaterial(`#c99a62`, 0.75);
var Wu = createMaterial(`#5b3a26`, 0.7);
var Gu = (t, n, r) => new Vector3(t, n, r);
export var Ku = 0.85;
export var qu = {
  battery: {
    plus: Gu(-19.6, 6, 0),
    minus: Gu(17, 6, 0),
  },
  bulb: {
    a: Gu(-6.5, 4.4, 0),
    b: Gu(6.5, 4.4, 0),
  },
  switch: {
    a: Gu(-10.5, 3.6, 0),
    b: Gu(10.5, 3.6, 0),
  },
  stand: {
    a: Gu(-15.5, 3.8, 3.2),
    b: Gu(15.5, 3.8, 3.2),
  },
  generator: {
    plus: Gu(-10.5, 4.2, 4.8),
    minus: Gu(10.5, 4.2, 4.8),
  },
  resistor: {
    a: Gu(-7.5, 4.2, 0),
    b: Gu(7.5, 4.2, 0),
  },
  led: {
    a: Gu(-6.5, 4.4, 0),
    b: Gu(6.5, 4.4, 0),
  },
  pot: {
    a: Gu(-11.6, 4.2, 5),
    b: Gu(11.6, 4.2, 5),
  },
  adapter: {
    a: Gu(-13.5, 4.2, 7),
    b: Gu(13.5, 4.2, 7),
  },
  joint: {
    a: Gu(0, 4.2, 0),
  },
};
export var Ju = 3.6;
export var Yu = (e, t) => createLead(e, t, Ku);
export function Xu(e, t, n, r) {
  let i = new Mesh(new CylinderGeometry(1.15, 1.15, 1.2, 14), Hu);
  i.position.set(t, n + 0.6, r);
  e.add(i);
}
export function createBenchBattery(e = 3, { turned: t = false } = {}) {
  let n = new Group();
  let r = createCanvasTexture(1024, 512, (n, r, i) => {
    n.fillStyle = `#86c94a`;
    n.fillRect(0, 0, r, i);
    n.fillStyle = `#2a3150`;
    n.fillRect(0, 0, r, i * 0.06);
    n.fillRect(0, i * 0.965, r, i * 0.035);
    n.fillStyle = `#f2c43d`;
    n.fillRect(0, i * 0.11, r, i * 0.09);
    n.fillStyle = `#2a3150`;
    n.fillRect(0, i * 0.22, r, i * 0.025);
    for (let a of t ? [0.375, 0.875] : [0.125, 0.625]) {
      let o = a * r;
      n.save();
      n.translate(o, i * 0.6);
      n.rotate(t ? -Math.PI / 2 : Math.PI / 2);
      n.fillStyle = `#1f2a1a`;
      n.font = `700 110px "Barlow Semi Condensed", sans-serif`;
      n.textAlign = `center`;
      n.textBaseline = `middle`;
      n.fillText(`${e} V`, -20, 0);
      n.fillStyle = `#ef6b2f`;
      n.beginPath();
      n.moveTo(146, -40);
      n.lineTo(110, 6);
      n.lineTo(132, 6);
      n.lineTo(118, 40);
      n.lineTo(156, -8);
      n.lineTo(134, -8);
      n.closePath();
      n.fill();
      n.restore();
      n.fillStyle = `#f4efe3`;
      n.font = `700 64px "Barlow Semi Condensed", sans-serif`;
      n.textAlign = `center`;
      n.textBaseline = `middle`;
      n.fillText(`+`, o, i * 0.03 + 2);
      n.fillText(`−`, o, i * 0.982);
    }
  });
  let i = createMaterial(`#c9cdd3`, 0.3, 0.75);
  let a = new CylinderGeometry(6, 6, 34, 48, 1, false);
  a.rotateZ(Math.PI / 2);
  let o = new Mesh(a, [
    createMaterial(`#ffffff`, 0.5, 0, {
      map: r,
    }),
    createMaterial(`#2a3150`, 0.5),
    createMaterial(`#2a3150`, 0.5),
  ]);
  o.position.y = 6;
  n.add(o);
  let s = new Mesh(new CylinderGeometry(4.32, 4.32, 0.5, 32), i);
  s.rotation.z = Math.PI / 2;
  s.position.set(-17.25, 6, 0);
  n.add(s);
  let c = new Mesh(new CylinderGeometry(2.4, 2.4, 2.6, 18), i);
  c.rotation.z = Math.PI / 2;
  c.position.set(-18.3, 6, 0);
  n.add(c);
  let l = new Mesh(new CylinderGeometry(4.92, 4.92, 0.4, 32), i);
  l.rotation.z = Math.PI / 2;
  l.position.set(17.2, 6, 0);
  n.add(l);
  n.userData.terminals = {
    plus: Gu(-19.6, 6, 0),
    minus: Gu(17, 6, 0),
  };
  let u = createGlowSprite(`#ff5a2a`, 46);
  u.position.y = 6;
  n.add(u);
  n.userData.heat = u;
  n.userData.tick = (e) => {
    u.material.opacity = Math.min(1, e.heat ?? 0) * (0.75 + Math.sin(performance.now() / 90) * 0.25);
  };
  n.userData.part = {
    name: `Battery · ${e} V`,
    desc: `Pushes current out of its + end, round the circuit and back into its − end.`,
  };
  addAnchor(n, 0, 13, 0);
  return n;
}
export function createLightBulb() {
  let e = new Group();
  e.add(boxMesh(18, 3.2, 10, Wu));
  Xu(e, -6.5, 3.2, 0);
  Xu(e, 6.5, 3.2, 0);
  let t = new Mesh(new CylinderGeometry(3.4, 3.8, 3, 20), createMaterial(`#3a3d46`, 0.5));
  t.position.y = 4.7;
  e.add(t);
  for (let t = 0; t < 3; t++) {
    let n = new Mesh(new CylinderGeometry(3.05, 3.05, 0.9, 20), createMaterial(`#b9bcc2`, 0.35, 0.7));
    n.position.y = 6.7 + t * 1.05;
    e.add(n);
  }
  let n = [
    [2.9, 0],
    [3.1, 1.2],
  ];
  for (let e = 0; e <= 18; e++) {
    let t = Vu * -70 + (e / 18) * 160 * Vu;
    n.push([Math.cos(t) * 6.6, 7.2 + Math.sin(t) * 6.6]);
  }
  n.push([0, 13.85]);
  let r = createMaterial(`#fff3c8`, 0.15, 0, {
    transparent: true,
    opacity: 0.6,
    emissive: `#ffcf3a`,
    emissiveIntensity: 0.05,
    depthWrite: false,
  });
  let i = new Mesh(
    new LatheGeometry(
      n.map(([e, t]) => new Vector2(Math.max(0, e), t)),
      40,
    ),
    r,
  );
  i.position.y = 9.6;
  e.add(i);
  let o = createMaterial(`#6a4a2a`, 0.5, 0, {
    emissive: `#ffb020`,
    emissiveIntensity: 0,
  });
  let s = [];
  for (let e = 0; e <= 40; e++) {
    let t = e / 40;
    s.push(Gu(-2.2 + t * 4.4, 17.2 + Math.sin(t * Math.PI * 10) * 0.45, Math.cos(t * Math.PI * 10) * 0.45));
  }
  let c = new Mesh(new TubeGeometry(new CatmullRomCurve3(s), 80, 0.18, 6), o);
  e.add(c);
  for (let t of [-2.2, 2.2]) {
    e.add(boxMesh(0.28, 7.5, 0.28, createMaterial(`#8d8f94`, 0.4, 0.6), t, 9.8, 0));
  }
  let l = createGlowSprite(`#ffd75a`, 44);
  l.position.y = 17;
  e.add(l);
  e.userData.light = {
    lens: r,
    glow: l,
    gain: 1.6,
    also: [o],
  };
  e.userData.terminals = {
    a: Gu(-6.5, 4.4, 0),
    b: Gu(6.5, 4.4, 0),
  };
  e.userData.part = {
    name: `Light bulb`,
    desc: `Current through its thin filament heats it white-hot: the more current, the brighter.`,
  };
  addAnchor(e, 0, 24.5, 0);
  return e;
}
export function createKnifeSwitch() {
  let e = new Group();
  e.add(boxMesh(26, 2.4, 10, Uu));
  Xu(e, -10.5, 2.4, 0);
  Xu(e, 10.5, 2.4, 0);
  let t = createMaterial(`#c8743a`, 0.3, 0.75);
  for (let n of [-1.4, 1.4]) {
    e.add(boxMesh(2.4, 4.6, 0.5, t, -6.5, 2.4, n));
    e.add(boxMesh(2.4, 4.6, 0.5, t, 7, 2.4, n));
  }
  let n = new Group();
  n.position.set(-6.5, 6.1, 0);
  n.add(boxMesh(16.5, 0.7, 2.2, t, 8.25, -0.35, 0));
  let r = new Mesh(new CapsuleGeometry(1.15, 4, 4, 12), createMaterial(`#3d6fd8`, 0.45));
  r.rotation.z = Math.PI / 2;
  r.position.set(19.2, 0, 0);
  n.add(r);
  e.add(n);
  e.userData.pivot = n;
  e.userData.terminals = {
    a: Gu(-10.5, 3.6, 0),
    b: Gu(10.5, 3.6, 0),
  };
  e.userData.part = {
    name: `Switch`,
    desc: `A gap you can open and close: click it to lift the blade out of its clip, or drop it back in.`,
  };
  addAnchor(e, 4, 9, 0);
  setKnifeSwitch(e, true);
  return e;
}
export function setKnifeSwitch(e, t) {
  let n = e.userData.pivot;
  if (n) {
    n.rotation.z = t ? 0 : Vu * 52;
  }
}
var td = 2.4;
var nd = 2.6;
export function rd() {
  let e = new Group();
  e.add(boxMesh(36, nd, 12, Uu));
  let t = createContacts(PIN_PITCH * 4);
  t.scale.setScalar(td);
  t.position.y = nd;
  e.add(t);
  Xu(e, -15.5, nd, 3.2);
  Xu(e, 15.5, nd, 3.2);
  e.userData.terminals = {
    a: Gu(-15.5, 3.8, 3.2),
    b: Gu(15.5, 3.8, 3.2),
  };
  e.userData.part = {
    name: `Contacts`,
    desc: `Two bare posts: whatever you lay across them becomes part of the circuit.`,
  };
  addAnchor(e, -12, 16, 0);
  return e;
}
export var id = PIN_PITCH * 4 * td;
export var ad = 15.08;
export function od(e) {
  let t = new Group();
  let n = createMaterialSample(e);
  n.scale.setScalar(td);
  n.position.y = nd;
  t.add(n);
  t.userData.part = n.userData.part;
  addAnchor(t, 0, 20.08, 0);
  return t;
}
export function sd(e, n) {
  let r = new Group();
  let i = createMaterial(`#f3d2a0`, 0.7);
  let a = createMaterial(e, 0.6);
  let o = createMaterial(`#2a2d38`, 0.6);
  let s = [-1.1, 1.1].map((e) => {
    let t = new Group();
    t.position.set(e, 4.9, 0);
    let n = new Mesh(new CapsuleGeometry(0.75, 3.6, 4, 10), a);
    n.position.y = -2.3;
    t.add(n);
    let o = new Mesh(new SphereGeometry(0.95, 12, 8), i);
    o.scale.set(1, 0.6, 1.5);
    o.position.set(0, -4.35, 0.5);
    t.add(o);
    r.add(t);
    return t;
  });
  r.userData.legs = s;
  let c = new Mesh(new CapsuleGeometry(2.7, 3.2, 6, 16), a);
  c.position.y = 8;
  r.add(c);
  let u = new Mesh(new SphereGeometry(2.5, 20, 16), i);
  u.position.y = 13.6;
  r.add(u);
  for (let e of [-0.85, 0.85]) {
    let t = new Mesh(new SphereGeometry(0.34, 10, 8), o);
    t.position.set(e, 14, 2.3);
    r.add(t);
  }
  let d = boxMesh(2.6, 0.22, 0.2, o, 0, 14.75, 2.25);
  d.rotation.z = 0.12;
  r.add(d);
  let f = boxMesh(1.1, 0.2, 0.2, o, 0, 12.6, 2.4);
  r.add(f);
  for (let e of [-0.35, 0, 0.35]) {
    let t = boxMesh(0.18, 1.3, 0.18, o, Math.sin(e) * 1.2, 15.9, 0);
    t.rotation.z = -e;
    r.add(t);
  }
  let p = createCanvasTexture(128, 128, (e, t, r) => {
    e.clearRect(0, 0, t, r);
    e.fillStyle = `#ffffff`;
    e.font = `800 100px "Barlow Semi Condensed", sans-serif`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.fillText(n, t / 2, r / 2 + 6);
  });
  let m = new Mesh(
    new PlaneGeometry(3, 3),
    new MeshBasicMaterial({
      map: p,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.position.set(0, 8.3, 2.75);
  m.layers.set(1);
  r.add(m);
  let h = [-1, 1].map((e) => {
    let t = new Group();
    t.position.set(e * 2.8, 10.3, 0);
    let n = new Mesh(new CapsuleGeometry(0.62, 3.8, 4, 10), a);
    n.position.y = -2.4;
    t.add(n);
    let o = new Mesh(new SphereGeometry(0.85, 12, 8), i);
    o.position.y = -4.6;
    t.add(o);
    r.add(t);
    return t;
  });
  r.userData.arms = h;
  return r;
}
export var cd = 9.2;
var ld = 4.6;
export var ud = (e, t) => ld - (ld - t) * Math.exp(-((e / 7.5) ** 2));
export function dd(e = 3) {
  let t = new Group();
  let n = createMaterial(`#cfe8f4`, 0.12, 0, {
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: 2,
  });
  let r = new Mesh(new BufferGeometry(), n);
  r.rotation.z = -Math.PI / 2;
  r.position.y = cd;
  t.add(r);
  for (let e of [-19, 19]) {
    t.add(boxMesh(3, 5, 6, Uu, e, 0, 0));
    let n = new Mesh(new TorusGeometry(4.8999999999999995, 0.5, 8, 24, Math.PI), Uu);
    n.rotation.set(0, Math.PI / 2, Math.PI);
    n.position.set(e, cd, 0);
    t.add(n);
  }
  let i = new Mesh(new TorusGeometry(1, 0.55, 8, 28), createMaterial(`#9a6a3a`, 0.85));
  i.rotation.y = Math.PI / 2;
  i.position.y = cd;
  t.add(i);
  t.userData.pipe = r;
  t.userData.loop = i;
  t.userData.part = {
    name: `The wire, as a pipe`,
    desc: `Current flows along it like water. Its narrow neck is the resistance.`,
  };
  addAnchor(t, 14, 14.799999999999999, 0);
  fd(t, e);
  return t;
}
export function fd(e, t) {
  let n = [];
  for (let e = 0; e <= 60; e++) {
    let r = -25 + (e / 60) * 50;
    n.push(new Vector2(ud(r, t), r));
  }
  let r = e.userData.pipe;
  r.geometry.dispose();
  r.geometry = new LatheGeometry(n, 40);
  let i = e.userData.loop;
  i.scale.setScalar(t + 0.45);
  i.geometry.dispose();
  i.geometry = new TorusGeometry(1, 0.55 / (t + 0.45), 8, 28);
}
export function createGenerator() {
  let e = new Group();
  e.add(boxMesh(26, 3, 14, createMaterial(`#2c3242`, 0.55)));
  Xu(e, -10.5, 3, 4.8);
  Xu(e, 10.5, 3, 4.8);
  let n = createMaterial(`#c8743a`, 0.4, 0.6);
  for (let t of [-1, 1]) {
    e.add(boxMesh(2, 10, 7, createMaterial(`#3a3f4c`, 0.5), t * 10, 3, -1));
    let r = new Mesh(new CylinderGeometry(3.4, 3.4, 5, 24), n);
    r.rotation.z = Math.PI / 2;
    r.position.set(t * 6.6, 8.5, -1);
    e.add(r);
  }
  let r = new Group();
  r.position.set(0, 8.5, -1);
  let i = new Group();
  let a = createMaterial(`#d8432f`, 0.5);
  let o = createMaterial(`#3d6fc4`, 0.5);
  r.add(boxMesh(3.6, 3, 3, a, -1.8, -1.5, 0));
  r.add(boxMesh(3.6, 3, 3, o, 1.8, -1.5, 0));
  r.add(boxMesh(0.8, 10, 0.8, _l, 0, 1.5, 0));
  i.add(boxMesh(7, 0.9, 1.4, createMaterial(`#2a2d38`, 0.5), 3.2, 11, 0));
  let s = new Mesh(new CylinderGeometry(0.9, 0.9, 3.4, 12), createMaterial(`#e3604b`, 0.5));
  s.position.set(6.4, 13.2, 0);
  i.add(s);
  r.add(i);
  let c = new Mesh(
    new CylinderGeometry(7.2, 7.2, 0.6, 32),
    new MeshBasicMaterial({
      color: `#2a2d38`,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  c.position.y = 11.5;
  c.layers.set(1);
  c.visible = false;
  r.add(c);
  e.add(r);
  e.userData.rotor = r;
  e.userData.terminals = {
    plus: Gu(-10.5, 4.2, 4.8),
    minus: Gu(10.5, 4.2, 4.8),
  };
  e.userData.tick = (e) => {
    r.rotation.y = e.spin ?? 0;
    i.visible = !e.blur;
    c.visible = !!e.blur;
  };
  e.userData.part = {
    name: `Generator · AC`,
    desc: `Turn the crank and the spinning magnet pushes current one way, then the other: alternating current.`,
  };
  addAnchor(e, 0, 22, 0);
  return e;
}
export var md = 2.54;
export function hd() {
  let e = new Group();
  e.add(boxMesh(16, 3, 26, Wu));
  for (let t of [-1, 1]) {
    e.add(boxMesh(1.2, 0.6, 24, Hu, t * md, 3, 0));
  }
  e.userData.terminals = {
    a: Gu(-2.54, 3.6, -11.5),
    b: Gu(md, 3.6, 11.5),
  };
  e.userData.part = {
    name: `LED stand`,
    desc: `Two brass bars: both LEDs stand across them, facing opposite ways.`,
  };
  addAnchor(e, 0, 4, 12);
  return e;
}
export function gd(e) {
  let t = new Group();
  let n = createLed(e);
  n.scale.setScalar(2);
  n.position.y = 3.6;
  t.add(n);
  t.userData.light = n.userData.light;
  t.userData.part = n.userData.part;
  addAnchor(t, 0, 39.6, 0);
  return t;
}
export function createMountedResistor(e = 220, { watts: t, size: n } = {}) {
  let r = new Group();
  r.add(boxMesh(20, 3, 8, Uu));
  Xu(r, -7.5, 3, 0);
  Xu(r, 7.5, 3, 0);
  let i = createResistor(e, 6.2, {
    watts: t,
    size: n,
  });
  i.scale.setScalar(2.4);
  i.userData.drawnAt = 2.4;
  i.position.y = 4.2;
  r.add(i);
  r.userData.terminals = {
    a: Gu(-7.5, 4.2, 0),
    b: Gu(7.5, 4.2, 0),
  };
  r.userData.part = {
    ...i.userData.part,
  };
  r.userData.resistor = i;
  r.userData.scorch = i.userData.scorch;
  addAnchor(r, 0, 14, 0);
  return r;
}
export function vd(e, t) {
  let n = new Group();
  let r = new Mesh(new CylinderGeometry(Ju, Ju, 3, 28), Uu);
  r.position.y = 1.5;
  n.add(r);
  Xu(n, 0, 3, 0);
  n.userData.terminals = {
    a: qu.joint.a.clone(),
  };
  n.userData.part = {
    name: e,
    desc: t,
  };
  addAnchor(n, 0, 6, 0);
  return n;
}
export function createMountedLed(e) {
  let t = new Group();
  t.add(boxMesh(18, 3.2, 10, Wu));
  Xu(t, -6.5, 3.2, 0);
  Xu(t, 6.5, 3.2, 0);
  for (let e of [-1, 1]) {
    t.add(boxMesh(4.96, 0.5, 1.4, Hu, (e * 9.04) / 2, 3.2, 0));
  }
  let n = gd(e);
  n.position.y = -0.4;
  t.add(n);
  t.userData.light = n.userData.light;
  t.userData.terminals = {
    a: Gu(-6.5, 4.4, 0),
    b: Gu(6.5, 4.4, 0),
  };
  t.userData.part = {
    ...n.userData.part,
    name: `Red LED`,
  };
  addAnchor(t, 0, 32, 0);
  return t;
}
export function createCell(e, t = 1.5) {
  let n = createBenchBattery(t);
  let r = n.userData.tick;
  n.add(boxMesh(21, 0.5, 3.4, createMaterial(`#1f2a1a`, 0.6), 0, 12.2, 0));
  let i = createMaterial(`#3fbf6a`, 0.45);
  let a = boxMesh(20, 0.45, 2.6, i, 0, 12.5, 0);
  n.add(a);
  let o = (e) => {
    let t = Math.max(0.001, Math.min(1, e));
    a.scale.x = t;
    a.position.x = -10 + (t * 20) / 2;
    a.visible = e > 0.002;
    i.color.set(e > 0.5 ? `#3fbf6a` : e > 0.2 ? `#f0b53a` : `#e0503d`);
  };
  o(1);
  n.userData.tick = (t, n) => {
    r?.(t, n);
    o(t.charge?.[e] ?? 1);
  };
  n.userData.part = {
    name: `AA cell · ${t} V`,
    desc: `One cell: 1.5 V and about 2000 mAh. The strip on top shows how much is left. Click it to switch the circuit on or off.`,
  };
  return n;
}
export function createAcAdapter({ volts: e = 6 } = {}) {
  let t = new Group();
  t.add(boxMesh(32, 3, 24, Uu, 0, 0, -1));
  for (let e of [-13.5, 13.5]) {
    Xu(t, e, 3, 7);
  }
  let n = createMaterial(`#25272f`, 0.55);
  t.add(boxMesh(20, 14, 15, n, 0, 3, -4));
  let r = createMaterial(`#c9cdd3`, 0.3, 0.75);
  for (let e of [-4.2, 4.2]) {
    t.add(boxMesh(1.4, 0.5, 5, r, e, 10, -14));
  }
  let i = createCanvasTexture(320, 240, (t, n, r) => {
    t.fillStyle = `#25272f`;
    t.fillRect(0, 0, n, r);
    t.strokeStyle = `rgba(244, 239, 227, 0.4)`;
    t.lineWidth = 4;
    t.strokeRect(10, 10, n - 20, r - 20);
    t.fillStyle = `#f4efe3`;
    t.textAlign = `center`;
    t.textBaseline = `middle`;
    t.font = `700 84px "Barlow Semi Condensed", sans-serif`;
    t.fillText(`${e} V ~`, n / 2, r * 0.42);
    t.font = `600 30px "Barlow Semi Condensed", sans-serif`;
    t.fillStyle = `rgba(244, 239, 227, 0.75)`;
    t.fillText(translate(`AC ADAPTER · 50 Hz`), n / 2, r * 0.75);
  });
  let a = new Mesh(
    new PlaneGeometry(18, 13.5),
    createMaterial(`#ffffff`, 0.5, 0, {
      map: i,
    }),
  );
  a.rotation.x = -Math.PI / 2;
  a.position.set(0, 17.02, -4);
  t.add(a);
  let o = createMaterial(`#3fbf6a`, 0.3, 0, {
    emissive: `#3fbf6a`,
    emissiveIntensity: 0.05,
  });
  let s = new Mesh(new SphereGeometry(0.9, 16, 10), o);
  s.position.set(7.5, 14, 3.6);
  t.add(s);
  t.userData.lamp = o;
  for (let [e, n] of [
    [-13.5, `#2a2d38`],
    [13.5, `#2a2d38`],
  ]) {
    let r = Gu(Math.sign(e) * 5, 6, 3.5);
    t.add(createLead([r, r.clone().add(Gu(0, 0, 1.6)), Gu(e * 0.75, 4.8, 6), Gu(e, 4.6, 7)], n, 0.6));
  }
  t.userData.terminals = qu.adapter;
  t.userData.part = {
    name: `AC adapter · ${e} V~`,
    desc: `Plugs into the wall and gives ${e} V of alternating current at its peaks: + then −, 50 times a second. Click it to switch it on or off.`,
    big: true,
  };
  addAnchor(t, 10, 15, 2);
  return t;
}
export var Sd = [qu.adapter.b, Gu(5, 6, 3.5), Gu(0, 10, -4), Gu(-5, 6, 3.5), qu.adapter.a];
var Cd = 1.5;
export function createMountedPotentiometer({ ohms: e = `10 kΩ` } = {}) {
  let t = new Group();
  t.add(boxMesh(28, 3, 22, Uu, 0, 0, -4));
  Xu(t, -11.6, 3, 5);
  Xu(t, 11.6, 3, 5);
  let n = createPotentiometer({
    ohms: e,
  });
  n.scale.setScalar(Cd);
  n.position.set(0, 3.6, -2);
  t.add(n);
  let r = PIN_PITCH * Cd;
  t.add(boxMesh(1.2, 0.5, 7, Hu, -r, 3, 1.5), boxMesh(11.6 - r + 0.6, 0.5, 1.2, Hu, -(11.6 + r) / 2, 3, 5));
  t.add(boxMesh(1.2, 0.5, 7, Hu, 0, 3, 1.5), boxMesh(12.2, 0.5, 1.2, Hu, 5.8, 3, 5));
  t.userData.knob = n.userData.knob;
  t.userData.terminals = {
    a: Gu(-11.6, 4.2, 5),
    b: Gu(11.6, 4.2, 5),
  };
  t.userData.part = n.userData.part;
  addAnchor(t, 0, 33, -2);
  return t;
}
export function createVoltageGraph() {
  let e = new Group();
  for (let t of [-1, 1]) {
    e.add(boxMesh(1.6, 9, 1.6, createMaterial(`#2a2d38`, 0.5), t * 21, 0, 0));
  }
  e.add(boxMesh(52, 28, 1.6, createMaterial(`#2a2d38`, 0.5), 0, 7, 0));
  let t = document.createElement(`canvas`);
  t.width = 640;
  t.height = 332;
  let n = new CanvasTexture(t);
  n.colorSpace = SRGBColorSpace;
  n.anisotropy = 8;
  let r = new Mesh(
    new PlaneGeometry(50, 26),
    createMaterial(`#ffffff`, 0.4, 0, {
      map: n,
    }),
  );
  r.position.set(0, 21, 0.82);
  e.add(r);
  let i = (e) => {
    let n = t.getContext(`2d`);
    let r = t.width;
    let i = t.height;
    n.fillStyle = `#16302c`;
    n.fillRect(0, 0, r, i);
    let a = (t) => i / 2 - (t / (e?.max ?? 3)) * (i / 2 - 34);
    n.strokeStyle = `rgba(160, 230, 200, 0.14)`;
    n.lineWidth = 2;
    for (let e = 0; e <= 10; e++) {
      let t = 54 + ((r - 54 - 16) * e) / 10;
      n.beginPath();
      n.moveTo(t, 18);
      n.lineTo(t, i - 18);
      n.stroke();
    }
    for (let e of [-3, -1.5, 1.5, 3]) {
      n.beginPath();
      n.moveTo(54, a(e));
      n.lineTo(r - 16, a(e));
      n.stroke();
    }
    n.strokeStyle = `rgba(190, 245, 220, 0.55)`;
    n.beginPath();
    n.moveTo(54, a(0));
    n.lineTo(r - 16, a(0));
    n.stroke();
    n.fillStyle = `rgba(200, 245, 225, 0.8)`;
    n.font = `600 26px "Barlow Semi Condensed", sans-serif`;
    n.textAlign = `right`;
    n.textBaseline = `middle`;
    n.fillText(`+3 V`, 46, a(3));
    n.fillText(`0`, 46, a(0));
    n.fillText(`−3 V`, 46, a(-3));
    n.textAlign = `left`;
    n.fillText(translate(e ? `time → (last ${e.seconds} s)` : `time →`), 58, i - 30);
    if (!e?.points?.length) {
      return;
    }
    let o = e.now - e.seconds;
    n.strokeStyle = `#7dffb6`;
    n.lineWidth = 5;
    n.lineJoin = `round`;
    n.beginPath();
    e.points.forEach(([t, i], s) => {
      let c = 54 + ((t - o) / e.seconds) * (r - 54 - 16);
      if (s) {
        n.lineTo(c, a(i));
      } else {
        n.moveTo(c, a(i));
      }
    });
    n.stroke();
  };
  i(null);
  n.needsUpdate = true;
  let a = 0;
  e.userData.tick = (e) => {
    let t = performance.now();
    if (!(t - a < 60)) {
      a = t;
      i(e.chart);
      n.needsUpdate = true;
    }
  };
  e.userData.part = {
    name: `Graph`,
    desc: `The supply’s voltage over the last moments: flat for DC, a wave for AC.`,
  };
  addAnchor(e, 19, 35, 0);
  return e;
}
