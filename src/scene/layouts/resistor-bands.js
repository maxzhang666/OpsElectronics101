import {
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  CurvePath,
  CylinderGeometry,
  Group,
  LineCurve3,
  Mesh,
  MeshBasicMaterial,
  SRGBColorSpace,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import {
  capitalise,
  decodeResistorBands,
  formatResistance,
  resistorBandColours,
  resistorBandFields,
  resistorBandNames,
  resistorMultipliers,
  resistorTolerances,
} from "../../electronics.js";
import { translate, uppercaseLocale } from "../../i18n.js";
import { createBandedResistor } from "../components/discrete.js";
import { addAnchor, createMaterial } from "../primitives.js";

var dp = Math.PI / 180;
var fp = -4;
var pp = dp * 36;
var mp = new Vector3(0, 1, 0);
var hp = (t, n, r) => new Vector3(t, n, r);
var gp = (e, t = 0) =>
  hp(e, 0, t)
    .applyAxisAngle(mp, pp)
    .add(hp(0, fp, 0));
var _p = 6;
var vp = 22;
var yp = 25;
var bp = 66;
var xp = 58;
var Sp = 79;
var Cp = 30;
var wp = `#1d2438`;
var Tp = `#1aa3a1`;
var Ep = {
  4: {
    at: [-2, -1, 0, 1.9],
    width: 0.5,
    labels: [-39, -13, 13, 39],
  },
  5: {
    at: [-2.15, -1.35, -0.55, 0.3, 1.9],
    width: 0.42,
    labels: [-46, -23, 0, 23, 46],
  },
};
var Dp = {
  band1: `1st digit`,
  band2: `2nd digit`,
  band3: `3rd digit`,
  mult: `Multiplier`,
  tol: `Tolerance`,
};
function Op(e, t, n) {
  if (e === `mult`) {
    if (resistorMultipliers[t] === undefined) {
      return null;
    } else {
      return `× ${kp(resistorMultipliers[t])}`;
    }
  }
  if (e === `tol`) {
    if (resistorTolerances[t] === undefined) {
      return null;
    } else {
      return `± ${resistorTolerances[t] * 100}%`;
    }
  }
  let r = resistorBandNames.indexOf(t);
  if (r < 0 || (e === `band1` && r === 0)) {
    return null;
  } else {
    return String(r);
  }
}
var kp = (e) => (e >= 1000000 ? `${e / 1000000}M` : e >= 1000 ? `${e / 1000}k` : String(e));
var Ap = [...resistorBandNames, `gold`, `silver`];
function jp(e, t, n, r) {
  let i = document.createElement(`canvas`);
  i.width = e;
  i.height = t;
  let a = new CanvasTexture(i);
  a.colorSpace = SRGBColorSpace;
  a.anisotropy = 8;
  let o = new Group();
  o.scale.set(n, (n * t) / e, 1);
  let s = new Sprite(
    new SpriteMaterial({
      map: a,
      transparent: true,
      depthWrite: false,
    }),
  );
  s.layers.set(1);
  o.add(s);
  let c = new Sprite(
    new SpriteMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  c.visible = false;
  o.add(c);
  o.userData.redraw = (...n) => {
    let o = i.getContext(`2d`);
    o.clearRect(0, 0, e, t);
    r(o, e, t, ...n);
    a.needsUpdate = true;
  };
  return o;
}
function Mp(e, t, n, r, i, a) {
  e.beginPath();
  e.moveTo(t + a, n);
  e.arcTo(t + r, n, t + r, n + i, a);
  e.arcTo(t + r, n + i, t, n + i, a);
  e.arcTo(t, n + i, t, n, a);
  e.arcTo(t, n, t + r, n, a);
  e.closePath();
}
function Np(e, t, n, r, i) {
  e.beginPath();
  e.arc(t, n, r, 0, Math.PI * 2);
  e.fillStyle = resistorBandColours[i];
  e.fill();
  e.lineWidth = 5;
  e.strokeStyle = wp;
  e.stroke();
}
function Pp(e, t, n, r, i = 30) {
  let a = r ? 14 : 9;
  Mp(e, a / 2 + 1, a / 2 + 1, t - a - 2, n - a - 2, i);
  e.fillStyle = r ? `#e2f4f1` : `#fbf7ee`;
  e.fill();
  e.lineWidth = a;
  e.strokeStyle = r ? Tp : wp;
  e.stroke();
}
function Fp(e, t, n, { role: r, color: i, value: a, picked: o }) {
  Pp(e, t, n, o);
  e.textAlign = `center`;
  e.textBaseline = `middle`;
  e.fillStyle = `#5d6066`;
  e.font = `700 54px "Barlow Semi Condensed", sans-serif`;
  e.fillText(uppercaseLocale(translate(Dp[r])), t / 2, 72);
  e.fillStyle = wp;
  e.font = `700 116px "Barlow Semi Condensed", sans-serif`;
  e.fillText(a ?? `?`, t / 2, 168);
  e.font = `600 54px "Barlow Semi Condensed", sans-serif`;
  let s = translate(capitalise(i));
  let c = e.measureText(s).width;
  Np(e, t / 2 - c / 2 - 22, 262, 24, i);
  e.fillStyle = `#5d6066`;
  e.textAlign = `left`;
  e.fillText(s, t / 2 - c / 2 + 16, 264);
}
function Ip(e, t, n, { sum: r, value: i, range: a, goal: o, met: s }) {
  Pp(e, t, n, s);
  e.textAlign = `center`;
  e.textBaseline = `middle`;
  e.fillStyle = `#5d6066`;
  e.font = `600 56px "Barlow Semi Condensed", sans-serif`;
  e.fillText(r, t / 2, 70);
  e.fillStyle = wp;
  e.font = `700 112px "Barlow Semi Condensed", sans-serif`;
  e.fillText(i, t / 2, 162);
  e.fillStyle = s ? Tp : `#5d6066`;
  e.font = `600 52px "Barlow Semi Condensed", sans-serif`;
  e.fillText(translate(o ? (s ? `✓ That’s ${o}!` : `Make ${o}`) : a), t / 2, 250);
}
function Lp(e) {
  let t = new Group();
  let n = createBandedResistor([], bp / _p, {
    lift: vp / _p,
    name: e,
  });
  n.scale.setScalar(_p);
  n.position.y = _p * 0.5;
  t.add(n);
  t.userData.part = {
    name: e,
    desc: `Its value is painted on in bands: click one to pick it up, then a paint pot to paint it.`,
  };
  addAnchor(t, bp / 2, 26, 0);
  return t;
}
function Rp(e, n) {
  let r = new Group();
  let i = (Math.abs(e) > 1.6 ? 1.33 : 1.12) * _p;
  let a = createMaterial(resistorBandColours.brown, 0.5);
  let o = new Mesh(new CylinderGeometry(i, i, n * _p, 48, 1, true), a);
  o.rotation.z = Math.PI / 2;
  o.position.y = yp;
  r.add(o);
  let s = new Group();
  let c = new MeshBasicMaterial({
    color: Tp,
  });
  for (let e of [-1, 1]) {
    let t = new Mesh(new TorusGeometry(i + 0.25, 0.55, 10, 48), c);
    t.rotation.y = Math.PI / 2;
    t.position.set(e * ((n * _p) / 2 + 0.55), yp, 0);
    s.add(t);
  }
  r.add(s);
  r.userData.paint = (e, t) => {
    a.color.set(resistorBandColours[e]);
    s.visible = t;
  };
  r.userData.top = i;
  addAnchor(r, 0, yp + i + 2, 0);
  return r;
}
function zp(e, n, r) {
  let a = new Group();
  let o = jp(512, 330, 19, Fp);
  o.position.set(r, xp, 0);
  a.add(o);
  let s = [hp(e, yp + n + 0.4, 0), hp(e, yp + n + 5, 0), hp(r, 49.6, 0), hp(r, 52.1, 0)];
  let c = new CurvePath();
  for (let e = 1; e < s.length; e++) {
    c.add(new LineCurve3(s[e - 1], s[e]));
  }
  let l = new MeshBasicMaterial({
    color: wp,
  });
  a.add(new Mesh(new TubeGeometry(c, 24, 0.32, 6, false), l));
  let u = new Mesh(new SphereGeometry(0.9, 12, 8), l);
  u.position.copy(s[0]);
  a.add(u);
  let d = null;
  a.userData.show = (e) => {
    let t = JSON.stringify(e);
    if (t !== d) {
      d = t;
      o.userData.redraw(e);
    }
  };
  return a;
}
function Bp() {
  let e = new Group();
  let t = jp(900, 320, 44, Ip);
  t.position.set(0, Sp, 0);
  e.add(t);
  let n = null;
  e.userData.show = (e) => {
    let r = JSON.stringify(e);
    if (r !== n) {
      n = r;
      t.userData.redraw(e);
    }
  };
  e.userData.part = {
    name: `The value`,
    desc: `What the bands make: the digits, times the multiplier.`,
  };
  addAnchor(e, 24, Sp, 0);
  return e;
}
function Vp(e) {
  let t = new Group();
  let n = createMaterial(`#c9ccd1`, 0.35, 0.6, {
    side: 2,
  });
  let r = e === `gold` || e === `silver`;
  let i = createMaterial(resistorBandColours[e], 0.35, r ? 0.7 : 0);
  let a = new Mesh(new CylinderGeometry(3.4, 3.4, 5, 28, 1, true), n);
  a.position.y = 2.5;
  t.add(a);
  let o = new Mesh(new CircleGeometry(3.4, 28), n);
  o.rotation.x = -Math.PI / 2;
  o.position.y = 0.02;
  t.add(o);
  let s = new Mesh(new TorusGeometry(3.4, 0.32, 8, 28), n);
  s.rotation.x = Math.PI / 2;
  s.position.y = 5;
  t.add(s);
  let c = new Mesh(new CircleGeometry(3.3, 28), i);
  c.rotation.x = -Math.PI / 2;
  c.position.y = 4.2;
  t.add(c);
  let l = new Mesh(new CapsuleGeometry(0.55, 1.6, 4, 8), i);
  l.position.set(0.6, 4, 3.5);
  t.add(l);
  let u = jp(240, 130, 8, (e, t, n, { text: r, current: i }) => {
    Pp(e, t, n, i, 24);
    e.fillStyle = wp;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.font = `700 ${r.length > 4 ? 52 : 66}px "Barlow Semi Condensed", sans-serif`;
    e.fillText(r, t / 2, n / 2 + 3);
  });
  u.position.y = 11.8;
  t.add(u);
  let d = null;
  t.userData.show = (e, t) => {
    let n = `${e}|${t}`;
    if (n !== d) {
      d = n;
      u.userData.redraw({
        text: e,
        current: t,
      });
    }
  };
  t.userData.part = {
    name: `${capitalise(e)} paint`,
    desc: `Click it to paint the band you picked up.`,
  };
  addAnchor(t, -3.6, 3, 0);
  return t;
}
export function Hp(e) {
  let t = e.bands === 5 ? 5 : 4;
  let n = Ep[t];
  let r = resistorBandFields(t);
  let i = r.includes(e.brush) ? e.brush : r[0];
  let a = decodeResistorBands(e);
  let o = {
    r1: {
      key: `big-resistor|${t}`,
      build: () => Lp(`Resistor`),
      at: gp(0),
      rot: [0, pp, 0],
      ring: false,
    },
  };
  r.forEach((e, r) => {
    let a = n.at[r] * _p;
    let s = {
      type: `set`,
      param: `brush`,
      value: e,
    };
    o[e] = {
      key: `band|${t}|${e}`,
      build: () => {
        let t = Rp(n.at[r], n.width);
        t.userData.part = {
          name: `${Dp[e]} band`,
          desc: `Click it to pick it up, then click a paint pot.`,
        };
        return t;
      },
      at: gp(a),
      rot: [0, pp, 0],
      interact: s,
      ring: false,
      apply: (t, n) => t.userData.paint(n[e], i === e),
    };
    let c = (Math.abs(n.at[r]) > 1.6 ? 1.33 : 1.12) * _p;
    o[`label-${e}`] = {
      key: `label|${t}|${e}`,
      build: () => {
        let t = zp(a, c, n.labels[r]);
        t.userData.part = {
          name: Dp[e],
          desc: `Click it to pick up its band.`,
        };
        addAnchor(t, n.labels[r], 64, 0);
        return t;
      },
      at: gp(0),
      rot: [0, pp, 0],
      interact: s,
      ring: false,
      apply: (t, n) =>
        t.userData.show({
          role: e,
          color: n[e],
          value: Op(e, n[e], n),
          picked: i === e,
        }),
    };
  });
  o.sign = {
    key: `sign`,
    build: Bp,
    at: gp(0),
    rot: [0, pp, 0],
    ring: false,
    apply: (e, t) => {
      let n = r
        .filter((e) => e.startsWith(`band`))
        .map((e) => resistorBandNames.indexOf(t[e]))
        .join(``);
      let i = resistorTolerances[t.tol];
      let o = t.goal ? formatResistance(t.goal) : null;
      e.userData.show({
        sum: `${n} × ${kp(resistorMultipliers[t.mult])} Ω`,
        value: `${formatResistance(a)}  ±${i * 100}%`,
        range: `anything from ${formatResistance(a * (1 - i))} to ${formatResistance(a * (1 + i))}`,
        goal: o,
        met: !!o && Math.abs(a - t.goal) < t.goal * 0.000001,
      });
    },
  };
  let s = Ap.filter((t) => Op(i, t, e) !== null);
  s.forEach((e, t) => {
    let n = (t - (s.length - 1) / 2) * 9.5;
    o[`paint-${e}`] = {
      key: `paint|${e}`,
      build: () => Vp(e),
      at: gp(n, Cp),
      rot: [0, pp, 0],
      interact: {
        type: `set`,
        param: i,
        value: e,
      },
      ring: false,
      apply: (t, n) => t.userData.show(Op(i, e, n), n[i] === e),
    };
  });
  return {
    bench: false,
    place: o,
    wires: [],
    flows: [],
  };
}
export var Up = [...[-50, 50].flatMap((e) => [hp(e, fp, 0), hp(e, 81, 0), hp(e, fp, 35), hp(e, 10, 35)])].map(
  (e) => e.clone().setY(0).applyAxisAngle(mp, pp).setY(e.y),
);
