import {
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  PlaneGeometry,
  SRGBColorSpace,
  Shape,
  TubeGeometry,
  Vector3,
} from "three";
import { translate } from "../../i18n.js";
import { addAnchor, boxMesh, createMaterial } from "../primitives.js";
import { createLead, drawMeterDisplay } from "./meter.js";

export var lu = Math.PI / 180;
export var uu = (t, n, r) => new Vector3(t, n, r);
var du = {
  width: 50,
  height: 11,
  length: 92,
};
var fu = {
  off: 0,
  vdc: -45,
  vac: -90,
  a: -135,
  ohms: 45,
  cont: 90,
  ma: 135,
};
var pu = {
  off: `OFF`,
  vdc: `V⎓`,
  vac: `V~`,
  a: `10A`,
  ohms: `Ω`,
  cont: `•)))`,
  ma: `mA`,
};
var mu = {
  a: -14,
  v: 0,
  com: 14,
};
var hu = {
  a: `10A`,
  v: `VΩmA`,
  com: `COM`,
};
var gu = du.length / 2 - 14;
var _u = 4;
var vu = (du.length - 10) / 2;
var yu = 0.6;
var bu = lu * 50;
function xu(e, t, n) {
  let r = new Shape();
  r.moveTo(-e / 2 + n, -t / 2);
  r.lineTo(e / 2 - n, -t / 2);
  r.quadraticCurveTo(e / 2, -t / 2, e / 2, -t / 2 + n);
  r.lineTo(e / 2, t / 2 - n);
  r.quadraticCurveTo(e / 2, t / 2, e / 2 - n, t / 2);
  r.lineTo(-e / 2 + n, t / 2);
  r.quadraticCurveTo(-e / 2, t / 2, -e / 2, t / 2 - n);
  r.lineTo(-e / 2, -t / 2 + n);
  r.quadraticCurveTo(-e / 2, -t / 2, -e / 2 + n, -t / 2);
  return r;
}
function Su(e, t, n, r = 0) {
  let i = new ExtrudeGeometry(e, {
    depth: t,
    bevelEnabled: r > 0,
    bevelSize: r,
    bevelThickness: r,
    bevelSegments: 3,
    curveSegments: 10,
  });
  i.rotateX(-Math.PI / 2);
  return new Mesh(i, n);
}
function Cu(e, t, n) {
  let r = e.attributes.uv;
  for (let e = 0; e < r.count; e++) {
    r.setXY(e, r.getX(e) / t + 0.5, r.getY(e) / n + 0.5);
  }
  r.needsUpdate = true;
}
function wu(e, t, n, r) {
  let i = t / 42;
  e.fillStyle = `#2c3242`;
  e.fillRect(0, 0, t, n);
  e.textAlign = `center`;
  e.textBaseline = `middle`;
  e.fillStyle = `rgba(244, 239, 227, 0.92)`;
  e.font = `700 ${i * 2.1}px "Barlow Semi Condensed", sans-serif`;
  e.fillText(translate(`DIGITAL MULTIMETER`), t / 2, i * 22.5);
  let a = t / 2;
  let o = (_u + vu) * i;
  e.strokeStyle = `rgba(244, 239, 227, 0.5)`;
  e.lineWidth = i * 0.3;
  e.beginPath();
  e.arc(a, o, i * 12.6, 0, Math.PI * 2);
  e.stroke();
  for (let [t, n] of Object.entries(fu)) {
    let s = (n - 90) * lu;
    let c = t === r;
    let l = a + Math.cos(s) * 16.4 * i;
    let u = o + Math.sin(s) * 16.4 * i;
    if (c) {
      e.fillStyle = `#f2c23a`;
      e.beginPath();
      e.arc(l, u, i * 3.2, 0, Math.PI * 2);
      e.fill();
    }
    e.fillStyle = c ? `#1c2232` : t === `off` ? `rgba(244, 239, 227, 0.7)` : `rgba(242, 194, 58, 0.85)`;
    e.font = `700 ${(t === `off` || t === `cont` || t === `a` ? 2.1 : 2.8) * i}px "Barlow Semi Condensed", sans-serif`;
    e.fillText(pu[t], l, u);
    e.fillStyle = `rgba(244, 239, 227, 0.6)`;
    e.fillRect(a + Math.cos(s) * 12.6 * i - i * 0.4, o + Math.sin(s) * 12.6 * i - i * 0.4, i * 0.8, i * 0.8);
  }
  e.font = `700 ${i * 1.9}px "Barlow Semi Condensed", sans-serif`;
  for (let [n, r] of Object.entries(mu)) {
    e.fillStyle = n === `com` ? `rgba(244, 239, 227, 0.85)` : `#f08a7a`;
    e.fillText(hu[n], t / 2 + r * i, (gu + vu + 6) * i);
  }
}
export function multimeterSockets() {
  let e = yu;
  let t = du.length * e;
  let n = new Matrix4()
    .makeTranslation(0, 0, t / 2)
    .multiply(new Matrix4().makeRotationX(bu))
    .multiply(new Matrix4().makeTranslation(0, 0, -t / 2));
  let r = {};
  for (let [t, i] of Object.entries(mu)) {
    r[t] = uu(i * e, (du.height + 2.4) * e, gu * e).applyMatrix4(n);
  }
  return {
    sockets: r,
    normal: uu(0, 1, 0).applyAxisAngle(uu(1, 0, 0), bu),
  };
}
export function createMultimeter() {
  let e = new Group();
  let t = yu;
  let { width: n, height: r, length: i } = du;
  let a = new Group();
  a.position.z = (i * t) / 2;
  a.rotation.x = bu;
  e.add(a);
  let o = new Group();
  o.scale.setScalar(t);
  o.position.z = (-i * t) / 2;
  a.add(o);
  let s = Su(xu(n - 3, i - 3, 7), r - 3, createMaterial(`#f2c23a`, 0.55), 1.5);
  s.position.y = 1.5;
  o.add(s);
  let c = document.createElement(`canvas`);
  c.width = 420;
  c.height = 820;
  let u = new CanvasTexture(c);
  u.colorSpace = SRGBColorSpace;
  u.anisotropy = 8;
  let d = Su(xu(n - 8, i - 10, 4), 0.8, [
    createMaterial(`#ffffff`, 0.55, 0, {
      map: u,
    }),
    createMaterial(`#2c3242`, 0.55),
  ]);
  Cu(d.geometry, n - 8, i - 10);
  d.position.y = r;
  o.add(d);
  let f = document.createElement(`canvas`);
  f.width = 400;
  f.height = 150;
  let p = new CanvasTexture(f);
  p.colorSpace = SRGBColorSpace;
  p.anisotropy = 8;
  o.add(boxMesh(38, 0.6, 18, createMaterial(`#1b1f2b`, 0.5), 0, r + 0.8, -i / 2 + 17));
  let m = new Mesh(
    new PlaneGeometry(34, 14),
    createMaterial(`#ffffff`, 0.35, 0, {
      map: p,
    }),
  );
  m.rotation.x = lu * -90;
  m.position.set(0, r + 1.45, -i / 2 + 17);
  o.add(m);
  let h = new Group();
  h.position.set(0, r + 0.8, _u);
  let ee = new Mesh(new CylinderGeometry(9.6, 10, 3.2, 40), createMaterial(`#1f2430`, 0.5));
  ee.position.y = 1.6;
  h.add(ee);
  h.add(boxMesh(4.2, 2.4, 16.5, createMaterial(`#262c3a`, 0.45), 0, 3.2, 0));
  h.add(boxMesh(1.2, 0.5, 6, createMaterial(`#f4efe3`, 0.4), 0, 5.6, -5));
  o.add(h);
  let te = {};
  for (let [e, t] of Object.entries(mu)) {
    let n = createMaterial(e === `com` ? `#2a2d38` : `#d64a3a`, 0.45, 0, {
      emissive: `#ffd24a`,
      emissiveIntensity: 0,
    });
    let i = new Mesh(new CylinderGeometry(3.1, 3.1, 1.6, 28), n);
    i.position.set(t, r + 1.6, gu);
    o.add(i);
    let a = new Mesh(new CircleGeometry(1.6, 20), createMaterial(`#0d0f17`, 0.9));
    a.rotation.x = lu * -90;
    a.position.set(t, r + 2.42, gu);
    o.add(a);
    te[e] = n;
  }
  let ne = i * t * Math.sin(bu);
  e.add(
    boxMesh(
      n * t * 0.5,
      ne * 0.75,
      1.2,
      createMaterial(`#2a2d38`, 0.55),
      0,
      0,
      (i * t) / 2 - i * t * Math.cos(bu) * 0.8,
    ),
  );
  e.userData.dmm = {
    faceCanvas: c,
    faceTex: u,
    lcdCanvas: f,
    lcdTex: p,
    knob: h,
    rings: te,
    shown: null,
  };
  e.userData.part = {
    name: `Multimeter`,
    desc: `Measures volts, amps and ohms. The dial picks what; the sockets take the leads: black always in COM, red in VΩmA (or 10A for big currents).`,
    big: true,
  };
  addAnchor(e, 0, ne + 3, -i * t * Math.cos(bu) + (i * t) / 2 + 4);
  e.userData.tick = (t) => {
    if (t.dmm) {
      setMultimeterReading(e, t.dmm);
    }
  };
  setMultimeterReading(e, {
    dial: `off`,
    sockets: [],
    on: false,
  });
  return e;
}
export function setMultimeterReading(e, t) {
  let n = e.userData.dmm;
  if (!n) {
    return;
  }
  let r = JSON.stringify(t);
  if (n.shown !== r) {
    n.shown = r;
    n.knob.rotation.y = -(fu[t.dial] ?? 0) * lu;
    for (let [e, r] of Object.entries(n.rings)) {
      r.emissiveIntensity = t.sockets?.includes(e) ? 0.9 : 0;
    }
    wu(n.faceCanvas.getContext(`2d`), n.faceCanvas.width, n.faceCanvas.height, t.dial);
    n.faceTex.needsUpdate = true;
    drawMeterDisplay(n.lcdCanvas.getContext(`2d`), n.lcdCanvas.width, n.lcdCanvas.height, {
      on: t.dial !== `off`,
      digits: t.digits ?? ``,
      unit: t.unit ?? ``,
      mode: t.mode ?? `off`,
      beep: !!t.beep,
    });
    n.lcdTex.needsUpdate = true;
  }
}
var Ou = 0.8;
export var ku = Ou * 39;
export function createMultimeterProbe(e) {
  let t = new Group();
  let n = new Group();
  n.scale.setScalar(Ou);
  t.add(n);
  let r = createMaterial(`#d9d6cf`, 0.28, 0.75);
  let i = new Mesh(new ConeGeometry(0.5, 1.6, 12), r);
  i.rotation.x = Math.PI;
  i.position.y = 0.8;
  n.add(i);
  let a = new Mesh(new CylinderGeometry(0.5, 0.5, 7, 12), r);
  a.position.y = 5.1;
  n.add(a);
  let o = createMaterial(e, 0.45);
  let s = new Mesh(new CylinderGeometry(3.2, 2.6, 1.6, 24), o);
  s.position.y = 9.2;
  n.add(s);
  let c = new Mesh(new CylinderGeometry(2.4, 2.05, 24, 24), o);
  c.position.y = 22;
  n.add(c);
  let l = new Mesh(new CylinderGeometry(1.2, 2.4, 5, 20), o);
  l.position.y = 36.5;
  n.add(l);
  t.userData.part = {
    name: e === `#d64a3a` ? `Red probe` : `Black probe`,
    desc:
      e === `#d64a3a`
        ? `The red lead: into VΩmA (or 10A), touched to the + side.`
        : `The black lead: always into COM, touched to the − side.`,
  };
  addAnchor(t, 0, Ou * 24, 0);
  return t;
}
export var ju = (e, t) => createLead(e, t, 0.8);
export function Mu(e, t, n = `#3d6fc4`) {
  let r = e.map((e) => uu(e.x, t + 0.8, e.z));
  let i = new CatmullRomCurve3(r);
  let a = new Group();
  a.add(new Mesh(new TubeGeometry(i, 50, 0.8, 8, false), createMaterial(n, 0.45)));
  for (let e of [0, 1]) {
    let t = i.getPoint(e);
    let n = i.getTangent(e).multiplyScalar(e ? 1 : -1);
    let r = new Mesh(new CylinderGeometry(0.42, 0.42, 4, 10), createMaterial(`#c8743a`, 0.3, 0.75));
    r.quaternion.setFromUnitVectors(uu(0, 1, 0), n);
    r.position.copy(t).addScaledVector(n, 2);
    a.add(r);
  }
  a.userData.ends = [
    i.getPoint(0).addScaledVector(i.getTangent(0), -3.2),
    i.getPoint(1).addScaledVector(i.getTangent(1), 3.2),
  ];
  a.userData.part = {
    name: `Loose wire`,
    desc: `Is it broken inside? A continuity test tells you: the meter beeps if it conducts.`,
  };
  let o = i.getPoint(0.5);
  addAnchor(a, o.x, o.y + 2, o.z);
  return a;
}
