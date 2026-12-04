import { Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from "three";
import { ledColours } from "../../electronics.js";
import { Bu } from "../../scene/components/battery-holder.js";
import { BREADBOARD, createBreadboard, holePosition } from "../../scene/components/breadboard.js";
import { createLed, createResistor } from "../../scene/components/discrete.js";
import { createLead } from "../../scene/components/meter.js";
import { C_, K, S_, b_, g_, q, v_ } from "../shared.js";
import { J, Y, nv, tv } from "../wire-routing.js";

function Mv({ rails: e = false, cols: n = [], warn: r = [] } = {}) {
  let i = new Group();
  let a = BREADBOARD.height + 0.07;
  let o = (e, n, r, o, c, l) => {
    let u = Math.abs(r - e);
    let f = Math.abs(o - n);
    let p = Math.min(u, f) / 2;
    let m = new Shape();
    m.moveTo(-u / 2 + p, -f / 2);
    m.lineTo(u / 2 - p, -f / 2);
    m.absarc(u / 2 - p, -f / 2 + p, p, -Math.PI / 2, 0);
    m.lineTo(u / 2, f / 2 - p);
    m.absarc(u / 2 - p, f / 2 - p, p, 0, Math.PI / 2);
    m.lineTo(-u / 2 + p, f / 2);
    m.absarc(-u / 2 + p, f / 2 - p, p, Math.PI / 2, Math.PI);
    m.lineTo(-u / 2, -f / 2 + p);
    m.absarc(-u / 2 + p, -f / 2 + p, p, Math.PI, Math.PI * 1.5);
    let h = new Mesh(
      new ShapeGeometry(m, 6),
      new MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: l,
        depthWrite: false,
      }),
    );
    h.rotation.x = -Math.PI / 2;
    h.position.set((e + r) / 2, a, (n + o) / 2);
    h.layers.set(1);
    h.renderOrder = 1;
    i.add(h);
  };
  let c = (e, t) => holePosition(e, t);
  for (let e of [...n, ...r]) {
    o(
      c(e, `a`).x - 1.1,
      c(e, `a`).z + 1.2,
      c(e, `a`).x + 1.1,
      c(e, `e`).z - 1.2,
      r.includes(e) ? `#f08a24` : `#1aa3a1`,
      0.5,
    );
  }
  if (e) {
    let e = c(1, `+F`).x - 1.2;
    let t = c(BREADBOARD.cols - 1, `+F`).x + 1.2;
    for (let [n, r] of [
      [`+F`, `#d0412f`],
      [`-F`, `#3d6fc4`],
    ]) {
      o(e, c(1, n).z - 1.1, t, c(1, n).z + 1.1, r, 0.4);
    }
  }
  i.userData.part = {
    name: `What is joined`,
    desc: `Holes in one coloured bar are joined by one metal clip inside the board.`,
  };
  return i;
}
export var Nv = v_(-S_ - 40, -4, 8);
var Pv = [0, 0, 0];
var Fv = 3;
var Iv = 1;
function Lv(e, t) {
  let n = b_(e, Nv, Pv);
  return [
    n,
    n.clone().add(v_(3, -0.6, 0)),
    v_(-S_ - 3, -2.5999999999999996, (n.z + t.z) / 2),
    v_(-S_ + 0.5, C_ + 2.2, t.z),
    t.clone().add(v_(-1.2, 1.6, 0)),
    t.clone().add(v_(0, -0.6, 0)),
  ];
}
var Rv = {
  red: v_(29.2, 7, 4),
  black: v_(29.2, 7, -4),
};
var zv = Lv(Rv.red, K(Fv, `+F`));
var Bv = Lv(Rv.black, K(Iv, `-F`));
var Vv = () => nv(zv);
var Hv = () => nv(Bv).reverse();
var Uv = [Rv.black, v_(0, 7, -4), v_(0, 7, 4), Rv.red].map((e) => b_(e, Nv, Pv));
export var basicsBoardLayouts = {
  breadboard: (e) => {
    let t = e.view === `inside`;
    let n = {
      board: {
        key: `board|${t}`,
        build: () =>
          createBreadboard({
            xray: t,
          }),
        at: g_.clone(),
      },
      battery: {
        key: `pack`,
        build: Bu,
        at: Nv,
        rot: Pv,
        interact: {
          type: `switch`,
        },
      },
    };
    let r = [
      {
        id: `lead-red`,
        key: `pack-red`,
        wire: true,
        build: () => createLead(zv, q.red, 0.75),
      },
      {
        id: `lead-black`,
        key: `pack-black`,
        wire: true,
        build: () => createLead(Bv, q.black, 0.75),
      },
    ];
    let i = [];
    let a = {
      rails: true,
      cols: [],
      warn: [],
    };
    if (e.step !== `battery`) {
      let t = e.step === `mistake`;
      let o = t ? 12 : 13;
      let s = J(`w-plus`, K(8, `+F`), K(8, `a`), q.red, {
        arch: 5,
      });
      let c = J(`w-minus`, K(o, `a`), K(13, `-F`), q.black, {
        arch: 4,
      });
      r.push(s, c);
      n.r1 = {
        key: `r1|220`,
        build: () => createResistor(220),
        at: K(10, `c`),
      };
      n[`led-red`] = t
        ? {
            key: `led`,
            build: () => createLed(ledColours.red),
            at: K(12, `d`).lerp(K(12, `e`), 0.5),
            rot: [0, Math.PI / 2, 0],
          }
        : {
            key: `led`,
            build: () => createLed(ledColours.red),
            at: K(12.5, `e`),
          };
      a.cols = t ? [8] : [8, 12, 13];
      a.warn = t ? [12] : [];
      let l = (e, t) => tv(e, t);
      let u = [
        ...Uv,
        ...Vv(),
        ...Y(Fv, `+F`, 8, `+F`),
        ...s.path(),
        ...Y(8, `a`, 8, `c`),
        ...l(K(8, `c`), K(12, `c`)),
      ];
      let d = [...c.path(), ...Y(13, `-F`, Iv, `-F`), ...Hv()];
      i.push({
        current: `main`,
        points: t
          ? [...u, ...Y(12, `c`, 12, `a`), ...d]
          : [...u, ...Y(12, `c`, 12, `e`), ...l(K(12, `e`), K(13, `e`)), ...Y(13, `e`, 13, `a`), ...d],
      });
    }
    if (!t) {
      n.joined = {
        key: `joined|${e.step}`,
        build: () => Mv(a),
        at: g_.clone(),
      };
    }
    return {
      bench: false,
      place: n,
      wires: r,
      flows: i,
      flowStyle: `arrows`,
    };
  },
};
