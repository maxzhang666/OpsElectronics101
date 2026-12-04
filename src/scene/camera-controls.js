import { Vector2, Vector3 } from "three";
import { easings } from "./tweens.js";

var bb = Math.PI / 180;
var xb = bb * 90;
var Sb = 3.2;
var Cb = 22;
var wb = 760;
var Tb = 110;
var Eb = 4.5;
var Db = 340;
var Ob = (e) => Math.atan2(Math.sin(e), Math.cos(e));
var kb = (e, t, n) => Math.min(n, Math.max(t, e));
var Ab = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
export var CameraControls = class {
  constructor(t, { tweens: n, toStage: r, getSize: i, onChange: a, onClick: o, onDragState: s, onGrab: c }) {
    this.el = t;
    this.tweens = n;
    this.toStage = r;
    this.getSize = i;
    this.onChange = a;
    this.onClick = o;
    this.onDragState = s;
    this.onGrab = c;
    this.glide = new Vector2();
    this.grab = null;
    this.view = {
      target: new Vector3(),
      azimuth: bb * 36,
      elevation: bb * 43,
      zoom: 8.4,
    };
    this.zoomGoal = this.view.zoom;
    this.zoomAnchor = null;
    this.velocity = new Vector2();
    this.keys = new Set();
    this.pointers = new Map();
    this.drag = null;
    this.anim = null;
    this.fit = 1;
    this.bounds = {
      minX: -150,
      maxX: 150,
      minZ: -120,
      maxZ: 110,
    };
    t.addEventListener(`pointerdown`, (e) => this.down(e));
    t.addEventListener(`pointermove`, (e) => this.move(e));
    t.addEventListener(`pointerup`, (e) => this.up(e));
    t.addEventListener(`pointercancel`, (e) => this.up(e));
    t.addEventListener(`lostpointercapture`, (e) => this.up(e));
    t.addEventListener(`wheel`, (e) => this.wheel(e), {
      passive: false,
    });
    t.addEventListener(`contextmenu`, (e) => {
      if (!this.overUi(e)) {
        e.preventDefault();
      }
    });
    t.addEventListener(`auxclick`, (e) => e.button === 1 && e.preventDefault());
    window.addEventListener(`keydown`, (e) => this.keydown(e));
    window.addEventListener(`keyup`, (e) => this.keys.delete(e.code));
    window.addEventListener(`blur`, () => this.keys.clear());
  }
  overUi(e) {
    return !!e.target.closest?.(
      `.callout, .viewbar, .tag, .readout, .inspector, .chart-card, .circuit-dialog`,
    );
  }
  down(e) {
    if (this.overUi(e)) {
      return;
    }
    if (e.button === 1) {
      e.preventDefault();
    }
    this.glide.set(0, 0);
    if (e.button === 0 && this.pointers.size === 0 && !this.grab) {
      let t = this.onGrab?.(e);
      if (t) {
        this.stopAnimation();
        this.el.setPointerCapture(e.pointerId);
        this.grab = {
          id: e.pointerId,
          handler: t,
        };
        this.onDragState?.(`part`);
        return;
      }
    }
    this.stopAnimation();
    this.el.setPointerCapture(e.pointerId);
    let t = this.toStage(e.clientX, e.clientY);
    this.pointers.set(e.pointerId, t);
    let n = e.timeStamp;
    this.drag = {
      mode: this.pointers.size > 1 ? `touch` : e.button === 1 ? `rotate` : `pan`,
      start: t,
      last: t,
      moved: 0,
      panning: false,
      ratchet: 0,
      samples: [
        {
          t: n,
          x: t.x,
          y: t.y,
        },
      ],
      touch: this.touchState(),
    };
    this.onDragState?.(this.drag.mode);
  }
  touchState() {
    let e = [...this.pointers.values()];
    if (e.length < 2) {
      return null;
    } else {
      return {
        dist: Math.hypot(e[0].x - e[1].x, e[0].y - e[1].y),
        angle: Math.atan2(e[1].y - e[0].y, e[1].x - e[0].x),
        mid: {
          x: (e[0].x + e[1].x) / 2,
          y: (e[0].y + e[1].y) / 2,
        },
        twist: this.drag?.touch?.twist ?? 0,
      };
    }
  }
  sample(e, t, n) {
    let r = n ?? performance.now();
    for (
      e.samples.push({
        t: r,
        x: t.x,
        y: t.y,
      });
      e.samples.length > 2 && r - e.samples[0].t > 100;
    ) {
      e.samples.shift();
    }
  }
  move(e) {
    if (this.grab && e.pointerId === this.grab.id) {
      this.grab.handler.move?.(e);
      this.onChange();
      return;
    }
    if (!this.drag || !this.pointers.has(e.pointerId)) {
      return;
    }
    if (!e.buttons) {
      this.up(e);
      return;
    }
    let t = this.toStage(e.clientX, e.clientY);
    this.pointers.set(e.pointerId, t);
    let n = this.drag;
    if (n.mode === `touch`) {
      let t = this.touchState();
      if (t && n.touch) {
        this.zoomAt(t.dist / Math.max(1, n.touch.dist), t.mid);
        this.zoomGoal = this.view.zoom;
        this.panBy(t.mid.x - n.touch.mid.x, t.mid.y - n.touch.mid.y);
        this.sample(n, t.mid, e.timeStamp);
        t.twist = n.touch.twist + Ob(t.angle - n.touch.angle);
        if (Math.abs(t.twist) > bb * 40) {
          this.turn(t.twist > 0 ? 1 : -1);
          t.twist = 0;
        }
      }
      n.touch = t;
      n.moved += 10;
      n.panning = true;
      this.onChange();
      return;
    }
    let r = t.x - n.last.x;
    let i = t.y - n.last.y;
    n.last = t;
    n.moved += Math.abs(r) + Math.abs(i);
    if (n.mode === `rotate`) {
      n.ratchet += r;
      if (Math.abs(n.ratchet) > Tb) {
        this.turn(n.ratchet > 0 ? -1 : 1);
        n.ratchet = 0;
      }
    } else {
      this.sample(n, t, e.timeStamp);
      if (n.panning) {
        this.panBy(r, i);
      } else {
        if (Math.hypot(t.x - n.start.x, t.y - n.start.y) < 4) {
          return;
        }
        n.panning = true;
        this.panBy(t.x - n.start.x, t.y - n.start.y);
      }
      this.onChange();
    }
  }
  up(e) {
    if (this.grab && e.pointerId === this.grab.id) {
      this.grab.handler.up?.(e);
      this.grab = null;
      this.onDragState?.(null);
      this.onChange();
      return;
    }
    if (!this.pointers.has(e.pointerId)) {
      return;
    }
    this.pointers.delete(e.pointerId);
    let t = this.drag;
    if (t) {
      if (this.pointers.size === 0) {
        if (t.panning) {
          this.fling(t, e.timeStamp);
        } else if (t.mode === `pan` && e.button === 0) {
          this.onClick?.(e);
        }
        this.drag = null;
        this.onDragState?.(null);
      } else {
        t.touch = this.touchState();
      }
    }
  }
  fling(e, t = performance.now()) {
    let n = e.samples;
    let r = n[n.length - 1];
    if (!r || t - r.t > 60) {
      return;
    }
    let i = n.find((e) => r.t - e.t <= 90) ?? n[0];
    let a = r.t - i.t;
    if (a < 8) {
      return;
    }
    let o = (r.x - i.x) / a;
    let s = (r.y - i.y) / a;
    let c = Math.hypot(o, s);
    if (c < 0.08) {
      return;
    }
    let l = Math.min(1, Eb / c);
    this.glide.set(o * l, s * l);
    this.onChange();
  }
  wheel(e) {
    if (this.overUi(e)) {
      return;
    }
    e.preventDefault();
    this.stopAnimation();
    let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    this.zoomGoal = kb(this.zoomGoal * Math.exp(-t * 0.0018), Sb, Cb);
    this.zoomAnchor = this.toStage(e.clientX, e.clientY);
    this.onChange();
  }
  keydown(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) {
      return;
    }
    let t = document.activeElement;
    if (
      !t?.matches?.(`input, textarea, select`) &&
      (!e.code.startsWith(`Arrow`) || !t?.matches?.(`[role="tab"], [role="radio"]`))
    ) {
      if (Ab[e.code]) {
        this.keys.add(e.code);
        this.stopAnimation();
        this.glide.set(0, 0);
        e.preventDefault();
        this.onChange();
      } else if (!e.repeat) {
        if (e.code === `KeyQ`) {
          this.turn(-1);
        } else if (e.code === `KeyE`) {
          this.turn(1);
        } else if (e.key === `+` || e.key === `=` || e.code === `PageUp`) {
          this.zoomBy(1.3);
        } else if (e.key === `-` || e.key === `_` || e.code === `PageDown`) {
          this.zoomBy(1 / 1.3);
        } else {
          return;
        }
        e.preventDefault();
      }
    }
  }
  axes() {
    let t = this.view.azimuth;
    return {
      right: new Vector3(Math.cos(t), 0, -Math.sin(t)),
      away: new Vector3(-Math.sin(t), 0, -Math.cos(t)),
    };
  }
  panBy(e, t) {
    let { right: n, away: r } = this.axes();
    let i = this.view.zoom * this.fit;
    let a = Math.sin(this.view.elevation);
    this.view.target.addScaledVector(n, -e / i).addScaledVector(r, t / (i * a));
    this.clampTarget();
  }
  clampTarget() {
    let e = this.view.target;
    let t = this.bounds;
    let n = kb(e.x, t.minX, t.maxX);
    let r = kb(e.z, t.minZ, t.maxZ);
    if (n !== e.x || r !== e.z) {
      this.glide.set(0, 0);
    }
    e.x = n;
    e.z = r;
  }
  groundAt(e, t) {
    let { cx: n, cy: r } = this.getSize();
    let { right: i, away: a } = this.axes();
    let o = this.view.zoom * this.fit;
    let s = Math.sin(this.view.elevation);
    return this.view.target
      .clone()
      .addScaledVector(i, (e - n) / o)
      .addScaledVector(a, -(t - r) / (o * s));
  }
  zoomAt(e, t) {
    let n = this.view;
    let r = n.zoom;
    let i = kb(r * e, Sb, Cb);
    if (t) {
      let { cx: e, cy: a } = this.getSize();
      let { right: o, away: s } = this.axes();
      let c = Math.sin(n.elevation);
      let l = (1 / r - 1 / i) / this.fit;
      n.target.addScaledVector(o, (t.x - e) * l).addScaledVector(s, -((t.y - a) * l) / c);
      this.clampTarget();
    }
    n.zoom = i;
  }
  zoomBy(e) {
    this.stopAnimation();
    let { cx: t, cy: n } = this.getSize();
    this.zoomGoal = kb(this.zoomGoal * e, Sb, Cb);
    this.zoomAnchor = {
      x: t,
      y: n,
    };
    this.onChange();
  }
  stopAnimation() {
    if (this.anim) {
      this.anim.cancel();
      this.anim = null;
      this.zoomGoal = this.view.zoom;
    }
  }
  jumpTo(e) {
    this.stopAnimation();
    this.velocity.set(0, 0);
    this.glide.set(0, 0);
    let t = this.view;
    if (e.target) {
      t.target.set(...e.target);
    }
    if (e.azimuth !== undefined) {
      t.azimuth = e.azimuth;
    }
    if (e.elevation !== undefined) {
      t.elevation = e.elevation;
    }
    if (e.zoom !== undefined) {
      t.zoom = e.zoom;
    }
    this.zoomGoal = t.zoom;
    this.onChange();
  }
  animateTo(t, { duration: n = 1200, easing: r = easings.inOutCubic } = {}) {
    this.stopAnimation();
    this.velocity.set(0, 0);
    this.glide.set(0, 0);
    let i = this.view;
    let a = {
      target: i.target.clone(),
      azimuth: i.azimuth,
      elevation: i.elevation,
      zoom: i.zoom,
    };
    let o = t.target ? new Vector3().fromArray(t.target.toArray ? t.target.toArray() : t.target) : a.target;
    let s = t.azimuth === undefined ? 0 : Ob(t.azimuth - a.azimuth);
    let c = t.elevation ?? a.elevation;
    let l = t.zoom ?? a.zoom;
    return new Promise((e) => {
      let t = this.tweens.add({
        duration: n,
        easing: r,
        onUpdate: (e) => {
          i.target.lerpVectors(a.target, o, e);
          i.azimuth = Ob(a.azimuth + s * e);
          i.elevation = a.elevation + (c - a.elevation) * e;
          i.zoom = Math.exp(Math.log(a.zoom) + (Math.log(l) - Math.log(a.zoom)) * e);
          this.zoomGoal = i.zoom;
          this.onChange();
        },
        onComplete: () => {
          if (this.anim === t) {
            this.anim = null;
          }
          e();
        },
      });
      t.goal = a.azimuth + s;
      t.to = {
        target: o.toArray(),
        elevation: c,
        zoom: l,
      };
      t.end = performance.now() + n;
      this.anim = t;
    });
  }
  turn(e, t = bb * 36) {
    let n = this.anim?.goal ?? this.view.azimuth;
    let r = Math.round(Ob(n - t) / xb) + e;
    let i = this.anim?.to ?? {};
    let a = this.anim ? this.anim.end - performance.now() : 0;
    return this.animateTo(
      {
        ...i,
        azimuth: Ob(t + r * xb),
      },
      {
        duration: Math.max(620, a),
      },
    );
  }
  update(e) {
    let t = false;
    let n = new Vector2();
    let r = this.keys.has(`ShiftLeft`) || this.keys.has(`ShiftRight`) ? 2 : 1;
    for (let e of this.keys) {
      let t = Ab[e];
      if (t) {
        n.x += t[0];
        n.y += t[1];
      }
    }
    if (n.lengthSq()) {
      n.normalize().multiplyScalar(wb * r);
    }
    let i = 1 - Math.exp(-e / 70);
    this.velocity.x += (n.x - this.velocity.x) * i;
    this.velocity.y += (n.y - this.velocity.y) * i;
    if (this.velocity.lengthSq() > 1) {
      if (n.lengthSq()) {
        this.stopAnimation();
      }
      this.panBy((-this.velocity.x * e) / 1000, (-this.velocity.y * e) / 1000);
      t = true;
    } else {
      this.velocity.set(0, 0);
    }
    if (this.glide.lengthSq() > 0.0004 && !this.drag) {
      this.panBy(this.glide.x * e, this.glide.y * e);
      this.glide.multiplyScalar(Math.exp(-e / Db));
      t = true;
    } else if (!this.drag) {
      this.glide.set(0, 0);
    }
    if (!this.anim && Math.abs(Math.log(this.zoomGoal / this.view.zoom)) > 0.0001) {
      let n = (this.zoomGoal / this.view.zoom) ** (1 - Math.exp(-e / 75));
      this.zoomAt(n, this.zoomAnchor);
      t = true;
    }
    if (t) {
      this.onChange();
    }
    return t;
  }
  get destination() {
    let t = this.anim;
    if (t) {
      return {
        target: new Vector3(...t.to.target),
        azimuth: t.goal,
        elevation: t.to.elevation,
        zoom: t.to.zoom,
      };
    } else {
      return this.view;
    }
  }
  isNear(t, n = this.view) {
    let r = new Vector3(...t.target);
    return (
      Math.abs(Ob(n.azimuth - t.azimuth)) < bb * 3 &&
      Math.abs(n.elevation - t.elevation) < bb * 3 &&
      Math.abs(Math.log(n.zoom / t.zoom)) < 0.06 &&
      n.target.distanceTo(r) < 3
    );
  }
};
