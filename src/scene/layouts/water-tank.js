import {
  CircleGeometry,
  CurvePath,
  CylinderGeometry,
  Group,
  LineCurve3,
  Mesh,
  PlaneGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { translate } from "../../i18n.js";
import { addAnchor, boxMesh, createCanvasTexture, createMaterial } from "../primitives.js";
import { V } from "./basics.js";

var Cg = (t, n, r) => new Vector3(t, n, r);
var wg = Math.PI / 180;
var Tg = {
  small: 6.5,
  medium: 9.5,
  large: 13.5,
};
var Eg = {
  narrow: 0.65,
  medium: 1.15,
  wide: 1.85,
};
var Dg = 2;
var Og = 5;
var kg = 40;
var Ag = 2;
var jg = -10;
var Mg = -46;
var Ng = -32;
var Pg = -22;
var Fg = -6;
var Ig = 20;
var Lg = createMaterial(`#3f97d8`, 0.25, 0, {
  transparent: true,
  opacity: 0.82,
});
var Rg = createMaterial(`#7cc0ee`, 0.2, 0, {
  transparent: true,
  opacity: 0.9,
});
var zg = createMaterial(`#e3f2f8`, 0.08, 0, {
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
  side: 2,
});
var Bg = createMaterial(`#3a4a5a`, 0.5);
var Vg = createMaterial(`#e8e4da`, 0.45);
var Hg = createMaterial(`#c9a24a`, 0.32, 0.8);
var Ug = createMaterial(`#d64a3a`, 0.45);
var Wg = createMaterial(`#c99a62`, 0.75);
var Gg = createMaterial(`#c9cdd3`, 0.3, 0.75);
function Kg(e, t, n, r, i = 40) {
  let a = new Mesh(new CylinderGeometry(e, e, 1, i), r);
  a.scale.y = Math.max(0.001, n - t);
  a.position.y = (t + n) / 2;
  return a;
}
function qg(e, t, n) {
  let r = new Group();
  let i = new Mesh(new CylinderGeometry(e, e, n - t, 48, 1, true), zg);
  i.position.y = (t + n) / 2;
  i.renderOrder = 2;
  r.add(i);
  for (let i of [t, n]) {
    let t = new Mesh(new TorusGeometry(e, 0.35, 8, 48), Bg);
    t.rotation.x = Math.PI / 2;
    t.position.y = i;
    r.add(t);
  }
  return r;
}
function Jg(e, t = Dg, n = Vg) {
  let r = new CurvePath();
  for (let t = 0; t < e.length - 1; t++) {
    r.add(new LineCurve3(e[t], e[t + 1]));
  }
  return new Mesh(new TubeGeometry(r, e.length * 24, t, 16, false), n);
}
function Yg(e = 10) {
  let t = new Group();
  t.add(boxMesh(1.2, 2.2, 1.2, Hg, 0, 0, 0));
  let n = boxMesh(e, 1, 1.8, Ug, e / 2 - 1.5, 2, 0);
  t.add(n);
  return t;
}
function Xg(e, t = 22, n = 9) {
  let r = createCanvasTexture(t * 16, n * 16, (t, n, r) => {
    t.fillStyle = `#f7f1e3`;
    t.fillRect(0, 0, n, r);
    t.strokeStyle = `#2a3150`;
    t.lineWidth = 6;
    t.strokeRect(3, 3, n - 6, r - 6);
    t.fillStyle = `#2a3150`;
    t.textAlign = `center`;
    t.textBaseline = `middle`;
    e.map(translate).forEach((i, a) => {
      let o = a === 0 ? 54 : 36;
      let s = (e) => `${a === 0 ? 700 : 600} ${e}px "Barlow Semi Condensed", sans-serif`;
      t.font = s(o);
      let c = n - 36;
      let l = t.measureText(i).width;
      if (l > c) {
        t.font = s(Math.floor((o * c) / l));
      }
      t.fillText(i, n / 2, r * ((a + 1) / (e.length + 1)) + (a === 0 ? 2 : 4));
    });
  });
  return new Mesh(
    new PlaneGeometry(t, n),
    createMaterial(`#ffffff`, 0.6, 0, {
      map: r,
    }),
  );
}
function Zg() {
  let e = new Group();
  let t = 27.5;
  for (let t of [-6, 6]) {
    for (let n of [-6, 6]) {
      e.add(boxMesh(1.6, 26, 1.6, Wg, t, 0, n));
    }
  }
  e.add(boxMesh(17, 1.5, 17, Wg, 0, 26, 0));
  e.add(qg(9, t, 45));
  e.add(Kg(8.6, t, kg, Lg));
  let n = new Mesh(new CircleGeometry(8.6, 40), Rg);
  n.rotation.x = -Math.PI / 2;
  n.position.y = kg;
  e.add(n);
  e.add(Jg([Cg(-14, 52, 0), Cg(-3, 52, 0), Cg(0, 50, 0), Cg(0, 47, 0)], 1.2, Gg));
  let r = Kg(0.45, kg, 47, Lg, 10);
  e.add(r);
  e.add(Jg([Cg(0, 26, 0), Cg(0, 8, 0), Cg(1.2, 5.6, 0), Cg(4, Og, 0)]));
  let i = Xg([`SUPPLY`, `always full = “3 V”`], 19, 8.5);
  i.position.set(1, 9, 15);
  i.rotation.y = wg * 36;
  e.add(i);
  e.add(boxMesh(1, 5, 1, Wg, 1 - Math.sin(wg * 36) * 0.6, 0, 15 - Math.cos(wg * 36) * 0.6));
  e.userData.part = {
    name: `Supply tank · the battery`,
    desc: `Kept full to the same height all the time, like a battery holding its voltage. The height of its water is what pushes the water along.`,
    big: true,
  };
  addAnchor(e, 0, 53, 0);
  return e;
}
function Qg() {
  let e = new Group();
  let t = new Mesh(new CylinderGeometry(3, 3, 6, 24), Hg);
  t.rotation.z = Math.PI / 2;
  t.position.y = Og;
  e.add(t);
  let n = Yg(10);
  n.position.y = 8;
  e.add(n);
  let r = Math.PI / 2;
  e.userData.tick = (e, t) => {
    let i = e.open ? 0 : Math.PI / 2;
    r += (i - r) * Math.min(1, (t ?? 16) / 120);
    n.rotation.y = r;
  };
  n.rotation.y = r;
  e.userData.part = {
    name: `Tap · the switch`,
    desc: `Open it and the water can flow from the supply into the tank, like switching the power on. Click it to open or shut it.`,
  };
  addAnchor(e, 0, 11, 0);
  return e;
}
function $g(e) {
  let t = new Group();
  let n = Eg[e] ?? Eg.medium;
  let r = (e, t) => {
    let r = new Mesh(new CylinderGeometry(t ? Dg : n, t ? n : Dg, 2.4, 24, 1), Vg);
    r.rotation.z = Math.PI / 2;
    r.position.set(e, Og, 0);
    return r;
  };
  t.add(r(-6.8, false), r(6.8, true));
  let i = new Mesh(new CylinderGeometry(n, n, 11.2, 24), createMaterial(`#d8d2c4`, 0.45));
  i.rotation.z = Math.PI / 2;
  i.position.y = Og;
  t.add(i);
  for (let e of [-8, 8]) {
    let n = new Mesh(new CylinderGeometry(2.5, 2.5, 1.2, 24), Bg);
    n.rotation.z = Math.PI / 2;
    n.position.set(e, Og, 0);
    t.add(n);
  }
  let a =
    {
      narrow: `Narrow pipe`,
      medium: `Medium pipe`,
      wide: `Wide pipe`,
    }[e] ?? `Pipe`;
  t.userData.part = {
    name: `${a} · the resistor`,
    desc: `How easily the water gets through: the narrower it is, the more it holds the flow back — like a bigger resistor. Click it to try another.`,
  };
  addAnchor(t, 0, 9, 0);
  return t;
}
function e_(e) {
  let t = new Group();
  let n = Og;
  t.add(Jg([Cg(-42, n, jg), Cg(Pg, n, jg)]));
  t.add(Jg([Cg(Fg, n, jg), Cg(Ig - e + 0.6, n, jg)]));
  t.userData.part = {
    name: `Pipe`,
    desc: `Carries the water from the supply to the tank.`,
  };
  return t;
}
export function t_(e) {
  let t = new Group();
  let n = Tg[e] ?? Tg.medium;
  t.add(Kg(n + 2.2, 0, Ag, Wg));
  t.add(qg(n, Ag, 48));
  let r = Kg(n - 0.45, Ag, 3, Lg);
  t.add(r);
  let i = new Mesh(new CircleGeometry(n - 0.45, 48), Rg);
  i.rotation.x = -Math.PI / 2;
  t.add(i);
  let a = new Mesh(new TorusGeometry(n - 0.4, 0.28, 8, 48), createMaterial(`#1f5f99`, 0.4));
  a.rotation.x = Math.PI / 2;
  t.add(a);
  let o = new Mesh(new TorusGeometry(n + 0.15, 0.55, 8, 48), Ug);
  o.rotation.x = Math.PI / 2;
  o.position.y = kg;
  t.add(o);
  let s = createCanvasTexture(96, 640, (e, t, n) => {
    e.fillStyle = `rgba(247, 241, 227, 0.92)`;
    e.fillRect(0, 0, t, n);
    e.strokeStyle = `#2a3150`;
    e.fillStyle = `#2a3150`;
    e.textAlign = `right`;
    e.textBaseline = `middle`;
    e.font = `700 30px "Barlow Semi Condensed", sans-serif`;
    for (let r = 0; r <= 30; r += 2) {
      let i = n - 40 - (r / 30) * (n - 80);
      let a = r % 10 == 0;
      e.lineWidth = a ? 5 : 3;
      e.beginPath();
      e.moveTo(t, i);
      e.lineTo(t - (a ? 34 : 18), i);
      e.stroke();
      if (a) {
        e.fillText(`${r}`, t - 40, i);
      }
    }
  });
  let c = new Mesh(
    new PlaneGeometry(5, (640 / 560) * 38),
    createMaterial(`#ffffff`, 0.6, 0, {
      map: s,
      transparent: true,
    }),
  );
  let u = wg * 36;
  c.position.set(Math.sin(u) * (n + 0.6), 21, Math.cos(u) * (n + 0.6));
  c.rotation.y = u;
  t.add(c);
  t.userData.tick = (e) => {
    let t = Math.max(0, Math.min(1, e.level ?? 0));
    let n = Ag + t * 38;
    r.scale.y = Math.max(0.001, n - Ag);
    r.position.y = (Ag + n) / 2;
    r.visible = t > 0.002;
    i.position.y = n + 0.01;
    i.visible = r.visible;
    a.position.y = n;
    a.visible = r.visible;
  };
  t.userData.tick({
    level: 0,
  });
  let d =
    {
      small: `Small tank`,
      medium: `Medium tank`,
      large: `Large tank`,
    }[e] ?? `Tank`;
  t.userData.part = {
    name: `${d} · the capacitor`,
    desc: `Fills until its water is as high as the supply’s (the red ring). A wider tank holds more water for the same height — like a bigger capacitance — and takes longer to fill. Click it to try another.`,
    big: true,
  };
  addAnchor(t, 0, 49, 0);
  return t;
}
function n_() {
  let e = new Group();
  e.add(Jg([Cg(-6, Og, 0), Cg(5, Og, 0), Cg(7.2, 4.4, 0), Cg(8, 2.6, 0)], 1.4));
  let t = new Mesh(new CylinderGeometry(2.2, 2.2, 4.4, 20), Hg);
  t.rotation.z = Math.PI / 2;
  t.position.set(0, Og, 0);
  e.add(t);
  let n = Yg(7);
  n.position.set(0, 7.2, 0);
  n.rotation.y = Math.PI / 2;
  e.add(n);
  e.add(boxMesh(10, 1.2, 9, createMaterial(`#6f7782`, 0.5, 0.3), 8, 0, 0));
  let r = Kg(0.7, 1.2, 2.6, Lg, 12);
  r.position.x = 8;
  r.visible = false;
  e.add(r);
  let i = false;
  e.userData.onPress = (e) => {
    i = e;
    n.rotation.y = e ? 0 : Math.PI / 2;
  };
  e.userData.tick = (e) => {
    r.visible = i && (e.level ?? 0) > 0.003;
  };
  e.userData.part = {
    name: `Drain · the push button`,
    desc: `Hold it open and the tank empties into the tray, like a push button emptying a capacitor.`,
  };
  addAnchor(e, 0, 11, 0);
  return e;
}
var r_ = (e) => e.map((e) => V(e.x, e.z).add(Cg(0, e.y, 0)));
function i_(e) {
  let t = 7.6;
  return r_([Cg(Mg, 26, jg), Cg(Mg, 9, jg), Cg(-42, t, jg), Cg(Ig - e - 0.5, t, jg), Cg(Ig - e + 3, 6, jg)]);
}
function a_(e) {
  let t = Ig + e + 6;
  return r_([Cg(Ig + e - 2, 6, jg), Cg(t + 4, 6.8, jg), Cg(t + 8, 2.6, jg), Cg(t + 8, 1.4, jg)]);
}
export function waterTank(e) {
  let t = Tg[e.tank] ?? Tg.medium;
  return {
    bench: false,
    place: {
      supply: {
        key: `supply-tower`,
        build: Zg,
        at: V(Mg, jg),
        ring: false,
      },
      battery: {
        key: `supply-tap`,
        build: Qg,
        at: V(Ng, jg),
        interact: {
          type: `switch`,
        },
      },
      plumbing: {
        key: `plumbing|${e.tank}`,
        build: () => e_(t),
        at: V(0, 0),
        ring: false,
      },
      pipe: {
        key: `neck|${e.pipe}`,
        build: () => $g(e.pipe),
        at: V(-14, jg),
      },
      tank: {
        key: `water-tank|${e.tank}`,
        build: () => t_(e.tank),
        at: V(Ig, jg),
      },
      button: {
        key: `drain|${e.tank}`,
        build: n_,
        at: V(Ig + t + 6, jg),
        interact: {
          type: `press`,
          input: `button`,
        },
      },
    },
    wires: [],
    flows: [
      {
        current: `main`,
        points: i_(t),
      },
      {
        current: `button`,
        points: a_(t),
      },
    ],
    flowStyle: `dashes`,
    flowColor: `#2f7fe0`,
  };
}
var s_ = ([e, t], [n, r], [i, a]) =>
  [e, t].flatMap((e) => [n, r].flatMap((t) => [i, a].map((n) => Cg(e, t, n))));
export var c_ = [
  ...s_([-61, -36], [-4, 50], [-20, 11]),
  ...s_([3.5, 36.5], [-4.7, 46], [-26.5, 6.5]),
  ...s_([33, 53], [-4, 7], [-16, -5]),
];
export var l_ = [...c_, Cg(97, -4, -38)];
