import {
  CatmullRomCurve3,
  CubicBezierCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  TubeGeometry,
  Vector3,
} from "three";
import { addAnchor, boxMesh, createMaterial } from "../primitives.js";

var hl = (e) => {
  e.userData.shared = true;
  return e;
};
var gl = hl(createMaterial(`#24272f`, 0.5));
export var _l = hl(createMaterial(`#d9d4ca`, 0.3, 0.7));
var vl = 0.75;
var yl = 1.15;
function bl(t, n, r = 0) {
  let i = vl + r * yl;
  let a = n.clone().sub(t).setY(0);
  let o = a.length();
  a.normalize();
  let s = Math.min(1.2, o / 3);
  let c = [
    t.clone().add(new Vector3(0, -0.8, 0)),
    t.clone().add(new Vector3(0, i * 0.55, 0)),
    t
      .clone()
      .add(new Vector3(0, i, 0))
      .addScaledVector(a, s),
    n
      .clone()
      .add(new Vector3(0, i, 0))
      .addScaledVector(a, -s),
    n.clone().add(new Vector3(0, i * 0.55, 0)),
    n.clone().add(new Vector3(0, -0.8, 0)),
  ];
  return new CatmullRomCurve3(c, false, `centripetal`, 0.5);
}
export function xl(
  t,
  n,
  {
    arch: r = 14,
    lean: i = 0.18,
    leanB: a = i,
    endA: o = true,
    endB: s = true,
    bare: c = false,
    flat: l = false,
    level: u = 0,
  } = {},
) {
  if (l) {
    return bl(t, n, u);
  }
  let d = c ? 2.2 : 8.5;
  let f = t.clone();
  let p = n.clone();
  if (o) {
    f.y += d;
  }
  if (s) {
    p.y += d;
  }
  let m = Math.max(f.y, p.y) + r;
  let h = new Vector3(f.x, m, f.z).lerp(p, i);
  h.y = m;
  let ee = new Vector3(p.x, m, p.z).lerp(f, a);
  ee.y = m;
  return new CubicBezierCurve3(f, h, ee, p);
}
export function Sl(e, t, n, r = {}) {
  let { endA: i = true, endB: a = true, bare: o = false, flat: s = false } = r;
  let c = r.radius ?? (s ? 0.5 : 0.72);
  let l = new Group();
  let u = o ? 2.2 : 8.5;
  let d = xl(e, t, r);
  let f = new TubeGeometry(d, s ? 64 : 96, c, 8, false);
  let p = new Mesh(f, createMaterial(n, 0.42));
  l.add(p);
  let m = [];
  for (let [r, d] of [
    [i, e],
    [a, t],
  ]) {
    let e = new Group();
    e.position.copy(d);
    if (s) {
      let t = new Mesh(new CylinderGeometry(c * 0.8, c * 0.8, 1.2, 8), _l);
      t.position.y = 0.2;
      e.add(t);
    } else if (r && o) {
      let t = new Mesh(new CylinderGeometry(0.42, 0.42, u + 1.4, 10), _l);
      t.position.y = (u - 1.4) / 2;
      e.add(t);
    } else if (r) {
      e.add(boxMesh(2.45, u, 2.45, gl));
      e.add(boxMesh(2.6, 1.6, 2.6, createMaterial(n, 0.42), 0, u - 1.6, 0));
      e.add(boxMesh(0.6, 1.2, 0.6, _l, 0, -1, 0));
    }
    l.add(e);
    m.push(e);
  }
  l.userData.wire = {
    tube: p,
    count: f.index.count,
    ends: m,
    curve: d,
  };
  l.userData.part = {
    name: `Jumper wire`,
    desc: `Carries a signal or power between two points.`,
  };
  addAnchor(l, d.getPoint(0.5).x, d.getPoint(0.5).y, d.getPoint(0.5).z);
  return l;
}
