import {
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";
import { addAnchor, boxMesh, createCanvasTexture, createMaterial } from "../primitives.js";
import { Hl, Vl } from "./power-supply.js";

var Xl = {
  0: `abcdef`,
  1: `bc`,
  2: `abdeg`,
  3: `abcdg`,
  4: `bcfg`,
  5: `acdfg`,
  6: `acdefg`,
  7: `abc`,
  8: `abcdefg`,
  9: `abcdfg`,
  "-": `g`,
  O: `abcdef`,
  L: `def`,
  E: `adefg`,
  " ": ``,
};
function Zl(e, t, n, r, i, a, o) {
  let [s, c, l, u] = {
    a: [t + a / 2, n, r - a, `h`],
    d: [t + a / 2, n + i, r - a, `h`],
    g: [t + a / 2, n + i / 2, r - a, `h`],
    f: [t, n + a / 2, i / 2 - a, `v`],
    b: [t + r, n + a / 2, i / 2 - a, `v`],
    e: [t, n + i / 2 + a / 2, i / 2 - a, `v`],
    c: [t + r, n + i / 2 + a / 2, i / 2 - a, `v`],
  }[o];
  let d = a / 2;
  e.beginPath();
  if (u === `h`) {
    e.moveTo(s, c);
    e.lineTo(s + d, c - d);
    e.lineTo(s + l - d, c - d);
    e.lineTo(s + l, c);
    e.lineTo(s + l - d, c + d);
    e.lineTo(s + d, c + d);
  } else {
    e.moveTo(s, c);
    e.lineTo(s + d, c + d);
    e.lineTo(s + d, c + l - d);
    e.lineTo(s, c + l);
    e.lineTo(s - d, c + l - d);
    e.lineTo(s - d, c + d);
  }
  e.closePath();
  e.fill();
}
export function drawMeterDisplay(
  e,
  t,
  n,
  { on: r, digits: i = ``, unit: a = ``, mode: o = `off`, beep: s = false },
) {
  e.fillStyle = `#c3cbb0`;
  e.fillRect(0, 0, t, n);
  let c = e.createLinearGradient(0, 0, 0, n);
  c.addColorStop(0, `rgba(255,255,255,0.18)`);
  c.addColorStop(1, `rgba(0,0,0,0.06)`);
  e.fillStyle = c;
  e.fillRect(0, 0, t, n);
  let l = [];
  for (let e of String(i)) {
    if (e === `.` && l.length) {
      l[l.length - 1].dot = true;
    } else {
      l.push({
        ch: e.toUpperCase(),
        dot: false,
      });
    }
  }
  while (l.length < 4) {
    l.unshift({
      ch: ` `,
      dot: false,
    });
  }
  for (let t = 0; t < 4; t++) {
    let n = 30 + t * 72;
    e.fillStyle = `rgba(40, 48, 36, 0.07)`;
    for (let t of `abcdefg`) {
      Zl(e, n, 34, 46, 92, 10, t);
    }
    e.fillRect(n + 46 + 9, 121, 9, 9);
    if (r) {
      e.fillStyle = `#20251d`;
      for (let r of Xl[l[t].ch] ?? ``) {
        Zl(e, n, 34, 46, 92, 10, r);
      }
      if (l[t].dot) {
        e.fillRect(n + 46 + 9, 121, 9, 9);
      }
    }
  }
  if (
    r &&
    ((e.fillStyle = `#20251d`),
    (e.font = `700 40px "Barlow Semi Condensed", sans-serif`),
    (e.textAlign = `left`),
    (e.textBaseline = `alphabetic`),
    e.fillText(a, 312, 126),
    (e.font = `700 20px "Barlow Semi Condensed", sans-serif`),
    e.fillText(
      {
        volts: `DC`,
        vac: `AC`,
        cont: `CONT`,
      }[o] ?? `AUTO`,
      30,
      24,
    ),
    s)
  ) {
    let n = t - 92;
    e.fillRect(n, 14, 8, 12);
    e.beginPath();
    e.moveTo(n + 8, 14);
    e.lineTo(n + 18, 6);
    e.lineTo(n + 18, 34);
    e.lineTo(n + 8, 26);
    e.closePath();
    e.fill();
    e.strokeStyle = `#20251d`;
    e.lineWidth = 3;
    for (let t of [8, 14, 20]) {
      e.beginPath();
      e.arc(n + 20, 20, t, -0.7, 0.7);
      e.stroke();
    }
  }
}
var $l = 0.76;
var eu = 6.1;
export var tu = {
  com: new Vector3(-6, eu, 6.4).multiplyScalar($l),
  v: new Vector3(6, eu, 6.4).multiplyScalar($l),
};
export function createBenchMeter() {
  let e = new Group();
  let t = new Group();
  t.scale.setScalar($l);
  e.add(t);
  let n = createMaterial(`#f2c23a`, 0.55);
  let r = createMaterial(`#2c3242`, 0.55);
  t.add(boxMesh(30, 2.4, 14, r));
  let i = new Group();
  i.position.set(0, 2.4, -2.5);
  i.rotation.x = -0.18;
  i.add(boxMesh(34, 21, 6, n, 0, 0, 0));
  i.add(boxMesh(30.5, 17, 0.6, r, 0, 2, 3.1));
  let a = document.createElement(`canvas`);
  a.width = 400;
  a.height = 150;
  let o = new CanvasTexture(a);
  o.colorSpace = SRGBColorSpace;
  o.anisotropy = 8;
  let s = new Mesh(
    new PlaneGeometry(28, 10.5),
    createMaterial(`#ffffff`, 0.35, 0, {
      map: o,
    }),
  );
  s.position.set(0, 12.6, 3.42);
  i.add(s);
  let c = createCanvasTexture(256, 40, (e, t, n) => {
    e.fillStyle = `#2c3242`;
    e.fillRect(0, 0, t, n);
    e.fillStyle = `rgba(244, 239, 227, 0.85)`;
    e.font = `700 26px "Barlow Semi Condensed", sans-serif`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.fillText(`V · Ω · mA`, t / 2, n / 2 + 1);
  });
  let u = new Mesh(
    new PlaneGeometry(14, 2.2),
    createMaterial(`#ffffff`, 0.5, 0, {
      map: c,
    }),
  );
  u.position.set(0, 5, 3.42);
  i.add(u);
  t.add(i);
  let d = createMaterial(`#16171c`, 0.6);
  for (let [e, n] of [
    [-6, `#2a2d38`],
    [6, `#d64a3a`],
  ]) {
    let r = new Mesh(new CylinderGeometry(1.6, 1.6, 1.4, 20), d);
    r.position.set(e, 2.4, 6.4);
    t.add(r);
    let i = new Mesh(new CylinderGeometry(0.95, 1.2, 2.9999999999999996, 16), createMaterial(n, 0.45));
    i.position.set(e, 9.2 / 2, 6.4);
    t.add(i);
  }
  e.userData.meter = {
    canvas: a,
    texture: o,
    shown: null,
  };
  e.userData.jacks = tu;
  e.userData.part = {
    name: `Meter`,
    desc: `Shows what its two leads measure: volts, ohms or milliamps. Red is +, black is −.`,
    big: true,
  };
  addAnchor(e, 0, $l * 24, $l * -4);
  setMeterReading(e, {
    mode: `off`,
    on: false,
  });
  return e;
}
export function setMeterReading(e, t) {
  let n = e.userData.meter;
  if (!n) {
    return;
  }
  let r = JSON.stringify(t);
  if (n.shown !== r) {
    n.shown = r;
    drawMeterDisplay(n.canvas.getContext(`2d`), n.canvas.width, n.canvas.height, t);
    n.texture.needsUpdate = true;
  }
}
export var iu = 7.5;
export function createProbe(t) {
  let n = new Group();
  let r = createMaterial(`#d9d6cf`, 0.28, 0.75);
  let i = new Mesh(new CylinderGeometry(0.35, 0.35, 2.4, 10), r);
  i.position.y = 1.2;
  n.add(i);
  let a = new Mesh(new CylinderGeometry(1.1, 1.35, 5.3, 16), createMaterial(t, 0.45));
  a.position.y = 4.85;
  n.add(a);
  n.userData.tail = new Vector3(0, iu, 0);
  n.userData.part = {
    name: t === `#d64a3a` ? `Red lead (+)` : `Black lead (−)`,
    desc: `One of the meter’s leads: it measures at the hole it is in.`,
  };
  addAnchor(n, 0, iu, 0);
  return n;
}
var ou = (e) => new CatmullRomCurve3(e, false, `centripetal`);
export function createLead(e, t, n = 0.5) {
  return Vl(ou(e), t, n);
}
export function updateLead(e, t) {
  Hl(e, ou(t));
}
