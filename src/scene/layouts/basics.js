import {
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Euler,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  TubeGeometry,
  Vector3,
} from "three";
import { ledColours } from "../../electronics.js";
import { go } from "../../lessons/models.js";
import {
  Ku,
  Yu,
  ad,
  cd,
  createBenchBattery,
  createCell,
  createGenerator,
  createKnifeSwitch,
  createLightBulb,
  createMountedResistor,
  createVoltageGraph,
  dd,
  fd,
  gd,
  hd,
  id,
  md,
  od,
  qu,
  rd,
  sd,
  setKnifeSwitch,
  ud,
} from "../components/bench-parts.js";
import { updateLead } from "../components/meter.js";
import {
  Mu,
  createMultimeter,
  createMultimeterProbe,
  ju,
  ku,
  multimeterSockets,
} from "../components/multimeter.js";
import { Pd } from "../current-flow.js";

var Jd = Math.PI / 180;
export var B = (t, n, r) => new Vector3(t, n, r);
export var V = (e, t) => B(e, -4, t);
var Yd = new Vector3(0, 1, 0);
export var H = -4 + Ku;
export var U = {
  red: `#d64a3a`,
  green: `#3e9a55`,
  black: `#2a2d38`,
  blue: `#3d6fc4`,
  yellow: `#f0b53a`,
};
var Xd = (e, t, n = 0) => e.clone().applyAxisAngle(Yd, n).add(t);
export var W = (e, t, n, r) => Xd(qu[e][t], n, r);
export function G(e, t, n, { reachA: r = 2.5, reachB: i = 2.5 } = {}) {
  let a = (e) => B(e.x, H, e.z);
  let o = (e) => e.y < H + 0.6;
  let s = (e, t, n, r) => {
    if (o(e)) {
      return [];
    }
    let i = t.clone().sub(e).setY(0);
    let s = i.length() || 1;
    i.divideScalar(s);
    let c = n + 0.9;
    let l = Math.min(1, (r ? s / 2 : s - 0.3) / (c + 2.2));
    return [
      e
        .clone()
        .addScaledVector(i, c * 0.38 * l)
        .setY(e.y + 0.35),
      e
        .clone()
        .addScaledVector(i, c * l)
        .setY(e.y - 0.15),
      a(e.clone().addScaledVector(i, (c + 2.2) * l)),
    ];
  };
  let c = t.map(([e, t, n = 0]) => B(e, H + n, t));
  let l = c[0] ?? n;
  let u = c[c.length - 1] ?? e;
  let d = !c.length && !o(e) && !o(n);
  let f = [e.clone(), ...s(e, l, r, d), ...c, ...s(n, u, i, d).reverse()];
  let p = [];
  for (let e of f) {
    if (!p.length || p[p.length - 1].distanceTo(e) > 0.4) {
      p.push(e);
    }
  }
  while (p.length > 1 && p[p.length - 1].distanceTo(n) < 0.4) {
    p.pop();
  }
  p.push(n.clone());
  return p;
}
export function Zd(e, t, n) {
  return {
    id: e,
    key: `${e}|${t}|${n
      .map((e) =>
        e
          .toArray()
          .map((e) => e.toFixed(1))
          .join(`,`),
      )
      .join(`;`)}`,
    wire: true,
    build: () => Yu(n, t),
  };
}
export var Qd = (e) =>
  new CatmullRomCurve3(e, false, `centripetal`)
    .getPoints(Math.max(24, e.length * 12))
    .map((e) => e.add(B(0, 0.5, 0)));
