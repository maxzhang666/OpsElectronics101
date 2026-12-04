import {
  CircleGeometry,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { translate } from "../../i18n.js";
import { addAnchor, boxMesh, createCanvasTexture, createMaterial } from "../primitives.js";

var zl = Math.PI / 180;
var Bl = 120;
export function Vl(e, t, n = 0.9) {
  let r = new Group();
  let i = new TubeGeometry(e, Bl, n, 8, false);
  let a = new Mesh(i, createMaterial(t, 0.45));
  r.add(a);
  let o = [new Group(), new Group()];
  r.add(...o);
  r.userData.wire = {
    tube: a,
    count: i.index.count,
    ends: o,
    curve: e,
    radius: n,
  };
  let s = e.getPoint(0.5);
  addAnchor(r, s.x, s.y, s.z);
  return r;
}
export function Hl(e, t) {
  let n = e.userData.wire;
  let r = n.tube.geometry;
  let i = new TubeGeometry(t, Bl, n.radius, 8, false);
  i.setDrawRange(r.drawRange.start, r.drawRange.count);
  n.tube.geometry = i;
  r.dispose();
  n.curve = t;
  e.userData.anchor?.position.copy(t.getPoint(0.5));
}
var Ul = 8.2;
var Wl = 6;
var Gl = 1.8;
export function supplyLeadPoints(t = 25) {
  let n = (t) => {
    let n = new Vector3(-Math.sin(t * zl), 0, -Math.cos(t * zl));
    return {
      at: n.clone().multiplyScalar(5.799999999999999).setY(7.8),
      out: n,
    };
  };
  return {
    red: n(t - 18),
    black: n(t + 18),
  };
}
var ql = (Math.PI * 36) / 180;
export function createPowerSupply(t = 3, { leadsTurn: n = 25, mode: r = null, boots: i = true } = {}) {
  let o = new Group();
  let s = Ul;
  let c = Wl;
  let l = createMaterial(`#2a2c34`, 0.55);
  let u = [
    [0, 0],
    [7.6, 0],
    [s, 0.6],
    [s, 4.6],
    [7.799999999999999, 5.6],
    [6.799999999999999, c],
    [0, c],
  ].map(([e, t]) => new Vector2(e, t));
  o.add(new Mesh(new LatheGeometry(u, 48), l));
  let d = `${t % 1 ? t.toFixed(1) : t} V${r === `ac` ? `~` : ``}`;
  let f = createCanvasTexture(256, 256, (e, t, n) => {
    e.fillStyle = `#2a2c34`;
    e.fillRect(0, 0, t, n);
    e.strokeStyle = `rgba(244, 239, 227, 0.35)`;
    e.lineWidth = 5;
    e.beginPath();
    e.arc(t / 2, n / 2, t / 2 - 12, 0, Math.PI * 2);
    e.stroke();
    e.fillStyle = `#f4efe3`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.font = `700 92px "Barlow Semi Condensed", sans-serif`;
    e.fillText(d, t / 2, n / 2 - 8);
    e.font = `600 26px "Barlow Semi Condensed", sans-serif`;
    e.fillStyle = `rgba(244, 239, 227, 0.7)`;
    e.fillText(r === `ac` ? `AC` : r === `dc` ? `DC` : translate(`POWER`), t / 2, n / 2 + 52);
  });
  let p = new Mesh(
    new CircleGeometry(6.799999999999999, 48),
    createMaterial(`#ffffff`, 0.5, 0, {
      map: f,
    }),
  );
  p.rotation.x = -Math.PI / 2;
  p.rotation.z = ql;
  p.position.y = 6.01;
  o.add(p);
  let m = createMaterial(`#3fbf6a`, 0.3, 0, {
    emissive: `#3fbf6a`,
    emissiveIntensity: 0.05,
  });
  let h = new Mesh(new SphereGeometry(0.9, 16, 10), m);
  h.position.set(-4, 5.8, 4.6);
  o.add(h);
  let ee = new Vector3(Math.cos(ql), 0, -Math.sin(ql));
  let ne = new Vector3(Math.sin(ql), 0, Math.cos(ql)).clone().multiplyScalar(5.5);
  let re = boxMesh(5, 0.4, 1.8, createMaterial(`#16171c`, 0.8), ne.x, 5.7, ne.z);
  re.rotation.y = ql;
  o.add(re);
  let ie = boxMesh(2, 1.4, 1.5, createMaterial(`#e3604b`, 0.45), ne.x, 5.8, ne.z);
  ie.rotation.y = ql;
  o.add(ie);
  o.userData.slider = ie;
  o.userData.sliderAt = ne;
  o.userData.sliderDir = ee;
  o.userData.lamp = m;
  let ae = supplyLeadPoints(n);
  for (let [e, t] of i
    ? [
        [`red`, `#d64a3a`],
        [`black`, `#2a2d38`],
      ]
    : []) {
    let n = new Mesh(new CylinderGeometry(0.9, 1.15, Gl, 14), createMaterial(t, 0.45));
    n.position.copy(ae[e].at).setY(6.9);
    o.add(n);
  }
  let oe =
    r === `ac`
      ? `${t} V of alternating current: it swings from + to − and back, over and over`
      : `a steady ${d}`;
  o.userData.part = {
    name: `Power supply · ${d}`,
    desc: `Gives the circuit ${oe}. Click it to switch the power on or off.`,
    big: true,
  };
  addAnchor(o, s, c * 0.6, s * 0.15);
  setSupplySlider(o, false);
  return o;
}
export function setSupplySlider(e, t) {
  let n = e.userData.slider;
  if (n && e.userData.sliderDir) {
    let r = n.position.y;
    n.position
      .copy(e.userData.sliderAt)
      .addScaledVector(e.userData.sliderDir, t ? 1.2 : -1.2)
      .setY(r);
  } else if (n) {
    n.position.x = e.userData.sliderX + (t ? 1.2 : -1.2);
  }
  let r = e.userData.lamp;
  if (r) {
    r.emissiveIntensity = t ? 1.6 : 0.05;
  }
}
