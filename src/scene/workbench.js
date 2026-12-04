import {
  Box3,
  Color,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  OrthographicCamera,
  PMREMGenerator,
  Plane,
  PlaneGeometry,
  Raycaster,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { __ } from "../breadboard/shared.js";
import { features } from "../features.js";
import { CameraControls } from "./camera-controls.js";
import { FloorCredit } from "./floor-credit.js";
import { OutlineRenderer } from "./outline-renderer.js";
import { disposeObject } from "./primitives.js";
import { resolveScene } from "./resolve-experiment.js";
import { createSimulation } from "./simulation.js";
import { Tweens, easings } from "./tweens.js";
import { viewPresets } from "./view-presets.js";

var Zb = 1;
var Qb = -4;
var $b = Math.PI / 180;
var ex = 500;
var tx = 10;
var nx = {
  azimuth: $b * 36,
  elevation: $b * 43,
};
var rx = {
  elevation: $b * 89.5,
  zoom: 0.8,
};
var ix = new Box3();
function ax(e, t = new Box3()) {
  t.makeEmpty();
  e.updateWorldMatrix(true, true);
  e.traverse((e) => {
    if (e.isMesh && e.layers.isEnabled(0)) {
      if (!e.geometry.boundingBox) {
        e.geometry.computeBoundingBox();
      }
      t.union(ix.copy(e.geometry.boundingBox).applyMatrix4(e.matrixWorld));
    }
  });
  return t;
}
var ox = (e = []) =>
  e
    .map(
      (e) =>
        `${e.current}:${e.points.length}:${e.points[0]?.x.toFixed(2)}:${e.points[e.points.length - 1]?.z.toFixed(2)}`,
    )
    .join(`|`);
var sx = (e = [0, 0, 0], t = [0, 0, 0]) =>
  [0, 1, 2].every((n) => Math.abs((e[n] ?? 0) - (t[n] ?? 0)) < 0.0001) && (e[3] ?? `XYZ`) === (t[3] ?? `XYZ`);
var cx = 6;
var lx = new Vector3();
function ux(e, t = new Box3()) {
  let n = e.scale.clone();
  e.scale.set(1, 1, 1);
  ax(e, t);
  e.scale.copy(n);
  e.updateWorldMatrix(true, true);
  return t;
}
function dx() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      color: {
        value: new Color(`#d9c7ae`),
      },
      cell: {
        value: 9,
      },
      center: {
        value: new Vector2(),
      },
      inner: {
        value: 38,
      },
      outer: {
        value: 84,
      },
      strength: {
        value: 0.9,
      },
    },
    vertexShader: `
      varying vec2 vPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPos = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      uniform float cell;
      uniform vec2 center;
      uniform float inner;
      uniform float outer;
      uniform float strength;
      varying vec2 vPos;
      void main() {
        vec2 g = abs(fract(vPos / cell - 0.5) - 0.5) / fwidth(vPos / cell);
        float line = 1.0 - min(min(g.x, g.y), 1.0);
        vec2 q = (vPos - center) / vec2(1.25, 1.0);
        float fade = 1.0 - smoothstep(inner, outer, length(q));
        float a = line * fade * strength;
        gl_FragColor = vec4(color, a);
        #include <colorspace_fragment>
      }
    `,
  });
}
function fx(e) {
  let t = [...e].sort((e, t) => e[0] - t[0] || e[1] - t[1]);
  let n = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
  let r = [];
  for (let e of t) {
    while (r.length >= 2 && n(r[r.length - 2], r[r.length - 1], e) <= 0) {
      r.pop();
    }
    r.push(e);
  }
  let i = [];
  for (let e = t.length - 1; e >= 0; e--) {
    let r = t[e];
    while (i.length >= 2 && n(i[i.length - 2], i[i.length - 1], r) <= 0) {
      i.pop();
    }
    i.push(r);
  }
  return r.slice(0, -1).concat(i.slice(0, -1));
}
function px(e, t, n = 0) {
  for (let r of [e, t]) {
    for (let i = 0; i < r.length; i++) {
      let [a, o] = r[i];
      let [s, c] = r[(i + 1) % r.length];
      let l = c - o;
      let u = a - s;
      let d = Math.hypot(l, u) || 1;
      let f = Infinity;
      let p = -Infinity;
      let m = Infinity;
      let h = -Infinity;
      for (let [t, n] of e) {
        let e = (t * l + n * u) / d;
        f = Math.min(f, e);
        p = Math.max(p, e);
      }
      for (let [e, n] of t) {
        let t = (e * l + n * u) / d;
        m = Math.min(m, t);
        h = Math.max(h, t);
      }
      if (p + n < m || h + n < f) {
        return false;
      }
    }
  }
  return true;
}
export var Workbench = class {
  constructor(t, n, r = {}) {
    this.canvas = t;
    this.el = n;
    this.hooks = r;
    this.renderer = new WebGLRenderer({
      canvas: t,
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: `high-performance`,
    });
    this.renderer.setClearColor(0, 0);
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = 3;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.scene = new Scene();
    this.camera = new OrthographicCamera(-1, 1, 1, -1, 1, 900);
    this.composer = new OutlineRenderer(this.renderer, {
      lineColor: `#141a2c`,
      thickness: 1.3,
    });
    let i = new PMREMGenerator(this.renderer);
    this.scene.environment = i.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.4;
    i.dispose();
    this.setupLights();
    this.setupGround();
    this.mark = new FloorCredit();
    this.scene.add(this.mark.mesh);
    this.markAz = null;
    this.markToken = 0;
    this.markCheck = 0;
    this.tweens = new Tweens();
    this.size = {
      w: 1,
      h: 1,
      cx: 0,
      cy: 0,
    };
    this.parts = new Map();
    this.holes = new Map();
    this.flows = [];
    this.tmp = new Vector3();
    this.raycaster = new Raycaster();
    this.raycaster.layers.set(0);
    this.ndc = new Vector2();
    this.hovered = null;
    this.pointer = null;
    this.dirty = true;
    this.shadowDirty = true;
    this.autoRotate = false;
    this.lastInput = performance.now();
    this.sim = null;
    this.powered = false;
    this.readoutState = null;
    this.chartRoom = false;
    this.lessonId = `resistor`;
    this.top = false;
    this.values = {};
    this.inputs = {};
    this.selection = null;
    this.controls = new CameraControls(n, {
      tweens: this.tweens,
      toStage: r.toStage,
      getSize: () => this.size,
      onChange: () => this.touch(),
      onClick: (e) => this.click(e),
      onDragState: (e) => {
        this.dragging = e;
        n.dataset.drag = e ?? ``;
        if (e) {
          this.setHovered(null);
        }
      },
      onGrab: (e) => this.grab(e),
    });
    this.setupSelectionRing();
    this.controls.view.azimuth = nx.azimuth;
    this.controls.view.elevation = nx.elevation;
    n.addEventListener(`pointermove`, (e) => {
      this.pointer = {
        x: e.clientX,
        y: e.clientY,
        target: e.target,
      };
    });
    n.addEventListener(`pointerleave`, () => {
      this.pointer = null;
      this.setHovered(null);
    });
    this.loop = this.loop.bind(this);
    this.onScreen = true;
    if (typeof IntersectionObserver == `function`) {
      new IntersectionObserver(([e]) => {
        this.onScreen = e.isIntersecting;
        if (this.onScreen) {
          this.dirty = true;
        }
      }).observe(t);
    }
    requestAnimationFrame(this.loop);
  }
  setupLights() {
    this.scene.add(new HemisphereLight(`#fffaf3`, `#c2ae90`, 0.5));
    let e = new DirectionalLight(`#fff6ea`, 1.2);
    e.position.set(-55, 100, 62);
    this.scene.add(e);
    let t = new DirectionalLight(`#ffffff`, 0.001);
    t.position.set(70, 104, -34);
    t.target.position.set(30, 0, 0);
    t.castShadow = true;
    t.shadow.mapSize.set(2048, 2048);
    let n = t.shadow.camera;
    n.left = -120;
    n.right = 120;
    n.top = 120;
    n.bottom = -120;
    n.near = 20;
    n.far = 300;
    t.shadow.radius = 11;
    t.shadow.blurSamples = 20;
    t.shadow.bias = -0.0004;
    this.scene.add(t);
    this.scene.add(t.target);
  }
  setupGround() {
    let e = new Mesh(
      new PlaneGeometry(900, 900),
      new ShadowMaterial({
        color: `#7a5532`,
        opacity: 0.32,
        depthWrite: false,
      }),
    );
    e.rotation.x = -Math.PI / 2;
    e.position.y = Qb;
    e.receiveShadow = true;
    e.layers.set(Zb);
    e.renderOrder = -1;
    this.scene.add(e);
    this.grid = new Mesh(new PlaneGeometry(900, 900), dx());
    this.grid.rotation.x = -Math.PI / 2;
    this.grid.position.y = -4.01;
    this.grid.layers.set(Zb);
    this.grid.renderOrder = -2;
    this.scene.add(this.grid);
  }
  get view() {
    return this.controls.view;
  }
  homeView(t = this.lessonId, n = this.values) {
    let r = this.savedView?.(t, n);
    if (r) {
      return r;
    }
    let i = viewPresets[t] ?? viewPresets.bench;
    let a = this.top ? rx.elevation : nx.elevation;
    let o = this.top ? rx.zoom : 1;
    let s = {
      target: i.target,
      zoom: i.zoom * o,
      azimuth: nx.azimuth,
      elevation: a,
    };
    if (!this.frame || !i.frame) {
      return s;
    }
    let c = i.frameFor?.(n ?? {}, this.chartRoom) ?? i.frame;
    let l = this.controls.fit;
    let { scale: u, fx: d, fy: f } = this.fitFrame(c);
    let p = Math.min(22, Math.max(3.2, (u / l) * o));
    let m = new Vector3(Math.cos(nx.azimuth), 0, -Math.sin(nx.azimuth));
    let h = new Vector3(-Math.sin(nx.azimuth), 0, -Math.cos(nx.azimuth));
    let ee = new Vector3(...i.target).addScaledVector(m, d).addScaledVector(h, -f / Math.sin(nx.elevation));
    return {
      ...s,
      target: ee.toArray(),
      zoom: p,
    };
  }
  fitFrame(e) {
    let [t, n, r, i] = e;
    let a = this.frame;
    let o = {
      scale: Math.min(a.w / r, a.h / i),
      fx: t,
      fy: n,
    };
    let s = e.hull;
    if (!s?.length) {
      return o;
    }
    let { w: c, h: l, cx: u, cy: d } = this.size;
    let f = `${t}|${n}|${r}|${i}|${c}|${l}|${u}|${d}|${this.keepClearKey ?? ``}`;
    this.fits ??= new Map();
    if (this.fits.has(f)) {
      return this.fits.get(f);
    }
    let p = Infinity;
    let m = -Infinity;
    let h = Infinity;
    let ee = -Infinity;
    for (let [e, t] of s) {
      p = Math.min(p, e);
      m = Math.max(m, e);
      h = Math.min(h, t);
      ee = Math.max(ee, t);
    }
    let te = (this.keepClear ?? []).map((e) => [
      [e.x0, e.y0],
      [e.x1, e.y0],
      [e.x1, e.y1],
      [e.x0, e.y1],
    ]);
    let ne = (e) => {
      let t = 14 - p * e;
      let n = c - 14 - m * e;
      let r = 14 - h * e;
      let i = l - 14 - ee * e;
      if (t > n || r > i) {
        return null;
      }
      let a = (t + n) / 2;
      let o = (r + i) / 2;
      let u = [];
      for (let e = 0; e <= 10; e++) {
        for (let a = 0; a <= 10; a++) {
          u.push([t + ((n - t) * e) / 10, r + ((i - r) * a) / 10]);
        }
      }
      u.sort((e, t) => Math.hypot(e[0] - a, e[1] - o) - Math.hypot(t[0] - a, t[1] - o));
      for (let [t, n] of u) {
        let r = s.map(([r, i]) => [t + r * e, n + i * e]);
        if (!te.some((e) => px(r, e, 10))) {
          return [t, n];
        }
      }
      return null;
    };
    let g = o;
    let re = Math.min((c - 28) / (m - p), (l - 28) / (ee - h));
    for (let e = re; e > re * 0.4; e *= 0.97) {
      if (!ne(e)) {
        continue;
      }
      let t = e * 0.96;
      let [n, r] = ne(t) ?? ne(e);
      g = {
        scale: t,
        fx: (u - n) / t,
        fy: (d - r) / t,
      };
      break;
    }
    this.fits.set(f, g);
    return g;
  }
  setTopView(e) {
    if (e === this.top) {
      return;
    }
    this.top = e;
    let t = this.view;
    let n = Math.min(22, Math.max(3.2, t.zoom * (e ? rx.zoom : 1 / rx.zoom)));
    this.markCheck = performance.now() + 1200;
    this.markForce = true;
    this.controls.animateTo(
      {
        elevation: e ? rx.elevation : nx.elevation,
        zoom: n,
      },
      {
        duration: 900,
      },
    );
  }
  isHome() {
    return this.controls.isNear(this.homeView());
  }
  headingHome() {
    return this.controls.isNear(this.homeView(), this.controls.destination);
  }
  resetView(e = 1100) {
    return this.controls.animateTo(this.homeView(), {
      duration: e,
    });
  }
  touch() {
    this.dirty = true;
    this.lastInput = performance.now();
  }
  resize(e, t, n, r, i, a = 1, o = null) {
    this.size = {
      w: e,
      h: t,
      cx: n,
      cy: r,
    };
    this.controls.fit = a;
    this.frame = o;
    this.markCheck = performance.now() + 300;
    this.markForce = true;
    this.renderer.setPixelRatio(i);
    this.renderer.setSize(e, t, false);
    this.composer.setSize(e, t, i);
    this.dirty = true;
    this.render();
  }
  placeCamera() {
    let { target: e, azimuth: t, elevation: n } = this.view;
    let r = this.view.zoom * this.controls.fit;
    let { w: i, h: a, cx: o, cy: s } = this.size;
    let c = this.camera;
    c.left = -o / r;
    c.right = (i - o) / r;
    c.top = s / r;
    c.bottom = -(a - s) / r;
    c.updateProjectionMatrix();
    c.position.set(
      e.x + Math.sin(t) * Math.cos(n) * 320,
      e.y + Math.sin(n) * 320,
      e.z + Math.cos(t) * Math.cos(n) * 320,
    );
    c.lookAt(e);
    c.updateMatrixWorld();
    let l = this.grid.material.uniforms;
    l.center.value.set(e.x, e.z);
    let u = 8.4 / r;
    l.inner.value = u * 38;
    l.outer.value = u * 84;
  }
  anchor(e) {
    if (e.startsWith(`part:`)) {
      return this.parts.get(e.slice(5))?.group.userData.anchor ?? null;
    }
    if (e.startsWith(`hole:`)) {
      if (!this.parts.has(`breadboard`)) {
        return null;
      }
      if (!this.holes.has(e)) {
        let [t, n] = e.slice(5).split(`:`);
        let r = new Object3D();
        r.position.copy(__(Number(t), n));
        this.scene.add(r);
        this.holes.set(e, r);
      }
      return this.holes.get(e);
    }
    return null;
  }
  project(e) {
    e.getWorldPosition(this.tmp);
    return this.projectPoint(this.tmp);
  }
  projectPoint(e) {
    let t = this.tmp.copy(e).project(this.camera);
    return [(t.x * 0.5 + 0.5) * this.size.w, (-t.y * 0.5 + 0.5) * this.size.h];
  }
  partKey(e) {
    return e.key ?? e.id;
  }
  setLesson(e, { instant: t = false, values: n = {}, live: r = false } = {}) {
    this.powered = false;
    this.stopSim();
    this.live = r;
    this.select(null);
    this.mark.hide();
    this.markAz = null;
    this.setHovered(null);
    this.hooks.onHover?.(null, null);
    this.lessonId = e;
    this.values = n;
    this.viewValues = {
      ...n,
    };
    this.inputs = {};
    let { specs: i, flows: a, power: o, flowStyle: s, flowColor: c } = resolveScene(e, n);
    this.flows = a;
    this.power = o;
    this.flowStyle = s;
    this.flowColor = c;
    let l = new Map(i.map((e) => [e.id, e]));
    let u = +!t;
    for (let [e, t] of [...this.parts]) {
      let n = l.get(e);
      if (!n || this.partKey(n) !== this.partKey(t.spec)) {
        this.parts.delete(e);
        this.exitPart(t, u);
      }
    }
    let d = 0;
    let f = 0;
    let p = 0;
    for (let e of i) {
      let t = this.parts.get(e.id);
      if (t) {
        this.movePart(t, e, u);
        e.apply?.(t.group, this.values);
        continue;
      }
      let n = this.buildPart(e);
      let r = e.wire ? 650 + f++ * 140 : 220 + d++ * 130;
      p = Math.max(p, r + (e.wire ? 700 : 750));
      this.enterPart(n, r * u, u);
    }
    this.shadowDirty = true;
    this.dirty = true;
    if (r) {
      this.sim = this.circuit(true);
    }
    let m = ++this.markToken;
    if (t) {
      this.controls.jumpTo(this.homeView());
      this.tweens.update(performance.now() + 1000000);
      this.markCheck = performance.now() + ex;
      this.markForce = true;
      return Promise.resolve();
    } else {
      this.controls.animateTo(this.homeView(), {
        duration: 1300,
      });
      return this.tweens.wait(Math.max(p, 1300)).then(() => {
        if (m === this.markToken) {
          this.placeMark();
        }
      });
    }
  }
  relabel() {
    if (!this.lessonId) {
      return;
    }
    let e = this.controls.view;
    let t = {
      target: e.target.toArray(),
      azimuth: e.azimuth,
      elevation: e.elevation,
      zoom: e.zoom,
    };
    for (let [e, t] of [...this.parts]) {
      this.parts.delete(e);
      if (this.hovered === t.group) {
        this.setHovered(null);
      }
      this.scene.remove(t.group);
      disposeObject(t.group);
    }
    this.setLesson(this.lessonId, {
      instant: true,
      values: this.values,
      live: this.live,
    });
    this.controls.jumpTo(t);
  }
  buildPart(e) {
    let t = e.build();
    if (e.at) {
      t.position.copy(e.at);
    }
    if (e.rot) {
      t.rotation.set(...e.rot);
    }
    t.userData.baseY = t.position.y;
    t.traverse((e) => {
      if (e.isMesh) {
        e.castShadow = true;
      }
    });
    e.apply?.(t, this.values);
    let n = {
      group: t,
      spec: e,
    };
    this.parts.set(e.id, n);
    this.scene.add(t);
    return n;
  }
  updateParams(e) {
    let t =
      viewPresets[this.lessonId]?.frameFor &&
      this.viewValues &&
      this.controls.isNear(this.homeView(this.lessonId, this.viewValues), this.controls.destination);
    this.viewValues = {
      ...e,
    };
    this.values = e;
    if (t && !this.headingHome()) {
      this.controls.animateTo(this.homeView(), {
        duration: 1100,
      });
    }
    let { specs: n, flows: r } = resolveScene(this.lessonId, e);
    let i = new Set(n.map((e) => e.id));
    for (let [e, t] of [...this.parts]) {
      if (!i.has(e)) {
        this.parts.delete(e);
        this.exitPart(t, 0.6);
      }
    }
    if (ox(r) !== ox(this.flows)) {
      this.sim?.setFlows?.(r);
    }
    this.flows = r;
    for (let t of n) {
      let n = this.parts.get(t.id);
      if (!n) {
        this.enterPart(this.buildPart(t), 60, 0.6, {
          drop: 14,
        });
        continue;
      }
      if (t.key !== n.spec.key) {
        this.exitPart(n, 0.55);
        let e = this.buildPart(t);
        this.enterPart(e, 120, 0.7, {
          drop: 14,
        });
        if (this.selection?.id === t.id) {
          this.selection.group = e.group;
        }
        continue;
      }
      let r = n.group;
      let i = n.moving ? n.goal : r.position;
      let a = t.at && Math.hypot(t.at.x - i.x, t.at.z - i.z) > 1;
      if (!sx(t.rot, n.spec.rot) || a) {
        this.movePart(n, t, 0.7);
        t.apply?.(r, e);
      } else {
        n.spec = t;
        if (t.at && !n.moving) {
          r.position.x = t.at.x;
          r.position.z = t.at.z;
        }
        t.apply?.(r, e);
      }
    }
    this.shadowDirty = true;
    this.dirty = true;
    this.markCheck = performance.now() + ex;
  }
  applyY(e) {
    let t = e.userData;
    e.position.y = (t.baseY ?? 0) + (t.dropY ?? 0);
  }
  enterPart({ group: e, spec: t }, n, r, { drop: i } = {}) {
    let a = e.userData.wire;
    if (a) {
      let { tube: e, count: t, ends: i } = a;
      e.geometry.setDrawRange(0, 0);
      i.forEach((e) => e.scale.setScalar(0.001));
      this.tweens.add({
        delay: n,
        duration: r * 260 + 1,
        easing: easings.outBack,
        onUpdate: (e) => i[0].scale.setScalar(Math.max(0.001, e)),
      });
      this.tweens.add({
        delay: n + r * 120,
        duration: r * 620 + 1,
        easing: easings.inOutCubic,
        onUpdate: (n) => {
          e.geometry.setDrawRange(0, Math.ceil((n * t) / 48) * 48);
          this.shadowDirty = true;
        },
      });
      this.tweens.add({
        delay: n + r * 700,
        duration: r * 260 + 1,
        easing: easings.outBack,
        onUpdate: (e) => i[1].scale.setScalar(Math.max(0.001, e)),
      });
      return;
    }
    let o = i ?? (t.id === `breadboard` ? 24 : 46);
    e.userData.dropY = o;
    e.scale.setScalar(0.001);
    this.applyY(e);
    this.tweens.add({
      delay: n,
      duration: r * 720 + 1,
      easing: easings.linear,
      onUpdate: (t) => {
        e.userData.dropY = o * (1 - easings.outCubic(t));
        e.scale.setScalar(Math.max(0.001, easings.outBack(Math.min(1, t * 1.15))));
        this.applyY(e);
        this.shadowDirty = true;
      },
    });
  }
  exitPart({ group: e }, t) {
    if (this.hovered === e) {
      this.setHovered(null);
    }
    if (this.selection?.group === e && !this.parts.has(this.selection.id)) {
      this.select(null);
    }
    let n = e.userData.wire;
    let r = () => {
      this.scene.remove(e);
      disposeObject(e);
      this.shadowDirty = true;
    };
    if (n) {
      let { tube: e, count: i, ends: a } = n;
      this.tweens.add({
        duration: t * 380 + 1,
        easing: easings.inCubic,
        onUpdate: (t) => {
          e.geometry.setDrawRange(0, Math.floor(((1 - t) * i) / 48) * 48);
          a.forEach((e) => e.scale.setScalar(Math.max(0.001, 1 - t)));
          this.shadowDirty = true;
        },
        onComplete: r,
      });
      return;
    }
    let i = e.scale.x;
    this.tweens.add({
      delay: t * 60,
      duration: t * 420 + 1,
      easing: easings.linear,
      onUpdate: (t) => {
        e.scale.setScalar(Math.max(0.001, i * (1 - easings.inBack(t))));
        e.userData.dropY = t * 30 * t;
        this.applyY(e);
        this.shadowDirty = true;
      },
      onComplete: r,
    });
  }
  movePart(e, t, n) {
    e.spec = t;
    let r = e.group;
    let i = e.move;
    i?.cancel();
    e.move = null;
    e.moving = false;
    let a = r.position.clone();
    a.y = r.userData.baseY;
    let o = t.at ? t.at.clone() : a.clone();
    let s = new Euler(...(t.rot ?? [0, 0, 0]));
    if (r.rotation.order !== s.order) {
      r.rotation.reorder(s.order);
    }
    let c = r.rotation.clone();
    let l = [`x`, `y`, `z`].some((e) => Math.abs(c[e] - s[e]) > 0.0001);
    if (a.distanceTo(o) < 0.01 && !l) {
      if (i) {
        r.userData.dropY = 0;
        this.applyY(r);
      }
      return;
    }
    e.moving = true;
    e.goal = o;
    let u = t.lift;
    let d = r.userData.dropY ?? 0;
    let f = (e) => e * e * (3 - e * 2);
    let p = (e) => Math.min(1, Math.max(0, e));
    e.move = this.tweens.add({
      delay: n * 120,
      duration: (u ? 1400 : 800) * n + 1,
      easing: easings.inOutCubic,
      onUpdate: (e, t) => {
        let n = u ? f(p((t - 0.3) / 0.4)) : e;
        r.position.lerpVectors(a, o, n);
        r.userData.baseY = r.position.y;
        r.userData.dropY =
          (u ? u * f(p(t / 0.3)) * (1 - f(p((t - 0.7) / 0.3))) : Math.sin(t * Math.PI) * 16) + d * (1 - n);
        r.rotation.set(c.x + (s.x - c.x) * n, c.y + (s.y - c.y) * n, c.z + (s.z - c.z) * n);
        this.applyY(r);
        this.shadowDirty = true;
      },
      onComplete: () => {
        e.moving = false;
        e.move = null;
      },
    });
  }
  pick(e, t) {
    let n = this.canvas.getBoundingClientRect();
    this.ndc.set(((e - n.left) / n.width) * 2 - 1, -((t - n.top) / n.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    let r = [...this.parts.values()].map((e) => e.group);
    let i = this.raycaster.intersectObjects(r, true);
    for (let e of i) {
      let t = e.object;
      let n = null;
      let r = null;
      while (t) {
        if (t.userData.part) {
          n ??= t;
        }
        let e = [...this.parts].find(([, e]) => e.group === t);
        if (e) {
          r = e[0];
          if (t.userData.part) {
            n = t;
          }
          break;
        }
        t = t.parent;
      }
      if (n) {
        return {
          group: n,
          info: n.userData.part,
          point: e.point,
          id: r,
        };
      }
    }
    return null;
  }
  setupSelectionRing() {
    let e = new Group();
    let r = new MeshBasicMaterial({
      color: `#1aa3a1`,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    let i = new Mesh(new RingGeometry(0.93, 1, 72), r);
    let a = new Mesh(new RingGeometry(0.8, 0.84, 72), r.clone());
    a.material.opacity = 0.45;
    for (let t of [i, a]) {
      t.rotation.x = -Math.PI / 2;
      t.layers.set(Zb);
      e.add(t);
    }
    e.visible = false;
    e.renderOrder = -1;
    this.scene.add(e);
    this.ring = e;
  }
  select(e) {
    if (!e) {
      if (this.selection) {
        this.selection = null;
        this.ring.visible = false;
        this.dirty = true;
        this.hooks.onSelect?.(null);
      }
      return;
    }
    let t = typeof e == `string`;
    let n = t ? e : ([...this.parts].find(([, t]) => t.group === e)?.[0] ?? null);
    let r = t ? this.parts.get(n)?.group : e;
    if (r) {
      this.selection = {
        id: n,
        group: r,
      };
      this.ring.visible = this.parts.get(n)?.spec.ring !== false;
      this.placeRing();
      this.dirty = true;
      this.hooks.onSelect?.({
        id: n,
        info: r.userData.part,
        group: r,
      });
    }
  }
  placeRing() {
    let t = this.selection;
    if (!t) {
      return;
    }
    let n = t.group;
    if (t.sizedFor !== n) {
      let r = ux(n);
      if (r.isEmpty()) {
        return;
      }
      let i = n.getWorldPosition(new Vector3());
      t.offset = r.getCenter(new Vector3()).sub(i);
      let a = r.getSize(new Vector3());
      t.radius = Math.max(8, Math.hypot(a.x, a.z) / 2 + 3);
      t.rise = r.max.y - i.y;
      t.sizedFor = n;
      t.seatAt = null;
    }
    let r = n.getWorldPosition(lx).add(t.offset);
    let i = `${r.x.toFixed(1)}|${r.z.toFixed(1)}`;
    if (t.seatAt !== i) {
      t.seat = this.seatBelow(n, r, r.y - t.offset.y + t.rise);
      t.seatAt = i;
    }
    this.ring.position.set(r.x, t.seat + 0.25, r.z);
    this.ring.scale.setScalar(t.radius);
  }
  seatBelow(t, n, r) {
    this.raycaster.set(new Vector3(n.x, r + 40, n.z), new Vector3(0, -1, 0));
    let i = [...this.parts.values()].map((e) => e.group).filter((e) => e !== t);
    let a = (e) => {
      for (let n = e; n; n = n.parent) {
        if (n === t) {
          return true;
        }
      }
      return false;
    };
    let o = this.raycaster.intersectObjects(i, true).find((e) => !a(e.object));
    if (o) {
      return Math.max(Qb, o.point.y);
    } else {
      return Qb;
    }
  }
  revealSelection(e) {
    let t = this.selectionScreen();
    if (!t || !e) {
      return;
    }
    let { w: n, h: r } = this.size;
    let i = r - e;
    if (t[1] > 24 && t[1] < i - 24 && t[0] > 0 && t[0] < n) {
      return;
    }
    let a = [n / 2, Math.max(40, i * 0.55)];
    let o = this.controls;
    let s = o.groundAt(t[0], t[1]);
    let c = o.groundAt(a[0], a[1]);
    let l = o.view.target.clone().add(s.sub(c));
    o.animateTo(
      {
        target: l.toArray(),
      },
      {
        duration: 600,
      },
    );
  }
  selectionScreen() {
    let t = this.selection;
    if (!t) {
      return null;
    }
    let n = t.group.userData.anchor;
    let r = n ? n.getWorldPosition(new Vector3()) : ax(t.group).getCenter(new Vector3());
    return this.projectPoint(r);
  }
  press(e, t) {
    let n = this.parts.get(e);
    let r = n?.spec.interact;
    if (r?.type !== `press` || !!this.inputs[r.input] === t) {
      return;
    }
    let i = n.group;
    let a = i.userData.cap;
    this.inputs[r.input] = t;
    if (t) {
      this.inputs.taps = {
        ...this.inputs.taps,
        [r.input]: (this.inputs.taps?.[r.input] ?? 0) + 1,
      };
    }
    i.userData.onPress?.(t);
    this.shadowDirty = true;
    if (a) {
      let e = a.position.y;
      let n = i.userData.capY - (t ? 1.3 : 0);
      this.tweens.add({
        duration: 90,
        easing: easings.outCubic,
        onUpdate: (t) => {
          a.position.y = e + (n - e) * t;
        },
      });
    }
    this.hooks.onInput?.(r.input, t);
    this.dirty = true;
  }
  grab(e) {
    if (e.target !== this.canvas) {
      return null;
    }
    let t = this.pick(e.clientX, e.clientY);
    if (!t?.id) {
      return null;
    }
    let n = this.parts.get(t.id);
    let r = n?.spec.interact;
    if (!r) {
      return null;
    }
    let i = n.group;
    this.select(t.id);
    this.setHovered(null);
    if (r.type === `switch`) {
      return {
        up: () => this.hooks.onSwitch?.(),
      };
    }
    if (r.type === `toggle`) {
      return {
        up: () => this.hooks.onToggle?.(r.param),
      };
    }
    if (r.type === `set`) {
      return {
        up: () => this.hooks.onParam?.(r.param, r.value),
      };
    }
    if (r.type === `knob`) {
      let t = i.userData.knob ?? i;
      let n = this.project(t);
      let a = this.hooks.toStage;
      let o = (e) => {
        let t = a(e.clientX, e.clientY);
        return Math.atan2(t.y - n[1], t.x - n[0]);
      };
      let s = o(e);
      let c = this.values[r.param] ?? r.min;
      let l = (r.max - r.min) / ((r.sweep * Math.PI) / 180);
      return {
        move: (e) => {
          let t = o(e);
          let n = Math.atan2(Math.sin(t - s), Math.cos(t - s));
          s = t;
          c = Math.min(r.max, Math.max(r.min, c + n * l));
          this.hooks.onParam?.(r.param, Math.round(c));
        },
      };
    }
    if (r.type === `press`) {
      this.press(t.id, true);
      return {
        up: () => this.press(t.id, false),
      };
    } else {
      return null;
    }
  }
  setHovered(e) {
    if (this.hovered === e) {
      return;
    }
    this.hovered = e;
    this.el.classList.toggle(`is-pointing`, !!e);
    let t = e ? [...this.parts.values()].find((t) => t.group === e)?.spec.interact?.type : null;
    this.el.dataset.hand = t ?? ``;
    this.hooks.onHover?.(e ? e.userData.part : null, this.pointer);
  }
  updateHover() {
    if (!this.pointer || this.dragging) {
      return;
    }
    let e = this.pointer;
    if (e.target !== this.canvas) {
      this.setHovered(null);
      return;
    }
    if (e.done) {
      return;
    }
    e.done = true;
    let t = this.pick(e.x, e.y);
    this.setHovered(t?.group ?? null);
    if (t) {
      this.hooks.onHover?.(t.info, e);
    }
  }
  click(e) {
    if (document.elementFromPoint(e.clientX, e.clientY) !== this.canvas) {
      return;
    }
    let t = this.pick(e.clientX, e.clientY);
    if (t && t.info.lift !== false) {
      this.select(t.id ?? t.group);
    } else {
      this.select(null);
    }
    this.hooks.onPick?.(t);
  }
  focusPoint(e, t = 1.9) {
    let n = this.view;
    return this.controls.animateTo(
      {
        target: [e.x, Math.max(0, Math.min(e.y, 12)), e.z],
        zoom: Math.min(22, Math.max(n.zoom, this.homeView().zoom) * t),
      },
      {
        duration: 1000,
      },
    );
  }
  focusAnchor(t) {
    let n = this.anchor(t);
    if (n) {
      return this.focusPoint(n.getWorldPosition(new Vector3()));
    } else {
      return null;
    }
  }
  focusGroup(t) {
    let n = ax(t);
    let r = n.getCenter(new Vector3());
    let i = n.getSize(new Vector3()).length();
    return this.focusPoint(r, Math.min(2.6, Math.max(1.4, 70 / i)));
  }
  screenHull(t) {
    let n = ax(t);
    if (n.isEmpty()) {
      return null;
    }
    let r = [];
    let i = new Vector3();
    for (let e of [n.min.x, n.max.x]) {
      for (let t of [n.min.y, n.max.y]) {
        for (let a of [n.min.z, n.max.z]) {
          r.push(this.projectPoint(i.set(e, t, a)));
        }
      }
    }
    return fx(r);
  }
  markAxes() {
    let t = this.controls.view.azimuth;
    let n = new Vector3(Math.cos(t), 0, -Math.sin(t));
    let r = new Vector3(-Math.sin(t), 0, -Math.cos(t));
    let i = [new Vector3(1, 0, 0), new Vector3(-1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, 0, -1)];
    let a = (e, t) => e.reduce((e, n) => (n.dot(t) > e.dot(t) ? n : e));
    let o = a(i, n);
    return {
      along: o,
      up: a(
        i.filter((e) => Math.abs(e.dot(o)) < 0.5),
        r,
      ),
    };
  }
  markQuad(t, n, r, i, a) {
    let o = new Vector3();
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([e, s]) => {
      o.copy(t)
        .addScaledVector(n, (e * i) / 2)
        .addScaledVector(r, (s * a) / 2);
      return this.projectPoint(o);
    });
  }
  partHulls() {
    return [...this.parts.values()].map((e) => this.screenHull(e.group)).filter(Boolean);
  }
  placeMark() {
    this.mark.hide();
    this.markAz = null;
    if (!features.floorCredit) {
      return;
    }
    let { w: t, h: n } = this.size;
    if (t < 200 || n < 160) {
      return;
    }
    this.placeCamera();
    this.camera.updateMatrixWorld();
    let r = this.controls;
    let i = r.view.zoom * r.fit;
    let a = Math.min(270, Math.max(180, t * 0.25)) / i;
    let s = a * this.mark.aspect;
    let { along: c, up: l } = this.markAxes();
    let u = this.partHulls();
    if (!u.length) {
      return;
    }
    let d = (this.hooks.blockers?.() ?? []).map(
      (e) =>
        e.poly ?? [
          [e.x0, e.y0],
          [e.x1, e.y0],
          [e.x1, e.y1],
          [e.x0, e.y1],
        ],
    );
    let f = [...u, ...d];
    let p = (e) =>
      !e.some(([e, r]) => e < 10 || r < 10 || e > t - 10 || r > n - 10) && !f.some((t) => px(e, t, 8));
    let m = viewPresets[this.lessonId]?.mark;
    let h = Math.abs(
      Math.atan2(Math.sin(r.view.azimuth - nx.azimuth), Math.cos(r.view.azimuth - nx.azimuth)),
    );
    if (m && h < $b * 10) {
      let t = new Vector3(m.at[0], -3.95, m.at[1]);
      let n = new Vector3(m.along[0], 0, m.along[1]);
      let r = new Vector3(m.up[0], 0, m.up[1]);
      let i = m.width * this.mark.aspect;
      if (p(this.markQuad(t, n, r, m.width, i))) {
        this.layMark(t, n, r, m.width, i);
        return;
      }
    }
    let ee = f.map((e) => {
      let t = Infinity;
      let n = Infinity;
      let r = -Infinity;
      let i = -Infinity;
      for (let [a, o] of e) {
        t = Math.min(t, a);
        n = Math.min(n, o);
        r = Math.max(r, a);
        i = Math.max(i, o);
      }
      return [t, n, r, i];
    });
    let te = (e) => {
      let r = Infinity;
      let i = Infinity;
      let a = -Infinity;
      let o = -Infinity;
      for (let [t, n] of e) {
        r = Math.min(r, t);
        i = Math.min(i, n);
        a = Math.max(a, t);
        o = Math.max(o, n);
      }
      let s = Math.min(r, i, t - a, n - o);
      for (let [e, t, n, c] of ee) {
        s = Math.min(s, Math.hypot(Math.max(0, e - a, r - n), Math.max(0, t - o, i - c)));
      }
      return s;
    };
    let ne = new Plane(new Vector3(0, 1, 0), 4);
    let g = new Vector3();
    let re = null;
    for (let e = 16; e < n - 16; e += 14) {
      for (let r = 16; r < t - 16; r += 14) {
        this.ndc.set((r / t) * 2 - 1, -(e / n) * 2 + 1);
        this.raycaster.setFromCamera(this.ndc, this.camera);
        if (!this.raycaster.ray.intersectPlane(ne, g)) {
          continue;
        }
        let i = this.markQuad(g, c, l, a, s);
        let o = te(i);
        if (!re || !(o <= re.score)) {
          if (p(i)) {
            re = {
              score: o,
              at: g.clone(),
            };
          }
        }
      }
    }
    if (re) {
      this.layMark(re.at.setY(-3.95), c, l, a, s);
    }
  }
  layMark(e, t, n, r, i) {
    this.mark.place(e, t, n, r);
    this.markSpot = {
      along: t,
      up: n,
      width: r,
      height: i,
    };
    this.markAz = this.controls.view.azimuth;
    this.mark.show(performance.now());
    this.dirty = true;
  }
  markCovered() {
    if (!this.mark.active || !this.markSpot) {
      return false;
    }
    let { along: e, up: t, width: n, height: r } = this.markSpot;
    let i = this.markQuad(this.mark.mesh.position, e, t, n, r);
    return this.partHulls().some((e) => px(i, e, 4));
  }
  setGrid(e) {
    this.grid.visible = e;
    this.dirty = true;
  }
  setReducedMotion(e) {
    this.tweens.speed = e ? 0.05 : 1;
  }
  lightLevel(e) {
    let t = this.parts.get(e)?.group.userData.light;
    if (t) {
      return t.glow.material.opacity / 0.85;
    } else {
      return 0;
    }
  }
  burntParts() {
    let e = new Set();
    for (let [t, { group: n }] of this.parts) {
      if (n.userData.burnt) {
        e.add(t);
      }
    }
    return e;
  }
  setPower(e) {
    this.powered = e;
    this.dirty = true;
    if (!this.live) {
      this.stopSim();
      if (e) {
        this.sim = this.circuit();
      }
      this.shadowDirty = true;
    }
  }
  circuit(e = false) {
    return createSimulation({
      scene: this.scene,
      camera: this.camera,
      flowStyle: this.flowStyle,
      flowColor: this.flowColor,
      parts: this.parts,
      flows: this.flows,
      power: this.power,
      solve: () => this.hooks.solve(),
      showFlow: () => this.hooks.showFlow?.() ?? true,
      onBurn: (e) => this.hooks.onBurn?.(e),
      readout: (e) => {
        this.readoutState = e;
      },
      ...(e && {
        step: (e) => this.hooks.step?.(e, this.inputs),
        powered: () => this.powered,
      }),
    });
  }
  stopSim() {
    this.sim &&= (this.sim.stop(), null);
    this.readoutState = null;
    this.shadowDirty = true;
    this.dirty = true;
  }
  loop(e) {
    requestAnimationFrame(this.loop);
    let t = Math.min(64, e - (this.lastFrame ?? e));
    this.lastFrame = e;
    let n = this.dirty;
    if (this.tweens.active) {
      this.tweens.update(e);
      n = true;
    }
    if (this.controls.update(t)) {
      n = true;
    }
    if (this.autoRotate && !this.dragging && !this.controls.anim && e - this.lastInput > 4500) {
      this.controls.turn(1, nx.azimuth);
    }
    let r = !this.dragging && !this.controls.anim && !this.tweens.active;
    if (
      r &&
      this.markAz !== null &&
      Math.abs(
        Math.atan2(Math.sin(this.view.azimuth - this.markAz), Math.cos(this.view.azimuth - this.markAz)),
      ) >
        $b * 45
    ) {
      this.placeMark();
    }
    if (r && this.markCheck && e > this.markCheck) {
      let e = this.markForce || this.markCovered();
      this.markCheck = 0;
      this.markForce = false;
      if (e) {
        this.placeMark();
      }
    }
    if (this.mark.update(e)) {
      n = true;
    }
    if (this.followParts()) {
      n = true;
    }
    if (this.sim && this.sim.update(e, t)) {
      n = true;
      if (this.sim?.shadows) {
        this.shadowDirty = true;
      }
    }
    this.updateHover();
    if (n && (!this.onScreen || e - (this.lastRender ?? -1000000000) < tx)) {
      this.dirty = true;
    } else if (n) {
      this.lastRender = e;
      this.render();
    }
  }
  followParts() {
    let e = false;
    for (let t of this.parts.values()) {
      let n = t.spec.follow;
      let r = n && this.parts.get(n.part)?.group;
      if (!r) {
        continue;
      }
      let i = (n.also ?? []).map((e) => this.parts.get(e)?.group).filter(Boolean);
      let a = (1 + i.length) * 6;
      let o = t.followAt;
      if (!o || o.length !== a) {
        o = t.followAt = new Float64Array(a).fill(NaN);
      }
      let s = true;
      let c = 0;
      for (let e of [r, ...i]) {
        for (let t of [e.position.x, e.position.y, e.position.z, e.rotation.x, e.rotation.y, e.rotation.z]) {
          if (!(Math.abs(o[c] - t) < 0.0005)) {
            s = false;
            o[c] = t;
          }
          c++;
        }
      }
      if (!s) {
        n.update(t.group, r, i);
        e = true;
      }
    }
    if (e) {
      this.shadowDirty = true;
    }
    return e;
  }
  render() {
    this.dirty = false;
    this.shadowDirty &&= ((this.renderer.shadowMap.needsUpdate = true), false);
    this.placeCamera();
    if (this.selection) {
      this.placeRing();
    }
    let e = this.view.zoom * this.controls.fit;
    this.composer.setLineScale(Math.min(1, Math.max(0.6, Math.sqrt(e / cx))));
    this.composer.render(this.scene, this.camera);
    this.hooks.onFrame?.(this);
  }
};
