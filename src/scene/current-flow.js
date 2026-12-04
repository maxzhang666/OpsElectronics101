import {
  CapsuleGeometry,
  Color,
  CurvePath,
  InstancedMesh,
  LineCurve3,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";

var Ed = [`dashes`, `comets`, `stream`, `pulse`, `glow`, `inked`, `chevrons`, `dots`];
var Dd = {
  gold: `#ffc93c`,
  amber: `#ff9f1c`,
  orange: `#ff7a1a`,
  teal: `#17b3b0`,
  blue: `#3d8bff`,
  violet: `#8a63ff`,
  red: `#ff4d3d`,
  white: `#ffffff`,
};
var Od = typeof location > `u` ? new URLSearchParams() : new URLSearchParams(location.search);
var kd = (Od.get(`flow`) ?? ``).toLowerCase();
var Ad = Ed.includes(kd) ? kd : `dashes`;
var jd = (Od.get(`flowColor`) ?? Od.get(`flowcolor`) ?? ``).toLowerCase();
var Md = {
  arrows: `amber`,
  comets: `orange`,
  stream: `orange`,
  pulse: `orange`,
  glow: `orange`,
  inked: `gold`,
  dashes: `gold`,
  chevrons: `amber`,
  dots: `gold`,
};
var defaultFlowOptions = {
  style: Ad,
  color: Dd[jd] ?? (/^[0-9a-f]{6}$/.test(jd) ? `#${jd}` : Dd[Md[Ad]]),
};
export function Pd(e) {
  if (e <= 1e-7) {
    return 0;
  } else {
    return 1 + Math.sqrt(Math.min(e, 0.03) / 0.02) * 14;
  }
}
var Fd = (e) => Math.min(1, 0.7 + Math.sqrt(Math.min(e, 0.02) / 0.02) * 0.3);
var CurrentPath = class {
  constructor(e) {
    this.pts = [];
    for (let t of e) {
      if (!this.pts.length || this.pts[this.pts.length - 1].distanceToSquared(t) > 0.000001) {
        this.pts.push(t);
      }
    }
    this.at = [0];
    for (let e = 1; e < this.pts.length; e++) {
      this.at.push(this.at[e - 1] + this.pts[e].distanceTo(this.pts[e - 1]));
    }
    this.length = this.at[this.at.length - 1];
    this.seg = 0;
  }
  point(e, t) {
    let n = this.at;
    for (e < n[this.seg] && (this.seg = 0); this.seg < n.length - 2 && n[this.seg + 1] < e;) {
      this.seg++;
    }
    let r = this.seg;
    let i = (e - n[r]) / (n[r + 1] - n[r] || 1);
    return t.lerpVectors(this.pts[r], this.pts[r + 1], Math.min(1, Math.max(0, i)));
  }
  curve() {
    let e = new CurvePath();
    for (let t = 1; t < this.pts.length; t++) {
      e.add(new LineCurve3(this.pts[t - 1], this.pts[t]));
    }
    return e;
  }
};
var Ld = (e) =>
  e
    .map((e) => ({
      current: e.current,
      path: new CurrentPath(e.points),
    }))
    .filter((e) => e.path.length >= 1);
var Rd = {
  stream: 0,
  comets: 1,
  pulse: 2,
  glow: 3,
};
var zd = 1260;
var Bd = `
  uniform float uLen;
  varying float vS;
  varying vec3 vN;
  void main() {
    vS = uv.x * uLen;
    vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
var Vd = `
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uOffset;
  uniform float uDir;
  uniform float uAlpha;
  uniform float uMode;
  varying float vS;
  varying vec3 vN;
  void main() {
    // the camera is orthographic: the middle of the tube faces it, the
    // edges fade, so it reads as a line of light rather than a pipe
    float facing = abs(normalize(vN).z);
    float core = smoothstep(0.15, 1.0, facing);
    float p = vS - uOffset;
    // k: how much light; hot: where it is so bright it goes pale
    float k;
    float hot;
    if (uMode < 0.5) {
      // stream: soft bands of light flowing along
      float x = fract(p / 7.0);
      float b = pow(0.5 + 0.5 * cos(6.28318 * x), 2.0);
      k = 0.32 + 0.9 * b;
      hot = smoothstep(0.75, 1.0, b);
    } else if (uMode < 1.5) {
      // comets: a bright head and a tail fading behind it
      float x = fract(p / 18.0);
      if (uDir < 0.0) x = 1.0 - x;
      k = smoothstep(0.45, 0.93, x) * (1.0 - smoothstep(0.985, 1.0, x)) * 1.2;
      hot = smoothstep(0.88, 0.97, x) * (1.0 - smoothstep(0.985, 1.0, x));
    } else if (uMode < 2.5) {
      // pulse: one wave at a time, over a faint glow
      float x = fract(p / 90.0) - 0.5;
      float g = exp(-(x * x) * 8100.0 / 50.0);
      k = 0.24 + 1.1 * g;
      hot = smoothstep(0.5, 1.0, g);
    } else {
      // glow: an even neon glow, shimmering slowly
      float w = 0.5 + 0.5 * sin(6.28318 * p / 30.0);
      k = 0.78 + 0.3 * w;
      hot = 0.25 * w;
    }
    float glow = clamp(k, 0.0, 1.0);
    // saturated colour, paling only where it is hottest: on the
    // paper-coloured bench light has to be colour, not white
    vec3 col = mix(uColor, uCore, hot * core * 0.85);
    float a = uAlpha * smoothstep(0.03, 0.4, glow) * (0.8 + 0.2 * core);
    if (a < 0.01) discard;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;
var ShaderCurrentFlow = class {
  constructor(e, t, n, r) {
    this.scene = e;
    let i = new Color(r);
    let a = i.clone().lerp(new Color(`#fff6d6`), 0.75);
    let o = n === `glow` ? 0.9 : n === `stream` ? 0.85 : 0.8;
    this.items = Ld(t).map(({ current: t, path: r }) => {
      let s = new TubeGeometry(r.curve(), Math.max(8, Math.ceil(r.length / 0.45)), o, 10, false).translate(
        0,
        0.3,
        0,
      );
      let c = new ShaderMaterial({
        vertexShader: Bd,
        fragmentShader: Vd,
        uniforms: {
          uLen: {
            value: r.length,
          },
          uColor: {
            value: i,
          },
          uCore: {
            value: a,
          },
          uOffset: {
            value: Math.random() * zd,
          },
          uDir: {
            value: 1,
          },
          uAlpha: {
            value: 0,
          },
          uMode: {
            value: Rd[n],
          },
        },
        transparent: true,
        depthWrite: false,
      });
      let l = new Mesh(s, c);
      l.layers.set(1);
      l.renderOrder = 3;
      l.frustumCulled = false;
      l.visible = false;
      e.add(l);
      return {
        current: t,
        mesh: l,
        mat: c,
      };
    });
    this.fade = 0;
  }
  update(e, t, n) {
    this.fade = Math.min(1, this.fade + e / 400);
    for (let r of this.items) {
      let i = t?.[r.current] ?? 0;
      let a = Math.sign(i) * Pd(Math.abs(i));
      r.mesh.visible = n && a !== 0;
      if (!r.mesh.visible) {
        continue;
      }
      let o = r.mat.uniforms;
      o.uOffset.value = (((o.uOffset.value + (a * e) / 1000) % zd) + zd) % zd;
      o.uDir.value = Math.sign(a);
      o.uAlpha.value = this.fade * Fd(Math.abs(i));
    }
  }
  dispose() {
    for (let e of this.items) {
      this.scene.remove(e.mesh);
      e.mesh.geometry.dispose();
      e.mat.dispose();
    }
  }
};
function Ud() {
  let e = new Shape();
  let t = [
    [-1.1, 1.25],
    [-0.25, 1.25],
    [0.95, 0],
    [-0.25, -1.25],
    [-1.1, -1.25],
    [0.1, 0],
  ];
  e.moveTo(...t[0]);
  for (let n of t.slice(1)) {
    e.lineTo(...n);
  }
  e.closePath();
  return new ShapeGeometry(e);
}
function Wd(e) {
  let t = new Shape();
  let n = [
    [0.85, 0],
    [-0.75, 0.68],
    [-0.4, 0],
    [-0.75, -0.68],
  ].map(([t, n]) => [t * e, n * e]);
  t.moveTo(...n[0]);
  for (let e of n.slice(1)) {
    t.lineTo(...e);
  }
  t.closePath();
  return new ShapeGeometry(t);
}
var Gd = {
  dots: {
    spacing: 4.2,
    geometry: () => new SphereGeometry(0.95, 10, 8),
    turn: false,
  },
  dashes: {
    spacing: 5.2,
    geometry: () => new CapsuleGeometry(0.3, 2.3, 4, 10).rotateZ(-Math.PI / 2),
    turn: true,
    lift: 0.38,
  },
  chevrons: {
    spacing: 6,
    geometry: Ud,
    turn: true,
    face: true,
  },
  arrows: {
    spacing: 8,
    geometry: () => Wd(1),
    turn: true,
    flat: true,
    lift: 0.5,
    route: 0.2,
    flatInk: () => Wd(1.45).translate(-0.05, 0, -0.1),
  },
  inked: {
    spacing: 5.6,
    geometry: () => new CapsuleGeometry(0.5, 2, 4, 10).rotateZ(-Math.PI / 2),
    turn: true,
    outline: [1.17, 1.6, 1.6],
  },
};
var InstancedCurrentFlow = class {
  constructor(n, r, i, a, o) {
    this.scene = n;
    this.camera = o;
    this.kind = Gd[i];
    this.geo = this.kind.geometry();
    this.mat = new MeshBasicMaterial({
      color: a,
      transparent: true,
      opacity: 0.95,
      side: 2,
      depthWrite: i !== `chevrons` && i !== `arrows`,
    });
    if (this.kind.outline) {
      this.inkGeo = this.geo.clone().scale(...this.kind.outline);
      this.inkMat = new MeshBasicMaterial({
        color: `#1d2438`,
        side: 1,
        transparent: true,
      });
    } else if (this.kind.flatInk) {
      this.inkGeo = this.kind.flatInk();
      this.inkMat = new MeshBasicMaterial({
        color: `#1d2438`,
        side: 2,
      });
    }
    let s = (e, t, r, i) => {
      let a = new InstancedMesh(e, t, r);
      a.layers.set(1);
      a.frustumCulled = false;
      a.renderOrder = i;
      a.visible = false;
      n.add(a);
      return a;
    };
    if (this.kind.route) {
      this.routeMat = new MeshBasicMaterial({
        color: a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
    }
    this.items = Ld(r).map(({ current: e, path: t }) => {
      let r = Math.max(1, Math.floor(t.length / this.kind.spacing));
      let i = s(this.geo, this.mat, r, 3);
      let a = this.inkGeo ? s(this.inkGeo, this.inkMat, r, 2) : null;
      let o = null;
      if (this.kind.route) {
        let e = new TubeGeometry(
          t.curve(),
          Math.max(8, Math.ceil(t.length / 0.6)),
          this.kind.route,
          6,
          false,
        ).translate(0, (this.kind.lift ?? 0) - 0.2, 0);
        o = new Mesh(e, this.routeMat);
        o.layers.set(1);
        o.frustumCulled = false;
        o.renderOrder = 2;
        o.visible = false;
        n.add(o);
      }
      return {
        current: e,
        path: t,
        mesh: i,
        ink: a,
        route: o,
        count: r,
        offset: 0,
      };
    });
    this.m = new Matrix4();
    this.p = new Vector3();
    this.a = new Vector3();
    this.b = new Vector3();
    this.x = new Vector3();
    this.y = new Vector3();
    this.z = new Vector3();
    this.view = new Vector3(0, 0, 1);
    this.upward = new Vector3(0, 1, 0);
    this.fade = 0;
  }
  update(e, t, n) {
    this.fade = Math.min(1, this.fade + e / 400);
    this.mat.opacity = (this.kind.outline || this.kind.flatInk ? 1 : 0.95) * this.fade;
    if (this.inkMat?.transparent) {
      this.inkMat.opacity = this.fade;
    }
    if (this.routeMat) {
      this.routeMat.opacity = this.fade * 0.75;
    }
    if (this.camera) {
      this.camera.getWorldDirection(this.view).negate();
    }
    for (let r of this.items) {
      let i = t?.[r.current] ?? 0;
      let a = Math.sign(i) * Pd(Math.abs(i));
      r.mesh.visible = n && a !== 0;
      if (r.ink) {
        r.ink.visible = r.mesh.visible;
      }
      if (r.route) {
        r.route.visible = r.mesh.visible;
      }
      if (!r.mesh.visible) {
        continue;
      }
      let o = r.path.length / r.count;
      r.offset = (((r.offset + (a * e) / 1000) % o) + o) % o;
      r.path.seg = 0;
      for (let e = 0; e < r.count; e++) {
        let t = r.offset + e * o;
        if (!this.kind.turn) {
          r.path.point(t, this.p);
          this.m.makeTranslation(this.p.x, this.p.y, this.p.z);
        } else {
          r.path.point(Math.max(0, t - 0.5), this.a);
          r.path.point(t + 0.5, this.b);
          r.path.point(t, this.p);
          this.p.y += this.kind.lift ?? 0;
          this.x.subVectors(this.b, this.a);
          if (this.x.lengthSq() < 1e-8) {
            this.x.set(1, 0, 0);
          }
          this.x.normalize().multiplyScalar(Math.sign(a));
          let e = this.kind.flat && Math.abs(this.x.y) < 0.6 ? this.upward : this.view;
          this.z.copy(e).addScaledVector(this.x, -e.dot(this.x));
          if (this.z.lengthSq() < 0.000001) {
            this.z.set(0, 1, 0).addScaledVector(this.x, -this.x.y);
          }
          this.z.normalize();
          this.y.crossVectors(this.z, this.x);
          this.m.makeBasis(this.x, this.y, this.z).setPosition(this.p);
        }
        r.mesh.setMatrixAt(e, this.m);
        r.ink?.setMatrixAt(e, this.m);
      }
      r.mesh.instanceMatrix.needsUpdate = true;
      if (r.ink) {
        r.ink.instanceMatrix.needsUpdate = true;
      }
    }
  }
  dispose() {
    for (let e of this.items) {
      this.scene.remove(e.mesh);
      e.mesh.dispose();
      if (e.ink) {
        this.scene.remove(e.ink);
        e.ink.dispose();
      }
      if (e.route) {
        this.scene.remove(e.route);
        e.route.geometry.dispose();
      }
    }
    this.routeMat?.dispose();
    this.geo.dispose();
    this.mat.dispose();
    this.inkGeo?.dispose();
    this.inkMat?.dispose();
  }
};
export function createCurrentFlow(e, t, { camera: n, style: r, color: i } = {}) {
  if (!r) {
    r = defaultFlowOptions.style;
    i ??= defaultFlowOptions.color;
  }
  i ??= Dd[Md[r]] ?? defaultFlowOptions.color;
  if (Rd[r] === undefined) {
    return new InstancedCurrentFlow(e, t, r, i, n);
  } else {
    return new ShaderCurrentFlow(e, t, r, i);
  }
}
