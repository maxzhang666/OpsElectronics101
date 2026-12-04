import { CylinderGeometry, Group, Mesh, PlaneGeometry, TorusGeometry } from "three";
import { addAnchor, boxMesh, createCanvasTexture, createMaterial } from "../primitives.js";
import { lu, uu } from "./multimeter.js";

var Nu = 7.25;
var Pu = 50.5;
var Fu = {
  length: 58,
  wall: 11,
};
var Iu = 15.2;
var Lu = {};
function Ru(e) {
  let t = e ? `plus` : `minus`;
  let n = e ? 0.86 : 0.14;
  let r = e ? -Math.PI / 2 : Math.PI / 2;
  Lu[t] ??= createCanvasTexture(512, 256, (e, t, i) => {
    e.fillStyle = `#23262f`;
    e.fillRect(0, 0, t, i);
    e.fillStyle = `#ef8a32`;
    e.fillRect(0, 0, t, i * 0.34);
    e.fillStyle = `#f6d48a`;
    e.fillRect(0, i * 0.34, t, 5);
    e.save();
    e.translate(t * n, i * 0.64);
    e.rotate(r);
    e.fillStyle = `#f4efe3`;
    e.font = `700 30px "Barlow Semi Condensed", sans-serif`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.fillText(`AA 1.5V`, 0, 0);
    e.restore();
    e.save();
    e.translate(t * n, i * 0.17);
    e.rotate(r);
    e.fillStyle = `#23262f`;
    e.font = `700 34px "Barlow Semi Condensed", sans-serif`;
    e.textAlign = `center`;
    e.textBaseline = `middle`;
    e.fillText(`+`, 0, 0);
    e.restore();
  });
  let i = Lu[t];
  i.userData.shared = true;
  let a = new Group();
  let o = createMaterial(`#d9d6cf`, 0.3, 0.7);
  a.add(
    new Mesh(new CylinderGeometry(Nu, Nu, 48.9, 48), [
      createMaterial(`#ffffff`, 0.45, 0, {
        map: i,
      }),
      o,
      o,
    ]),
  );
  let s = new Mesh(new CylinderGeometry(2.6, 2.6, 1.6, 24), o);
  s.position.y = Pu / 2;
  a.add(s);
  a.rotation.z = e ? lu * -90 : lu * 90;
  return a;
}
function zu(e, t, n) {
  let r = new Group();
  let i = createMaterial(`#cfcac0`, 0.3, 0.7);
  for (let a = 0; a < 3; a++) {
    let o = new Mesh(new TorusGeometry(2.8 - a * 0.5, 0.35, 8, 24), i);
    o.rotation.y = lu * 90;
    o.position.set(e + n * a * 1.1, 8.75, t);
    r.add(o);
  }
  return r;
}
export function Bu() {
  let e = new Group();
  let { length: t, wall: n } = Fu;
  let r = createMaterial(`#2a2c34`, 0.6);
  let i = 1.4;
  e.add(boxMesh(t, 1.5, 31, r));
  e.add(boxMesh(t, n, i, r, 0, 0, 31 / 2 - i / 2));
  e.add(boxMesh(t, n, i, r, 0, 0, -14.8));
  e.add(boxMesh(i, n + 1, 31, r, t / 2 - i / 2, 0, 0));
  e.add(boxMesh(i, n + 1, 31, r, -t / 2 + i / 2, 0, 0));
  let a = createMaterial(`#d4d0c8`, 0.3, 0.7);
  for (let n = 0; n < 2; n++) {
    let o = (n - 1 / 2) * Iu;
    if (n) {
      e.add(boxMesh(t - i * 2, 5, 1.2, r, 0, 1.5, o - Iu / 2));
    }
    let s = (1 - n) % 2 ? -1 : 1;
    let c = Ru(s > 0);
    c.position.set(0, 8.75, o);
    e.add(c);
    e.add(boxMesh(0.5, 9, 9, a, s * (t / 2 - i - 0.3), 4.25, o));
    e.add(zu(-s * (t / 2 - i - 1.8), o, s));
  }
  let o = createCanvasTexture(256, 128, (e, t, n) => {
    e.fillStyle = `#2a2c34`;
    e.fillRect(0, 0, t, n);
    e.fillStyle = `#16171c`;
    e.fillRect(40, 50, t - 80, 46);
    e.fillStyle = `#d9d2c3`;
    e.font = `700 30px "Barlow Semi Condensed", sans-serif`;
    e.textAlign = `center`;
    e.fillText(`OFF`, 62, 36);
    e.fillText(`ON`, t - 62, 36);
  });
  let s = new Mesh(
    new PlaneGeometry(14, 7),
    createMaterial(`#ffffff`, 0.6, 0, {
      map: o,
    }),
  );
  s.position.set(t / 2 - 13, n * 0.55, 15.52);
  e.add(s);
  let c = boxMesh(3.4, 2.8, 1.8, createMaterial(`#e3604b`, 0.45));
  c.position.set(t / 2 - 13, n * 0.55 - 0.5, 15.9);
  e.add(c);
  e.userData.slider = c;
  e.userData.sliderX = t / 2 - 13;
  e.userData.leads = {
    red: uu(t / 2 + 0.2, 7, 4),
    black: uu(t / 2 + 0.2, 7, -4),
  };
  for (let [t, n] of [
    [`#d64a3a`, e.userData.leads.red],
    [`#2a2d38`, e.userData.leads.black],
  ]) {
    let r = new Mesh(new CylinderGeometry(1.3, 1.3, 2.4, 14), createMaterial(t, 0.45));
    r.rotation.z = lu * 90;
    r.position.copy(n).add(uu(-0.6, 0, 0));
    e.add(r);
  }
  e.userData.part = {
    name: `Battery pack · 2 × AA`,
    desc: `Two 1.5 V cells in series make 3 V. Red lead: +. Black lead: −. Click it to switch it on or off.`,
    big: true,
  };
  addAnchor(e, -6, 17, 0);
  c.position.x = e.userData.sliderX - 2.3;
  return e;
}
