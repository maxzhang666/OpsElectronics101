import { BoxGeometry, Group, Mesh, Vector3 } from "three";
import { PIN_PITCH, addAnchor, boxMesh, createCanvasTexture, createMaterial } from "../primitives.js";

export var BREADBOARD = {
  cols: 24,
  height: 8.5,
  width: 68.76,
  depth: 50,
  rows: {
    a: 13.97,
    b: 11.43,
    c: 8.89,
    d: 6.35,
    e: 3.81,
    f: -3.81,
    g: -6.35,
    h: -8.89,
    i: -11.43,
    j: -13.97,
    "+F": 21.59,
    "-F": 19.05,
    "+B": -21.59,
    "-B": -19.05,
  },
};
var Ec = [`+F`, `-F`, `+B`, `-B`];
var Dc = (e) => (e - 1) % 6 != 5 && e < BREADBOARD.cols;
export function holePosition(t, n) {
  return new Vector3((t - (BREADBOARD.cols + 1) / 2) * PIN_PITCH, BREADBOARD.height, BREADBOARD.rows[n]);
}
var kc = BREADBOARD.depth / 2 - 1.6;
function Ac(e) {
  let { width: t, rows: n } = BREADBOARD;
  return createCanvasTexture(Math.round(t * 22), Math.round(kc * 22), (r, i, a) => {
    r.fillStyle = `#f5efe3`;
    r.fillRect(0, 0, i, a);
    let o = (t) => (e ? t - 1.6 : t + BREADBOARD.depth / 2) * 22;
    let s = (e) => (t / 2 + (e - (BREADBOARD.cols + 1) / 2) * PIN_PITCH) * 22;
    let c = (e, t) => {
      r.fillStyle = `#e1d7c4`;
      r.fillRect(e - 17.16, t - 17.16, 34.32, 34.32);
      r.fillStyle = `#3b3d47`;
      r.fillRect(e - 11.440000000000001, t - 11.440000000000001, 22.880000000000003, 22.880000000000003);
    };
    r.textAlign = `center`;
    r.textBaseline = `middle`;
    let l = e ? [`e`, `d`, `c`, `b`, `a`] : [`j`, `i`, `h`, `g`, `f`];
    for (let e of l) {
      for (let t = 1; t <= BREADBOARD.cols; t++) {
        c(s(t), o(n[e]));
      }
      r.fillStyle = `#a69c8b`;
      r.font = `600 33px "Barlow Semi Condensed", sans-serif`;
      r.fillText(e, 37.4, o(n[e]));
      r.fillText(e, i - 37.4, o(n[e]));
    }
    for (let t of Ec.filter((t) => t.endsWith(e ? `F` : `B`))) {
      for (let e = 1; e <= BREADBOARD.cols; e++) {
        if (Dc(e)) {
          c(s(e), o(n[t]));
        }
      }
      r.fillStyle = t[0] === `+` ? `#d0412f` : `#3d6fc4`;
      r.font = `700 44px "Barlow Semi Condensed", sans-serif`;
      let e = t[0] === `+` ? `+` : `−`;
      r.fillText(e, 37.4, o(n[t]));
      r.fillText(e, i - 37.4, o(n[t]));
    }
    let u = e ? 1 : -1;
    r.fillStyle = `#d0412f`;
    r.fillRect(74.8, o(n[e ? `+F` : `+B`] + u * 1.75) - 4.4, i - 149.6, 8.8);
    r.fillStyle = `#3d6fc4`;
    r.fillRect(74.8, o(n[e ? `-F` : `-B`] - u * 1.75) - 4.4, i - 149.6, 8.8);
    r.fillStyle = `#a69c8b`;
    r.font = `600 28.6px "Barlow Semi Condensed", sans-serif`;
    let d = o(n[e ? `a` : `j`] + u * 2.35);
    for (let e of [1, 5, 10, 15, 20, 25, 30]) {
      if (e <= BREADBOARD.cols) {
        r.fillText(String(e), s(e), d);
      }
    }
  });
}
export function createBreadboard({ xray: e = false } = {}) {
  let t = new Group();
  let { width: n, height: r, depth: i } = BREADBOARD;
  let a = e
    ? {
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }
    : {};
  let o = createMaterial(`#ebe3d2`, 0.75, 0, a);
  if (e) {
    let e = createMaterial(`#c3c8cf`, 0.32, 0.75);
    let n = r - 2.6;
    for (let r = 1; r <= BREADBOARD.cols; r++) {
      let i = holePosition(r, `a`).x;
      for (let [r, a] of [
        [`a`, `e`],
        [`f`, `j`],
      ]) {
        let o = BREADBOARD.rows[r];
        let s = BREADBOARD.rows[a];
        let c = boxMesh(1.5, 1.6, Math.abs(s - o) + 2.2, e, i, n, (o + s) / 2);
        t.add(c);
      }
    }
    let i = holePosition(1, `+F`).x - 1.2;
    let a = holePosition(BREADBOARD.cols - 1, `+F`).x + 1.2;
    for (let r of [`+F`, `-F`, `+B`, `-B`]) {
      t.add(boxMesh(a - i, 1.6, 1.5, e, (i + a) / 2, n, BREADBOARD.rows[r]));
    }
  }
  for (let e of [true, false]) {
    let i = createMaterial(`#ffffff`, 0.7, 0, {
      map: Ac(e),
      ...a,
    });
    let s = new Mesh(new BoxGeometry(n, r, kc), [o, o, i, o, o, o]);
    s.position.set(0, r / 2, (e ? 1 : -1) * (1.6 + kc / 2));
    t.add(s);
  }
  t.add(boxMesh(n, r - 2.4, 3.2, o));
  t.add(boxMesh(n - 2, 0.6, i - 2, createMaterial(`#d9cfbb`, 0.8, 0, a), 0, -0.6, 0));
  t.userData.part = {
    name: `Breadboard`,
    desc: `Each column of five holes is joined underneath; each power rail is joined along its length.`,
  };
  addAnchor(t, -n / 2 + 6, r, 0);
  return t;
}