var $d = (e) => e.map((e) => e.clone().add(B(0, 0.75, 0)));
export var ef = (e, t, n = 0) => e.map((e) => Xd(e, t, n));
var tf = [qu.bulb.a, B(-2.4, 6, 0), B(-2.2, 17.2, 0), B(2.2, 17.2, 0), B(2.4, 6, 0), qu.bulb.b];
var nf = [qu.switch.a, B(-6.5, 6.1, 0), B(7, 5.9, 0), qu.switch.b];
export var rf = [qu.battery.minus, B(0, 6, 0), qu.battery.plus];
var af = V(0, 16);
var of = V(-22, -12);
var sf = V(22, -12);
function cf({ right: e, rightKind: t, rightPath: n, current: r, extra: i = {} }) {
  let a = W(`battery`, `plus`, af);
  let o = W(`battery`, `minus`, af);
  let s = G(
    a,
    [
      [-35, 16],
      [-35, -12],
    ],
    W(`bulb`, `a`, of),
  );
  let c = G(W(`bulb`, `b`, of), [], W(t, `a`, sf));
  let l = W(t, `b`, sf);
  let u = G(
    l,
    [
      [44, l.z],
      [44, 16],
    ],
    o,
  );
  return {
    bench: false,
    place: {
      battery: {
        key: `big-battery|3`,
        build: () => createBenchBattery(3),
        at: af,
      },
      bulb: {
        build: createLightBulb,
        at: of,
      },
      ...e,
      ...i,
    },
    wires: [Zd(`w-red`, U.red, s), Zd(`w-mid`, U.green, c), Zd(`w-back`, U.green, u)],
    flows: [
      {
        current: r,
        points: [...Qd(s), ...ef(tf, of), ...Qd(c), ...ef(n, sf), ...Qd(u), ...ef(rf, af)],
      },
    ],
  };
}
var lf = go;
var uf = V(0, 2);
var df = Jd * 36;
var ff = (e, t) => B(e, 0, t).applyAxisAngle(Yd, df).add(uf);
var pf = 9;
var mf = (e) => (16 + e * 7) * Jd;
function hf(e) {
  let t = new Group();
  let n = sd(`#5fb44a`, `V`);
  t.add(n);
  let r = new MeshStandardMaterial({
    color: `#8d8f94`,
    roughness: 0.4,
    metalness: 0.6,
  });
  let i = new Mesh(new CylinderGeometry(0.45, 0.45, 1, 10), r);
  t.add(i);
  let a = new Mesh(
    new CylinderGeometry(0.6, 0.6, 4.4, 10),
    new MeshStandardMaterial({
      color: `#2a2d38`,
      roughness: 0.5,
    }),
  );
  t.add(a);
  let o = new Mesh(
    new CylinderGeometry(4, 4, 1, 24),
    new MeshStandardMaterial({
      color: `#e3604b`,
      roughness: 0.5,
    }),
  );
  t.add(o);
  Object.assign(t.userData, {
    figure: n,
    rod: i,
    grip: a,
    disc: o,
  });
  t.userData.part = {
    name: `Volt (V)`,
    desc: `The push: the voltage drives the current round. More volts, a harder push.`,
  };
  let s = new Object3D();
  s.position.set(4, 17, 0);
  t.add(s);
  t.userData.anchor = s;
  gf(t, e.cells ?? 2);
  return t;
}
function gf(t, n) {
  let { figure: r, rod: i, grip: a, disc: o } = t.userData;
  let s = mf(n);
  r.rotation.set(0, 0, 0);
  r.rotateY(Jd * 90);
  r.rotateX(s);
  for (let e of r.userData.arms) {
    e.rotation.set(-(Jd * 90 + s), 0, 0);
  }
  let [c, l] = r.userData.legs;
  c.rotation.set(s + Jd * 12, 0, 0);
  l.rotation.set(s * 0.35, 0, 0);
  t.updateMatrixWorld(true);
  let u = new Vector3();
  for (let n of r.userData.arms) {
    let r = new Vector3(0, -4.6, 0);
    n.localToWorld(r);
    u.add(t.worldToLocal(r));
  }
  u.multiplyScalar(0.5);
  let d = new Vector3(u.x + 0.4, cd, 0);
  let f = d.clone().add(new Vector3(pf, 0, 0));
  i.scale.set(1, pf, 1);
  i.rotation.set(0, 0, -Math.PI / 2);
  i.position.copy(d).add(f).multiplyScalar(0.5);
  a.rotation.set(Math.PI / 2, 0, 0);
  a.position.copy(d);
  o.rotation.set(0, 0, Math.PI / 2);
  o.position.copy(f);
  r.position.y = cd - u.y;
}
function _f(e) {
  let t = new Group();
  let n = sd(`#d8463a`, `R`);
  t.add(n);
  t.userData.figure = n;
  let r = new Mesh(
    new BufferGeometry(),
    new MeshStandardMaterial({
      color: `#9a6a3a`,
      roughness: 0.85,
    }),
  );
  t.add(r);
  t.userData.rope = r;
  t.userData.part = {
    name: `Ohm (R)`,
    desc: `The resistance: he squeezes the pipe, holding the current back. More ohms, a tighter squeeze.`,
  };
  let i = new Object3D();
  i.position.set(0, 18, 0);
  t.add(i);
  t.userData.anchor = i;
  vf(t, e.ohms ?? 220);
  return t;
}
function vf(t, n) {
  let r = t.userData.figure;
  let i = Math.log10(n / 100);
  r.rotation.set(Jd * -6 - i * 14 * Jd, 0, 0);
  for (let e of r.userData.arms) {
    e.rotation.set(Jd * -62 + i * 10 * Jd, 0, 0);
  }
  t.updateMatrixWorld(true);
  let a = new Vector3(0, -4.6, 0);
  r.userData.arms[0].localToWorld(a);
  t.worldToLocal(a);
  let o = B(0, cd + lf(n) + 0.4, 11);
  let s = new CatmullRomCurve3([
    a,
    a
      .clone()
      .lerp(o, 0.5)
      .add(B(0, 0.8, 0)),
    o,
  ]);
  let c = t.userData.rope;
  c.geometry.dispose();
  c.geometry = new TubeGeometry(s, 24, 0.45, 8);
}
function yf() {
  let e = new Group();
  let t = new Group();
  let n = sd(`#3d6fc4`, `A`);
  n.scale.setScalar(0.62);
  n.rotation.set(0, 0, Jd * -90);
  n.position.set(-5.084, 0, 0);
  for (let [e, t] of n.userData.arms.entries()) {
    t.rotation.set(0, 0, (e ? -1 : 1) * 170 * Jd);
  }
  t.add(n);
  t.position.y = cd;
  e.add(t);
  let r = -17;
  e.userData.tick = (e, n) => {
    let i = Pd(Math.abs(e.amps ?? 0)) * 0.55;
    r += (i * n) / 1000;
    if (r > 21) {
      r = -17;
    }
    let a = ud(r, e.neck ?? 3);
    let o = Math.max(0.36, Math.min(1, (a - 0.35) / 1.9));
    t.position.x = r;
    t.scale.set(1 / Math.sqrt(o), o, o);
  };
  e.userData.part = {
    name: `Amp (A)`,
    desc: `The current: how much gets through. A harder push or a looser squeeze, and more gets through.`,
  };
  let i = new Object3D();
  i.position.set(0, cd + 6, 0);
  e.add(i);
  e.userData.anchor = i;
  return e;
}
function bf(e) {
  let t = W(`battery`, `plus`, af);
  let n = W(`battery`, `minus`, af);
  let r = {
    battery: {
      key: `big-battery|3`,
      build: () => createBenchBattery(3),
      at: af,
    },
  };
  let i = [];
  let a = [];
  let o = (e, t, n) => {
    i.push(Zd(e, t, n));
    return Qd(n);
  };
  let s = (e, t, n = 0) => {
    r[e] = {
      build: createLightBulb,
      at: t,
      rot: [0, n, 0],
    };
    return {
      a: W(`bulb`, `a`, t, n),
      b: W(`bulb`, `b`, t, n),
      path: ef(tf, t, n),
    };
  };
  let c = ef(rf, af);
  if (e === `open` || e === `closed`) {
    let i = s(`bulb1`, of);
    r.switch = {
      key: `switch`,
      build: createKnifeSwitch,
      at: sf,
      apply: (t) => setKnifeSwitch(t, e === `closed`),
    };
    let l = o(
      `w-1`,
      U.red,
      G(
        t,
        [
          [-35, 16],
          [-35, -12],
        ],
        i.a,
      ),
    );
    let u = o(`w-2`, U.green, G(i.b, [], W(`switch`, `a`, sf)));
    let d = o(
      `w-3`,
      U.green,
      G(
        W(`switch`, `b`, sf),
        [
          [40, -12],
          [40, 16],
        ],
        n,
      ),
    );
    a.push({
      current: `main`,
      points: [...l, ...i.path, ...u, ...ef(nf, sf), ...d, ...c],
    });
  } else if (e === `short`) {
    let e = s(`bulb1`, V(0, -12));
    let r = o(
      `w-1`,
      U.red,
      G(
        t,
        [
          [-35, 16],
          [-35, -12],
        ],
        e.a,
      ),
    );
    let i = o(
      `w-2`,
      U.green,
      G(
        e.b,
        [
          [36, -12],
          [36, 16],
        ],
        n,
      ),
    );
    let l = o(
      `w-short`,
      U.black,
      G(
        t.clone().add(B(0, 0, 1.5)),
        [
          [-26, 27],
          [24, 27],
        ],
        n.clone().add(B(0, 0, 1.5)),
      ),
    );
    a.push({
      current: `bulb`,
      points: [...r, ...e.path, ...i],
    });
    a.push({
      current: `short`,
      points: [...l, ...c],
    });
  } else if (e === `series`) {
    let e = s(`bulb1`, V(-16, -12));
    let r = s(`bulb2`, V(16, -12));
    let i = o(
      `w-1`,
      U.red,
      G(
        t,
        [
          [-35, 16],
          [-35, -12],
        ],
        e.a,
      ),
    );
    let l = o(`w-2`, U.green, G(e.b, [], r.a));
    let u = o(
      `w-3`,
      U.green,
      G(
        r.b,
        [
          [36, -12],
          [36, 16],
        ],
        n,
      ),
    );
    a.push({
      current: `main`,
      points: [...i, ...e.path, ...l, ...r.path, ...u, ...c],
    });
  } else if (e === `parallel`) {
    let e = s(`bulb1`, V(-6, -18));
    let r = s(`bulb2`, V(14, -2));
    let i = B(-30, H, -2);
    let l = B(32, H, -2);
    let u = o(`w-left`, U.red, G(t, [[-30, 16]], i));
    let d = o(`w-1a`, U.red, G(i, [[-30, -18]], e.a));
    let f = o(`w-2a`, U.red, G(i, [], r.a));
    let p = o(`w-1b`, U.green, G(e.b, [[32, -18]], l));
    let m = o(`w-2b`, U.green, G(r.b, [], l));
    let h = o(`w-right`, U.green, G(l, [[32, 16]], n));
    a.push({
      current: `main`,
      points: u,
    });
    a.push({
      current: `a`,
      points: [...d, ...e.path, ...p],
    });
    a.push({
      current: `b`,
      points: [...f, ...r.path, ...m],
    });
    a.push({
      current: `main`,
      points: [...h, ...c],
    });
  } else {
    let e = s(`bulb1`, V(-24, -10));
    let r = s(`bulb2`, V(9, -19));
    let i = s(`bulb3`, V(23, -3));
    let l = o(
      `w-1`,
      U.red,
      G(
        t,
        [
          [-37, 16],
          [-37, -10],
        ],
        e.a,
      ),
    );
    let u = B(-4, H, -10);
    let d = o(`w-2`, U.green, G(e.b, [], u));
    let f = o(`w-2a`, U.green, G(u, [[-4, -19]], r.a));
    let p = o(`w-3a`, U.green, G(u, [[-4, -3]], i.a));
    let m = B(36, H, -3);
    let h = o(`w-2b`, U.green, G(r.b, [[36, -19]], m));
    let ee = o(`w-3b`, U.green, G(i.b, [], m));
    let te = o(`w-back`, U.green, G(m, [[36, 16]], n));
    a.push({
      current: `main`,
      points: [...l, ...e.path, ...d],
    });
    a.push({
      current: `b`,
      points: [...f, ...r.path, ...h],
    });
    a.push({
      current: `c`,
      points: [...p, ...i.path, ...ee],
    });
    a.push({
      current: `main`,
      points: [...te, ...c],
    });
  }
  return {
    bench: false,
    place: r,
    wires: i,
    flows: a,
  };
}
var xf = V(-20, 15);
var Sf = V(-16, -14);
var Cf = V(18, -4);
var wf = -8;
var Tf = 8;
var Ef = V(2, -36);
function Df(e) {
  let t = e.mode === `ac`;
  let n = t ? `generator` : `battery`;
  let r = W(n, `plus`, xf);
  let i = W(n, `minus`, xf);
  let a = W(`resistor`, `a`, Sf);
  let o = W(`resistor`, `b`, Sf);
  let s = (e) => B(Cf.x - md, Cf.y + 3.6, Cf.z + e);
  let c = (e) => B(Cf.x + md, Cf.y + 3.6, Cf.z + e);
  let l = G(
    r,
    [
      [-44, r.z],
      [-44, -14],
    ],
    a,
  );
  let u = G(o, [[4, -15.5]], s(-11.5), {
    reachB: 7,
  });
  let d = G(
    c(11.5),
    t
      ? [
          [Cf.x + md, 26],
          [i.x, 26],
        ]
      : [
          [Cf.x + md, 24],
          [i.x + 7, 24],
          [i.x + 7, i.z],
        ],
    i,
  );
  let f = (e) => [s(e), s(e).add(B(0, 9, 0)), s(e).add(B(md, 24, 0)), c(e).add(B(0, 9, 0)), c(e)];
  let p = t ? [i, B(0, 6, 0).add(xf), r] : ef(rf, xf);
  return {
    bench: false,
    place: {
      battery: t
        ? {
            key: `generator`,
            build: createGenerator,
            at: xf,
          }
        : {
            key: `big-battery|3`,
            build: () => createBenchBattery(3),
            at: xf,
          },
      r1: {
        key: `resistor-block|220`,
        build: () => createMountedResistor(220),
        at: Sf,
      },
      stand: {
        build: hd,
        at: Cf,
      },
      "led-red": {
        key: `big-led-red`,
        build: () => gd(ledColours.red),
        at: Cf.clone().add(B(0, 0, wf)),
      },
      "led-green": {
        key: `big-led-green`,
        build: () => gd(ledColours.green),
        at: Cf.clone().add(B(0, 0, Tf)),
        rot: [0, Math.PI, 0],
      },
      graph: {
        build: createVoltageGraph,
        at: Ef,
        rot: [0, Jd * 36, 0],
      },
    },
    wires: [Zd(`w-1`, U.red, l), Zd(`w-2`, U.red, u), Zd(`w-3`, U.black, d)],
    flows: [
      {
        current: `main`,
        points: [...Qd(l), ...ef([qu.resistor.a, B(0, 9, 0), qu.resistor.b], Sf), ...Qd(u), s(-11.5), s(wf)],
      },
      {
        current: `red`,
        points: [...f(wf), c(11.5)],
      },
      {
        current: `green`,
        points: [s(wf), ...f(Tf), c(11.5)],
      },
      {
        current: `main`,
        points: [...Qd(d), ...p],
      },
    ],
  };
}
var Of = V(-30, 0);
var kf = V(-4, 0);
var Af = V(34, 0);
var jf = V(-22, 30);
var Mf = [B(-32, 0, 42), B(-22, 0, 44.5), B(-11, 0, 41.5), B(0, 0, 43.5)];
var Nf = V(-94, -16);
var Pf = Jd * 36;
var Ff = multimeterSockets();
var If = (e) => Xd(Ff.sockets[e], Nf, Pf);
var Lf = Ff.normal.clone().applyAxisAngle(Yd, Pf);
var Rf = [-15, -21];
var zf = -52;
var Bf = 13;
var Vf = () => {
  let e = new CatmullRomCurve3(Mf.map((e) => B(e.x, -3.2, e.z)));
  return [
    e.getPoint(0).addScaledVector(e.getTangent(0), -3.2),
    e.getPoint(1).addScaledVector(e.getTangent(1), 3.2),
  ];
};
var Hf = (e, t, n) => Xd(qu[e][t], n);
var Uf = B(-0.18, 1, -0.62).normalize();
var Wf = B(-0.55, 1, -0.3).normalize();
var Gf = B(0.55, 1, -0.3).normalize();
var Kf = (e, t) => e.clone().addScaledVector(t, ku);
function qf(e) {
  return {
    socket: `v`,
    ...{
      battery: {
        red: [Hf(`battery`, `plus`, Af), Uf],
        black: [Hf(`battery`, `minus`, Af), Uf],
      },
      vres: {
        red: [Hf(`resistor`, `b`, Of), Uf],
        black: [Hf(`resistor`, `a`, Of), Uf],
      },
      vbulb: {
        red: [Hf(`bulb`, `b`, kf), Gf],
        black: [Hf(`bulb`, `a`, kf), Wf],
      },
      current: {
        red: [Hf(`bulb`, `a`, kf), Uf],
        black: [Hf(`resistor`, `b`, Of), Uf],
        socket: `a`,
        open: true,
      },
      resistance: {
        red: [Hf(`resistor`, `a`, jf), Uf],
        black: [Hf(`resistor`, `b`, jf), Uf],
        out: true,
        near: true,
      },
      continuity: {
        red: [Vf()[0], Uf],
        black: [Vf()[1], Uf],
        near: true,
      },
    }[e],
  };
}
function Jf(e, t, n, r) {
  let i = Kf(t, n);
  let a = e.clone().addScaledVector(Lf, 6);
  let o = e.clone().addScaledVector(Lf, 14).setY(H);
  let s = i.clone().addScaledVector(n, 4);
  let c = [e.clone(), a, o];
  let l = r === Rf[0] ? 0 : 1;
  if (r == null) {
    c.push(B((o.x + i.x) / 2, H, (o.z + i.z) / 2 - 2));
  } else {
    c.push(B(-54 - l * 4, H, 13 - l * 2), B(zf - l * 4, H, r), B(i.x - 3, H, r));
  }
  c.push(B(i.x, H + 1.5, i.z - 2), s, i);
  return new CatmullRomCurve3(c, false, `centripetal`).getPoints(90).map((e) => e.setY(Math.max(e.y, H)));
}
function Yf(e, t) {
  let n = e.map((e) => e.clone());
  let r = Array(n.length).fill(0);
  n.forEach((e, i) => {
    if (!(i < 3) && !(i > n.length - 4)) {
      for (let n of t) {
        if (Math.hypot(e.x - n.x, e.z - n.z) < 2.2 && n.y < e.y + 2.2) {
          r[i] = Math.max(r[i], n.y + 2.2 - e.y);
        }
      }
    }
  });
  let i = r.map((e, t) =>
    Math.max(...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((e) => (r[t + e] ?? 0) * (1 - Math.abs(e) / 5))),
  );
  n.forEach((e, t) => {
    e.y += Math.max(0, i[t]);
  });
  return n;
}
function Xf(e, t, n) {
  let r = Kf(t, n);
  let i = e.clone().addScaledVector(Lf, 6);
  let a = i.clone().add(B(0, 10, 0));
  let o = a
    .clone()
    .lerp(r, 0.5)
    .setY(Math.max(a.y, r.y) + 6);
  return new CatmullRomCurve3(
    [e.clone(), i, a, o, r.clone().addScaledVector(n, 4), r],
    false,
    `centripetal`,
  ).getPoints(90);
}
var Zf = (e, t, n) => {
  let r = Math.min(1, Math.max(0, (n - e) / (t - e)));
  return r * r * (3 - r * 2);
};
function Qf(e, t, n) {
  let r = t.tip.z > 16;
  let i = t.tip.x < n.tip.x ? Rf[0] : Rf[1];
  let a = Jf(e, t.tip, t.dir, r ? null : i);
  let o = Zf(8, 20, t.tip.y - -4);
  if (o <= 0) {
    return a;
  }
  let s = Xf(e, t.tip, t.dir);
  return a.map((e, t) => e.lerp(s[t], o));
}
var $f = {
  bat: () => G(Hf(`battery`, `plus`, Af), [], Hf(`bulb`, `b`, kf)),
  mid: () => G(Hf(`bulb`, `a`, kf), [], Hf(`resistor`, `b`, Of)),
  ret: () =>
    G(
      Hf(`resistor`, `a`, Of),
      [
        [-43, 0],
        [-43, Bf],
        [56, Bf],
        [56, 0],
      ],
      Hf(`battery`, `minus`, Af),
    ),
};
var ep = [$f.bat(), $f.ret()].flatMap((e) => new CatmullRomCurve3(e, false, `centripetal`).getPoints(400));
var tp = (e, t) => Yf(Yf(e, t), t);
function np(e, t, n) {
  let r = tp(Qf(If(`com`), n, t), ep);
  return {
    red: tp(Qf(e, t, n), [...ep, ...r]),
    black: r,
  };
}
var rp = (e) => ({
  tip: e.position.clone(),
  dir: B(0, 1, 0).applyQuaternion(e.quaternion),
});
function ip(e, t, n) {
  let r = (e.userData.plug ??= t.clone());
  if (n > 0.3) {
    r.lerp(t, 0.2);
  }
  if (r.distanceTo(t) < 0.05 || n === 0) {
    r.copy(t);
  }
  return r;
}
function ap(e) {
  let t = qf(e.test);
  Hf(`battery`, `plus`, Af);
  Hf(`battery`, `minus`, Af);
  let n = $f.bat();
  let r = $f.mid();
  let i = $f.ret();
  let a = {
    battery: {
      key: `big-battery|3`,
      build: () => createBenchBattery(3),
      at: Af,
    },
    r1: {
      key: `resistor-block|20`,
      build: () => createMountedResistor(20),
      at: t.out ? jf : Of,
      lift: 30,
    },
    bulb: {
      build: createLightBulb,
      at: kf,
    },
    dmm: {
      key: `dmm`,
      build: createMultimeter,
      at: Nf,
      rot: [0, Pf, 0],
    },
    wire: {
      key: `loose-wire`,
      build: () => Mu(Mf, -4),
      at: B(0, 0, 0),
    },
  };
  let o = [
    Zd(`w-bat`, U.red, n),
    {
      ...Zd(`w-mid`, U.green, r),
      key: `w-mid`,
      at: t.open ? B(-2, 0, 7.5) : B(0, 0, 0),
      rot: t.open ? [0, 0.18, 0] : [0, 0, 0],
      lift: 5,
    },
    Zd(`w-ret`, U.green, i),
  ];
  let s = {
    red: {
      tip: t.red[0],
      dir: t.red[1],
    },
    black: {
      tip: t.black[0],
      dir: t.black[1],
    },
  };
  let c = If(t.socket);
  let l = np(c, s.red, s.black);
  for (let e of [`red`, `black`]) {
    let t = e === `red` ? `#d64a3a` : `#2a2d38`;
    a[`probe-${e}`] = {
      key: `big-probe-${e}`,
      build: () => createMultimeterProbe(t),
      at: s[e].tip.clone(),
      rot: op(s[e].dir),
      lift: e === `red` ? 54 : 36,
    };
    o.push({
      id: `probe-lead-${e}`,
      key: `big-probe-lead-${e}`,
      wire: true,
      build: () => ju(l[e], t),
      follow: {
        part: `probe-${e}`,
        also: [e === `red` ? `probe-black` : `probe-red`],
        update: (t, n, r) => {
          let i = rp(n);
          let a = r[0] ? rp(r[0]) : s[e === `red` ? `black` : `red`];
          if (e === `black`) {
            updateLead(t, tp(Qf(If(`com`), i, a), ep));
          } else {
            updateLead(t, np(ip(t, c, Zf(8, 20, i.tip.y - -4)), i, a).red);
          }
        },
      },
    });
  }
  let u = [];
  if (!t.out) {
    let e = t.open
      ? [
          s.red.tip.clone(),
          Kf(s.red.tip, s.red.dir),
          ...$d([...l.red].reverse()),
          If(`a`).addScaledVector(Lf, -2),
          If(`com`).addScaledVector(Lf, -2),
          ...$d(l.black),
          s.black.tip.clone(),
        ]
      : Qd(r);
    u.push({
      current: `main`,
      points: [
        ...Qd(n),
        ...ef(tf.slice().reverse(), kf),
        ...e,
        ...ef([qu.resistor.b, B(0, 9, 0), qu.resistor.a], Of),
        ...Qd(i),
        ...ef(rf, Af),
      ],
    });
  }
  return {
    bench: false,
    place: a,
    wires: o,
    flows: u,
  };
}
function op(e) {
  let t = new Quaternion().setFromUnitVectors(Yd, e);
  let n = new Euler().setFromQuaternion(t, `XYZ`);
  return [n.x, n.y, n.z];
}
function sp(e) {
  let t = {};
  let n = [];
  let r = [];
  let i = (e, t, r) => {
    n.push(Zd(e, t, r));
    return Qd(r);
  };
  let a = (e, n) => {
    t[e] = {
      key: `big-cell|${e}`,
      build: () => createCell(e),
      at: n,
      interact: {
        type: `switch`,
      },
    };
    return {
      plus: W(`battery`, `plus`, n),
      minus: W(`battery`, `minus`, n),
      inside: ef(rf, n),
    };
  };
  let o = V(0, -18);
  t.bulb1 = {
    build: createLightBulb,
    at: o,
  };
  let s = W(`bulb`, `a`, o);
  let c = W(`bulb`, `b`, o);
  let l = ef(tf, o);
  if (e === `one`) {
    let e = a(`cell1`, V(0, 16));
    let t = i(
      `w-1`,
      U.red,
      G(
        e.plus,
        [
          [-35, 16],
          [-35, -18],
        ],
        s,
      ),
    );
    let n = i(
      `w-2`,
      U.green,
      G(
        c,
        [
          [36, -18],
          [36, 16],
        ],
        e.minus,
      ),
    );
    r.push({
      current: `main`,
      points: [...t, ...l, ...n, ...e.inside],
    });
  } else if (e === `series`) {
    let e = a(`cell1`, V(-18.4, 16));
    let t = a(`cell2`, V(18.4, 16));
    let n = i(
      `w-1`,
      U.red,
      G(
        e.plus,
        [
          [-52, 16],
          [-52, -18],
        ],
        s,
      ),
    );
    let o = i(
      `w-2`,
      U.green,
      G(
        c,
        [
          [50, -18],
          [50, 16],
        ],
        t.minus,
      ),
    );
    r.push({
      current: `main`,
      points: [...n, ...l, ...o, ...t.inside, ...e.inside],
    });
  } else {
    let e = a(`cell1`, V(0, 10));
    let t = a(`cell2`, V(0, 26));
    let n = B(-32, H, 10);
    let o = B(30, H, 10);
    let u = i(`w-p1`, U.red, G(e.plus, [], n));
    let d = i(`w-p2`, U.red, G(t.plus, [[-32, 26]], n));
    let f = i(`w-1`, U.red, G(n, [[-32, -18]], s));
    let p = i(`w-2`, U.green, G(c, [[30, -18]], o));
    let m = i(`w-m1`, U.green, G(o, [], e.minus));
    let h = i(`w-m2`, U.green, G(o, [[30, 26]], t.minus));
    r.push({
      current: `main`,
      points: [...f, ...l, ...p],
    });
    r.push({
      current: `a`,
      points: [...m, ...e.inside, ...u],
    });
    r.push({
      current: `b`,
      points: [...h, ...t.inside, ...d],
    });
  }
  return {
    bench: false,
    place: t,
    wires: n,
    flows: r,
  };
}
export var basicLayouts = {
  "closed-loop": (e) =>
    cf({
      rightKind: `switch`,
      right: {
        switch: {
          key: `switch`,
          build: createKnifeSwitch,
          at: sf,
          interact: {
            type: `toggle`,
            param: `closed`,
          },
          apply: (e, t) => setKnifeSwitch(e, !!t.closed),
        },
      },
      rightPath: nf,
      current: `main`,
    }),
  conductors: (e) =>
    cf({
      rightKind: `stand`,
      right: {
        stand: {
          build: rd,
          at: sf,
        },
        sample: {
          key: `big-sample|${e.material}`,
          build: () => od(e.material),
          at: sf,
        },
      },
      rightPath: [
        qu.stand.a,
        B(-id / 2, 3, 0),
        B(-id / 2, ad + 1, 0),
        B(id / 2, ad + 1, 0),
        B(id / 2, 3, 0),
        qu.stand.b,
      ],
      current: `main`,
    }),
  "ohms-law": (e) => {
    let t = [0, df, 0];
    return {
      bench: false,
      place: {
        pipe: {
          key: `pipe`,
          build: () => dd(lf(e.ohms)),
          at: ff(0, 0),
          rot: t,
          apply: (e, t) => fd(e, lf(t.ohms)),
        },
        volt: {
          key: `volt`,
          build: () => hf(e),
          at: ff(-41, 0),
          rot: t,
          apply: (e, t) => gf(e, t.cells),
        },
        ohm: {
          key: `ohm`,
          build: () => _f(e),
          at: ff(0, -11),
          rot: t,
          apply: (e, t) => vf(e, t.ohms),
        },
        amp: {
          key: `amp`,
          build: yf,
          at: ff(0, 0),
          rot: t,
        },
      },
      wires: [],
      flows: [
        {
          current: `main`,
          points: [ff(-19, 0).setY(-4 + cd - 0.38), ff(23, 0).setY(-4 + cd - 0.38)],
        },
      ],
    };
  },
  "circuit-types": (e) => bf(e.type),
  cells: (e) => sp(e.cells),
  "ac-dc": (e) => Df(e),
  multimeter: (e) => ap(e),
};
export var lp = (e, t, n, r, i) => {
  let a = [];
  for (let o of [e, t]) {
    for (let e of [n, r]) {
      for (let t of [-4, -4 + i]) {
        a.push(B(o, t, e));
      }
    }
  }
  return a;
};
export var basicExtents = {
  "closed-loop": lp(-38, 41, -18, 24, 22),
  conductors: lp(-38, 41, -18, 24, 22),
  "ohms-law": lp(-46, 28, -15, 7, 20).map((e) => e.clone().setY(0).applyAxisAngle(Yd, df).add(uf).setY(e.y)),
  "circuit-types": lp(-40, 40, -24, 30, 22),
  cells: lp(-56, 54, -28, 34, 24),
  "ac-dc": lp(-46, 30, -40, 24, 28),
  multimeter: [...lp(-110, -78, -30, -2, 47), ...lp(-46, 59, -18, 20, 34), ...lp(-36, 4, 12, 45, 32)],
};
