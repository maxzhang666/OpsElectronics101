import {
  CanvasTexture,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
} from "three";

var Wb = `M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.6l5.24 6.93zm-1.29 19.5h2.04L6.49 3.24H4.3z`;
var Gb = `#bba78a`;
var Kb = `x.com/DilumSanjaya`;
var qb = 900;
var Jb = 0.8;
function Yb() {
  let e = document.createElement(`canvas`);
  let t = e.getContext(`2d`);
  let n = `700 84px "Barlow Semi Condensed", sans-serif`;
  t.font = n;
  t.letterSpacing = `3px`;
  let r = t.measureText(Kb).width;
  e.width = Math.ceil(159 + r + 20);
  e.height = 140;
  t.fillStyle = Gb;
  t.save();
  t.translate(20, 28);
  t.scale(84 / 24, 84 / 24);
  t.fill(new Path2D(Wb));
  t.restore();
  t.fillRect(130, 24, 3, 92);
  t.font = n;
  t.letterSpacing = `3px`;
  t.textBaseline = `middle`;
  t.fillText(Kb, 159, 74);
  let i = new CanvasTexture(e);
  i.colorSpace = SRGBColorSpace;
  i.anisotropy = 8;
  return {
    tex: i,
    aspect: 140 / e.width,
  };
}
export var FloorCredit = class {
  constructor() {
    let { tex: e, aspect: n } = Yb();
    this.aspect = n;
    this.mesh = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({
        map: e,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: 2,
      }),
    );
    this.mesh.layers.set(1);
    this.mesh.renderOrder = -1.5;
    this.mesh.visible = false;
    this.shown = 0;
  }
  get active() {
    return this.mesh.visible;
  }
  place(t, n, r, i) {
    let a = this.mesh;
    a.position.copy(t);
    a.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(n, r, new Vector3().crossVectors(n, r)));
    a.scale.set(i, i * this.aspect, 1);
  }
  show(e) {
    this.shown = e;
    this.mesh.visible = true;
  }
  hide() {
    this.mesh.visible = false;
    this.mesh.material.opacity = 0;
  }
  update(e) {
    if (!this.mesh.visible) {
      return false;
    }
    let t = Math.max(0, Math.min(1, (e - this.shown) / qb));
    let n = Jb * t * t * (3 - t * 2);
    return n !== this.mesh.material.opacity && ((this.mesh.material.opacity = n), true);
  }
};
