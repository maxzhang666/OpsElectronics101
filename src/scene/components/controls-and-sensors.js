import {
  CapsuleGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CurvePath,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  LineCurve3,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Quaternion,
  SRGBColorSpace,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import {
  PIN_PITCH,
  addAnchor,
  boxMesh,
  createCanvasTexture,
  createGlowSprite,
  createMaterial,
} from "../primitives.js";
import { _l } from "./jumpers.js";

export function createPushButton(e = `#e3604b`) {
  let t = new Group();
  let n = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let e of [-2.54, 2.54]) {
    for (let r of [-3.81, 3.81]) {
      t.add(boxMesh(0.7, 3.2, 0.5, n, e, -0.6, r));
    }
  }
  t.add(boxMesh(12, 3.6, 12, createMaterial(`#2a2d3a`, 0.5), 0, 2.4, 0));
  t.add(boxMesh(12.4, 0.5, 12.4, createMaterial(`#d9d6cf`, 0.32, 0.6), 0, 6, 0));
  for (let e of [-4.6, 4.6]) {
    for (let n of [-4.6, 4.6]) {
      let r = new Mesh(new CylinderGeometry(0.7, 0.7, 0.3, 14), createMaterial(`#1d1f29`, 0.6));
      r.position.set(e, 6.6, n);
      t.add(r);
    }
  }
  let r = new Group();
  let i = new Mesh(
    new LatheGeometry(
      [
        [0, 0],
        [4.6, 0],
        [4.6, 2.6],
        [4.2, 3.3],
        [3.2, 3.6],
        [0, 3.7],
      ].map(([e, t]) => new Vector2(e, t)),
      40,
    ),
    createMaterial(e, 0.4),
  );
  r.add(i);
  r.position.y = 6.4;
  t.add(r);
  t.userData.cap = r;
  t.userData.capY = r.position.y;
  t.userData.part = {
    name: `Push button`,
    desc: `Press and hold it: the two sides connect while it is down.`,
  };
  addAnchor(t, 0, 10.4, 0);
  return t;
}
export function createPotentiometer({ ohms: e = `10 kΩ` } = {}) {
  let t = new Group();
  let n = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let e of [-2.54, 0, PIN_PITCH]) {
    t.add(boxMesh(0.7, 3.4, 0.5, n, e, -0.6, 0));
  }
  t.add(boxMesh(10.5, 6.5, 10, createMaterial(`#3b62b3`, 0.5), 0, 2.4, -1.5));
  let r = new Mesh(new CylinderGeometry(4.6, 4.6, 1.2, 32), createMaterial(`#d9d6cf`, 0.32, 0.6));
  r.position.set(0, 9.5, -1.5);
  t.add(r);
  let i = new Group();
  i.position.set(0, 10.1, -1.5);
  let a = new Mesh(
    new CylinderGeometry(6.1, 6.4, 7, 24),
    createMaterial(`#2c3242`, 0.45, 0, {
      flatShading: true,
    }),
  );
  a.position.y = 3.5;
  i.add(a);
  let o = new Mesh(new CylinderGeometry(5.4, 6.2, 0.9, 32), createMaterial(`#353b4d`, 0.4));
  o.position.y = 7.4;
  i.add(o);
  let s = boxMesh(1.1, 0.4, 4.4, createMaterial(`#f4efe3`, 0.4), 0, 7.85, 2.6);
  i.add(s);
  t.add(i);
  t.userData.knob = i;
  t.userData.pins = [`1`, `2`, `3`];
  t.userData.part = {
    name: `${e} potentiometer`,
    desc: `Drag around the knob to turn it: the resistance between its middle leg and one end changes from ${e} to 0.`,
  };
  addAnchor(t, 0, 18.6, -1.5);
  return t;
}
export function createPiezoBuzzer() {
  let t = new Group();
  let n = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let e of [-3.81, 3.81]) {
    t.add(boxMesh(0.6, 2.4, 0.6, n, e, -0.4, 0));
  }
  let r = new Mesh(new CylinderGeometry(6, 6, 9.5, 48), createMaterial(`#25272f`, 0.45));
  r.position.y = 6.55;
  t.add(r);
  let i = new Mesh(new TorusGeometry(5.8, 0.25, 8, 48), createMaterial(`#2f323c`, 0.4));
  i.rotation.x = Math.PI / 2;
  i.position.y = 11.3;
  t.add(i);
  let a = new Mesh(new CircleGeometry(1.2, 24), createMaterial(`#0d0f17`, 0.9));
  a.rotation.x = -Math.PI / 2;
  a.position.y = 11.32;
  t.add(a);
  let o = boxMesh(0.35, 0.05, 1.6, createMaterial(`#e9e4d8`, 0.5), -3.3, 11.3, 0);
  t.add(o, boxMesh(1.6, 0.05, 0.35, createMaterial(`#e9e4d8`, 0.5), -3.3, 11.3, 0));
  t.add(boxMesh(12.6, 1.8, 12.6, createMaterial(`#1f2128`, 0.55), 0, 0, 0));
  t.userData.top = new Vector3(0, 11.5, 0);
  t.userData.part = {
    name: `Piezo buzzer`,
    desc: `A disc that flexes when the pin toggles — that is the sound you hear.`,
  };
  addAnchor(t, 0, 11.6, 0);
  return t;
}
export function setLedColour(e, t) {
  let n = e.userData.light;
  if (n) {
    n.lens.color.set(t);
    n.lens.emissive.set(t);
    n.glow.material.color.set(t);
  }
}
export function createRgbLed({ height: t = 9 } = {}) {
  let n = new Group();
  let r = createMaterial(`#f4f0e8`, 0.5, 0, {
    emissive: `#000000`,
    emissiveIntensity: 0.05,
  });
  let o = [
    [0, 0],
    [2.95, 0],
    [2.95, 1.1],
    [2.5, 1.1],
    [2.5, 5.6],
  ].map(([e, t]) => new Vector2(e, t));
  for (let e = 1; e <= 12; e++) {
    let t = (e / 12) * (Math.PI / 2);
    o.push(new Vector2(Math.cos(t) * 2.5, 5.6 + Math.sin(t) * 2.5));
  }
  let s = new Mesh(new LatheGeometry(o, 48), r);
  s.position.y = t;
  n.add(s);
  let c = createMaterial(`#d2cfc8`, 0.35, 0.6);
  [-1.5, -0.5, 0.5, 1.5].forEach((r) => {
    let a = r * PIN_PITCH;
    let o = new Vector3(r * 0.9, t, 0);
    let s = new Vector3(a, t - 3, 0);
    let l = new Vector3(a, 0, 0);
    let u = new CurvePath();
    u.add(new LineCurve3(o, s));
    u.add(new LineCurve3(s, l));
    n.add(new Mesh(new TubeGeometry(u, 8, 0.28, 6, false), c));
  });
  let l = createGlowSprite(`#ffffff`, 28);
  l.position.y = t + 4.5;
  n.add(l);
  n.userData.light = {
    lens: r,
    glow: l,
    gain: 0.7,
    base: r.color.clone(),
    hue: new Color(`#ffffff`),
  };
  n.userData.part = {
    name: `RGB LED`,
    desc: `Three LEDs — red, green and blue — under one lens, sharing the long ground leg.`,
  };
  addAnchor(n, 0, t + 8.2, 0);
  return n;
}
export function setRgbLed(e, t, n, r) {
  let i = e.userData.light;
  if (!i) {
    return;
  }
  let a = Math.max(t, n, r, 1);
  let o = new Color().setRGB(t / a, n / a, r / a, SRGBColorSpace);
  i.lens.emissive.copy(o);
  i.glow.material.color.copy(o);
  i.hue.copy(o);
}
export function createLdr() {
  let e = new Group();
  let t = createMaterial(`#d4d0c8`, 0.3, 0.65);
  for (let n of [-1.27, 1.27]) {
    e.add(boxMesh(0.5, 5, 0.5, t, n, 0, 0));
  }
  let n = createCanvasTexture(256, 256, (e, t, n) => {
    e.fillStyle = `#d9a35e`;
    e.fillRect(0, 0, t, n);
    e.fillStyle = `#e8e4dc`;
    e.fillRect(0, 0, t, 40);
    e.fillRect(0, n - 40, t, 40);
    e.strokeStyle = `#8a3f22`;
    e.lineWidth = 15;
    e.lineJoin = `round`;
    e.beginPath();
    for (let r = 0; r <= 7; r++) {
      let i = 28 + (r * (t - 56)) / 7;
      e.lineTo(i, r % 2 ? n - 52 : 52);
    }
    e.stroke();
  });
  let r = new Mesh(new CylinderGeometry(2.6, 2.6, 1.8, 32), [
    createMaterial(`#c98d4f`, 0.5),
    createMaterial(`#ffffff`, 0.45, 0, {
      map: n,
    }),
    createMaterial(`#b97f45`, 0.5),
  ]);
  r.position.y = 5.9;
  e.add(r);
  let i = new Mesh(
    new CylinderGeometry(2.7, 2.7, 0.3, 32),
    createMaterial(`#f6e7c8`, 0.15, 0, {
      transparent: true,
      opacity: 0.35,
    }),
  );
  i.position.y = 6.95;
  e.add(i);
  e.userData.part = {
    name: `Light sensor (LDR)`,
    desc: `Its resistance drops as more light falls on it: about 1 MΩ in the dark, 1 kΩ in bright light.`,
  };
  addAnchor(e, 0, 7.4, 0);
  return e;
}
var Al;
function jl(t, n, r, i) {
  let a = new Vector3().subVectors(n, t);
  let o = new Mesh(new CylinderGeometry(r, r, a.length(), 14), i);
  o.position.copy(t).addScaledVector(a, 0.5);
  o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), a.normalize());
  return o;
}
export function createMotor() {
  let n = new Group();
  let r = createMaterial(`#c9ccd1`, 0.3, 0.75);
  let i = createMaterial(`#2c3242`, 0.55);
  let a = createMaterial(`#3a3f4c`, 0.5);
  n.add(boxMesh(22, 2.4, 16, a, 0, 0, -1));
  for (let e of [-8, 4]) {
    n.add(boxMesh(16, 6.6, 3, a, 0, 2.4, e));
  }
  let o = new Mesh(new CylinderGeometry(10, 10, 20, 40), r);
  o.rotation.x = Math.PI / 2;
  o.position.set(0, 19, -2);
  n.add(o);
  let c = new Mesh(new CylinderGeometry(9.4, 9.4, 4, 40), createMaterial(`#ece7dc`, 0.5));
  c.rotation.x = Math.PI / 2;
  c.position.set(0, 19, -14);
  n.add(c);
  let l = createMaterial(`#c9a24a`, 0.32, 0.8);
  let u = {
    plus: new Vector3(-4.5, 20, -16.6),
    minus: new Vector3(4.5, 20, -16.6),
  };
  for (let e of Object.values(u)) {
    n.add(boxMesh(1.6, 4, 1.2, l, e.x, e.y - 2, e.z));
  }
  let d = new Mesh(new CircleGeometry(1.1, 16), createMaterial(`#d0412f`, 0.5));
  d.position.set(-4.5, 24.2, -16.05);
  d.rotation.y = Math.PI;
  n.add(d);
  let f = new Mesh(new CylinderGeometry(4, 4, 2, 24), i);
  f.rotation.x = Math.PI / 2;
  f.position.set(0, 19, 9);
  n.add(f);
  let p = new Mesh(new CylinderGeometry(0.9, 0.9, 6, 12), r);
  p.rotation.x = Math.PI / 2;
  p.position.set(0, 19, 12);
  n.add(p);
  let h = new Group();
  h.position.set(0, 19, 15);
  let ee = createMaterial(`#f0a53a`, 0.45);
  let te = new Mesh(new CylinderGeometry(3.2, 3.2, 4, 24), ee);
  te.rotation.x = Math.PI / 2;
  h.add(te);
  let ne = new Shape();
  ne.moveTo(2, -2.2);
  ne.quadraticCurveTo(9, -5, 15, -2.4);
  ne.quadraticCurveTo(16.4, 0, 15, 2.4);
  ne.quadraticCurveTo(9, 3.7, 2, 2.2);
  ne.closePath();
  let re = new ExtrudeGeometry(ne, {
    depth: 0.8,
    bevelEnabled: false,
  });
  for (let e = 0; e < 3; e++) {
    let t = new Group();
    t.rotation.z = (e * 2 * Math.PI) / 3;
    let n = new Mesh(re, ee);
    n.rotation.x = 0.42;
    n.position.z = -0.4;
    t.add(n);
    h.add(t);
  }
  n.add(h);
  let ie = new Mesh(
    new CircleGeometry(16, 48),
    new MeshBasicMaterial({
      color: `#f0a53a`,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  ie.position.set(0, 19, 16.2);
  ie.layers.set(1);
  n.add(ie);
  let ae = 0;
  let oe = 0;
  n.userData.tick = (e, t) => {
    let n = e.motor?.rpm ?? 0;
    oe += (n - oe) * Math.min(1, t / 450);
    ae -= ((oe / 60 / 20) * 2 * Math.PI * t) / 1000;
    h.rotation.z = ae;
    ie.material.opacity = Math.min(1, oe / 5000) * 0.32;
  };
  n.userData.rest = () => {
    oe = 0;
    ie.material.opacity = 0;
  };
  n.userData.tabs = u;
  let se = new Object3D();
  se.position.set(0, 35.4, 15);
  n.add(se);
  n.userData.reach = se;
  n.userData.part = {
    name: `DC motor with a fan`,
    desc: `A 3 V hobby motor: the more current through it, the faster its fan spins.`,
  };
  addAnchor(n, 0, 38, 4);
  return n;
}
export function createDeskLamp() {
  let n = new Group();
  let r = createMaterial(`#e3604b`, 0.42);
  let i = createMaterial(`#cfcac0`, 0.3, 0.6);
  let a = new Mesh(new CylinderGeometry(7, 7.8, 2.4, 40), createMaterial(`#2f3d5c`, 0.5));
  a.position.y = 1.2;
  n.add(a);
  n.add(boxMesh(2.6, 1, 1.6, createMaterial(`#d9d6cf`, 0.4), 3.6, 2.4, 3.2));
  let o = new Vector3(0, 19, 5.5);
  let s = new Vector3(0, 30, -1.5);
  n.add(jl(new Vector3(0, 2.4, 2), o, 0.85, i));
  n.add(jl(o, s, 0.85, i));
  for (let e of [o, s]) {
    let t = new Mesh(new SphereGeometry(1.5, 16, 12), r);
    t.position.copy(e);
    n.add(t);
  }
  let c = new Group();
  c.position.copy(s);
  let l = new Mesh(
    new CylinderGeometry(2.4, 6.4, 7.5, 40, 1, true),
    createMaterial(`#e3604b`, 0.42, 0, {
      side: 2,
    }),
  );
  l.position.y = -3.75;
  c.add(l);
  let u = new Mesh(new CylinderGeometry(2.4, 2.4, 1.2, 24), r);
  u.position.y = 0.4;
  c.add(u);
  let d = createMaterial(`#fff6dc`, 0.3, 0, {
    emissive: `#ffe7a3`,
    emissiveIntensity: 0.1,
  });
  let f = new Mesh(new SphereGeometry(2.3, 20, 14), d);
  f.position.y = -4.8;
  c.add(f);
  let p = new CylinderGeometry(2.2, 9, 1, 40, 1, true);
  p.translate(0, -0.5, 0);
  let m = new Mesh(
    p,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: 2,
      uniforms: {
        color: {
          value: new Color(`#ffc53d`),
        },
        opacity: {
          value: 0.5,
        },
      },
      vertexShader: `
        varying float vAlong;
        varying float vFacing;
        void main() {
          vAlong = uv.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          vFacing = abs(dot(n, normalize(-mv.xyz)));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        uniform float opacity;
        varying float vAlong;
        varying float vFacing;
        void main() {
          float a = opacity * mix(0.25, 1.0, vAlong) * pow(vFacing, 1.4);
          gl_FragColor = vec4(color, a);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  m.position.y = -4.8;
  m.layers.set(1);
  m.renderOrder = 2;
  c.add(m);
  n.add(c);
  Al ??= createCanvasTexture(128, 128, (e) => {
    let t = e.createRadialGradient(64, 64, 4, 64, 64, 63);
    t.addColorStop(0, `rgba(255, 200, 70, 1)`);
    t.addColorStop(0.45, `rgba(255, 196, 70, 0.6)`);
    t.addColorStop(1, `rgba(255, 190, 60, 0)`);
    e.fillStyle = t;
    e.fillRect(0, 0, 128, 128);
  });
  Al.userData.shared = true;
  let h = new Mesh(
    new CircleGeometry(1, 40),
    new MeshBasicMaterial({
      map: Al,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    }),
  );
  h.rotation.x = -Math.PI / 2;
  h.layers.set(1);
  h.renderOrder = 1;
  n.add(h);
  n.userData.lamp = {
    head: c,
    bulb: d,
    beam: m,
    pool: h,
    neck: s,
  };
  n.userData.part = {
    name: `Desk lamp`,
    desc: `Shines on the light sensor. Click it to make it brighter or dimmer.`,
  };
  addAnchor(n, 0, 33, 0);
  return n;
}
export function setDeskLamp(t, n, { at: r, rot: i = [0, 0, 0], on: a = true, level: o = 1, floorY: s = 0 }) {
  let c = t.userData.lamp;
  if (!c) {
    return;
  }
  let l = new Quaternion().setFromEuler(new Euler(...i)).invert();
  let u = (e) => e.clone().sub(r).applyQuaternion(l);
  let d = u(n).sub(c.neck);
  let f = d.length();
  c.head.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), d.normalize());
  c.beam.scale.set(1, Math.max(1, f - 4.8), 1);
  c.beam.visible = a;
  c.beam.material.uniforms.opacity.value = 0.22 + o * 0.45;
  c.bulb.emissiveIntensity = a ? 1.5 : 0.05;
  c.pool.visible = a;
  c.pool.position.copy(u(n.clone().setY(s + 0.06)));
  let p = 8 + f * 0.16;
  c.pool.scale.set(p, p, 1);
  c.pool.material.opacity = 0.35 + o * 0.65;
}
export var Fl = 5.2;
export function createContacts(e = PIN_PITCH * 4) {
  let t = new Group();
  for (let n of [-e / 2, e / 2]) {
    t.add(boxMesh(0.55, Fl, 0.55, _l, n, -0.5, 0));
    let e = new Mesh(new TorusGeometry(0.75, 0.24, 8, 18), _l);
    e.position.set(n, 5, 0);
    t.add(e);
  }
  t.userData.part = {
    name: `Contacts`,
    desc: `Two bare wires standing in the board. Whatever you lay across them becomes part of the circuit.`,
  };
  addAnchor(t, 0, Fl, 0);
  return t;
}
var Ll = {
  copper: {
    name: `Copper wire`,
    desc: `Copper lets current through more easily than almost anything: it is what wires are made of.`,
  },
  clip: {
    name: `Paper clip`,
    desc: `Steel: a metal, so it conducts — not quite as well as copper, but plenty for an LED.`,
  },
  graphite: {
    name: `Pencil lead`,
    desc: `Graphite (the “lead” in a pencil) conducts, but resists a good deal more than metal.`,
  },
  wood: {
    name: `Lolly stick`,
    desc: `Dry wood is an insulator: no current to speak of gets through.`,
  },
  rubber: {
    name: `Rubber eraser`,
    desc: `Rubber is an excellent insulator — the reason tools have rubber handles.`,
  },
};
export function createMaterialSample(t = `copper`, n = PIN_PITCH * 4) {
  let r = new Group();
  let a = n + 4;
  if (t === `copper`) {
    let e = new Mesh(new CylinderGeometry(0.5, 0.5, a, 14), createMaterial(`#c8743a`, 0.3, 0.75));
    e.rotation.z = Math.PI / 2;
    e.position.y = 5.7;
    r.add(e);
  } else if (t === `clip`) {
    let t = a / 2;
    let n = [
      [-t + 2.4, -0.7],
      [t - 1.6, -0.7],
      [t - 1.6, 1.6],
      [-t, 1.6],
      [-t, -1.6],
      [t, -1.6],
      [t, 1],
    ].map(([t, n]) => new Vector3(t, 0, n));
    let o = new CurvePath();
    for (let e = 1; e < n.length; e++) {
      o.add(new LineCurve3(n[e - 1], n[e]));
    }
    let s = new CatmullRomCurve3(o.getSpacedPoints(60), false, `centripetal`, 0.2);
    let c = new Mesh(new TubeGeometry(s, 160, 0.36, 8, false), createMaterial(`#b9bec7`, 0.28, 0.85));
    c.position.y = 5.550000000000001;
    r.add(c);
  } else if (t === `graphite`) {
    let e = new Mesh(new CylinderGeometry(0.42, 0.42, a, 12), createMaterial(`#40444c`, 0.35, 0.35));
    e.rotation.z = Math.PI / 2;
    e.position.y = 5.6000000000000005;
    r.add(e);
  } else if (t === `wood`) {
    let e = new Mesh(new CapsuleGeometry(1.2, a - 2.4, 4, 16), createMaterial(`#dcb57a`, 0.75));
    e.rotation.z = Math.PI / 2;
    e.scale.set(1, 1, 0.32);
    e.position.y = 5.65;
    r.add(e);
  } else {
    let e = boxMesh(a - 2, 2.2, 3.4, createMaterial(`#ee8a9c`, 0.8), 0, 5.000000000000001, 0);
    r.add(e);
  }
  let o = Ll[t] ?? Ll.copper;
  r.userData.part = {
    name: o.name,
    desc: o.desc,
  };
  addAnchor(r, 0, 7.200000000000001, 0);
  return r;
}
