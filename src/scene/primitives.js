import {
  BoxGeometry,
  CanvasTexture,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
} from "three";

export var PIN_PITCH = 2.54;
export var createMaterial = (e, t = 0.5, n = 0, r = {}) =>
  new MeshStandardMaterial({
    color: e,
    roughness: t,
    metalness: n,
    ...r,
  });
export function disposeObject(e) {
  e.traverse((e) => {
    if (e.isMesh || e.isSprite || e.isLine) {
      e.geometry?.dispose();
      for (let t of [].concat(e.material)) {
        if (t && !t.userData.shared) {
          if (t.map && !t.map.userData.shared) {
            t.map.dispose();
          }
          t.dispose();
        }
      }
    }
  });
}
export function boxMesh(e, t, n, r, i = 0, a = 0, o = 0) {
  let s = new Mesh(new BoxGeometry(e, t, n), r);
  s.position.set(i, a + t / 2, o);
  return s;
}
export function addAnchor(e, t, n, r) {
  let i = new Object3D();
  i.position.set(t, n, r);
  e.add(i);
  e.userData.anchor = i;
  return i;
}
export function createCanvasTexture(e, t, n) {
  let r = document.createElement(`canvas`);
  r.width = e;
  r.height = t;
  n(r.getContext(`2d`), e, t);
  let i = new CanvasTexture(r);
  i.colorSpace = SRGBColorSpace;
  i.anisotropy = 8;
  return i;
}
var Cc;
export function createGlowSprite(e, t) {
  Cc ??= createCanvasTexture(128, 128, (e) => {
    let t = e.createRadialGradient(64, 64, 2, 64, 64, 63);
    t.addColorStop(0, `rgba(255,255,255,1)`);
    t.addColorStop(0.25, `rgba(255,255,255,0.55)`);
    t.addColorStop(1, `rgba(255,255,255,0)`);
    e.fillStyle = t;
    e.fillRect(0, 0, 128, 128);
  });
  Cc.userData.shared = true;
  let n = new Sprite(
    new SpriteMaterial({
      map: Cc,
      color: e,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  n.scale.set(t, t, 1);
  n.layers.set(1);
  return n;
}
