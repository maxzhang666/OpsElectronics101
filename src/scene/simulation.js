import { Box3, CanvasTexture, Color, Sprite, SpriteMaterial, Vector3 } from "three";
import { formatMultimeterReading, ledBrightness } from "../electronics.js";
import { setMeterReading } from "./components/meter.js";
import { setSupplySlider } from "./components/power-supply.js";
import { createCurrentFlow } from "./current-flow.js";

function setLedBrightness(e, t) {
  if (e) {
    e.lens.emissiveIntensity = 0.05 + t * (e.gain ?? 1.4);
    e.glow.material.opacity = Math.min(1, t) * 0.85;
    if (e.hue) {
      e.lens.color.copy(e.base).lerp(e.hue, Math.min(1, t * 1.3) * 0.85);
    }
    for (let n of e.also ?? []) {
      n.emissiveIntensity = t * 2.4;
    }
  }
}
var Nb = new Color(`#4a3c37`);
var Pb = 160;
var Fb;
function Ib() {
  if (!Fb) {
    let e = document.createElement(`canvas`);
    e.width = e.height = 64;
    let t = e.getContext(`2d`);
    let n = t.createRadialGradient(32, 32, 2, 32, 32, 31);
    n.addColorStop(0, `rgba(70, 66, 62, 1)`);
    n.addColorStop(0.45, `rgba(84, 80, 75, 0.85)`);
    n.addColorStop(1, `rgba(110, 104, 98, 0)`);
    t.fillStyle = n;
    t.fillRect(0, 0, 64, 64);
    Fb = new CanvasTexture(e);
  }
  let e = new Sprite(
    new SpriteMaterial({
      map: Fb,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    }),
  );
  e.layers.set(1);
  e.renderOrder = 4;
  return e;
}
var BurnSmoke = class {
  constructor(e) {
    this.scene = e;
    this.puffs = [];
  }
  burst(t, n) {
    for (let r = 0; r < 10; r++) {
      let i = Ib();
      this.scene.add(i);
      let a = r * 2.4;
      this.puffs.push({
        sprite: i,
        from: t.clone(),
        born: n + r * 90,
        life: 1900 + r * 70,
        drift: new Vector3(Math.cos(a) * 5, 0, Math.sin(a) * 5),
      });
    }
  }
  update(t) {
    for (let n of [...this.puffs]) {
      let r = (t - n.born) / n.life;
      if (!(r < 0)) {
        if (r >= 1) {
          this.remove(n);
        } else {
          n.sprite.position
            .copy(n.from)
            .addScaledVector(n.drift, r)
            .add(new Vector3(0, r * 34, 0));
          n.sprite.scale.setScalar(4 + r * 16);
          n.sprite.material.opacity = (1 - r) ** 0.7 * 0.95 * Math.min(1, r * 6);
        }
      }
    }
    return this.puffs.length > 0;
  }
  remove(e) {
    this.scene.remove(e.sprite);
    e.sprite.material.dispose();
    this.puffs.splice(this.puffs.indexOf(e), 1);
  }
  dispose() {
    for (let e of [...this.puffs]) {
      this.remove(e);
    }
  }
};
function Rb(e) {
  e.lens.color.copy(Nb);
  e.lens.emissive.setRGB(0, 0, 0);
  e.lens.emissiveIntensity = 0;
  e.glow.material.opacity = 0;
}
var zb = new Box3();
function Bb(e) {
  let t = new Box3();
  e.updateWorldMatrix(true, true);
  e.traverseVisible((e) => {
    if (e.isMesh && e.layers.isEnabled(0) && e.geometry) {
      if (!e.geometry.boundingBox) {
        e.geometry.computeBoundingBox();
      }
      t.union(zb.copy(e.geometry.boundingBox).applyMatrix4(e.matrixWorld));
    }
  });
  if (t.isEmpty()) {
    return t.setFromObject(e);
  } else {
    return t;
  }
}
var Vb = new WeakMap();
function Hb(t) {
  t.updateWorldMatrix(true, true);
  let n = 0;
  t.traverseVisible((e) => {
    if (e.isMesh && e.layers.isEnabled(0)) {
      n++;
    }
  });
  let r = t.matrixWorld.elements;
  let i = Vb.get(t);
  if (i && i.shown === n && r.every((e, t) => Math.abs(e - i.at[t]) < 0.0005)) {
    return i.spot;
  }
  let a = Bb(t);
  if (t.userData.reach) {
    a.expandByPoint(t.userData.reach.getWorldPosition(new Vector3()));
  }
  let o = new Vector3((a.min.x + a.max.x) / 2, a.max.y + 6, (a.min.z + a.max.z) / 2);
  Vb.set(t, {
    at: Float64Array.from(r),
    shown: n,
    spot: o,
  });
  return o;
}
export function createSimulation(t) {
  let { scene: n, parts: r, power: i } = t;
  let a = (e) => r.get(e)?.group;
  let o = createCurrentFlow(n, t.flows ?? [], {
    camera: t.camera,
    style: t.flowStyle,
    color: t.flowColor,
  });
  let s = new BurnSmoke(n);
  let c = new Set();
  let l = false;
  return {
    setFlows(e) {
      o.dispose();
      o = createCurrentFlow(n, e, {
        camera: t.camera,
        style: t.flowStyle,
        color: t.flowColor,
      });
    },
    update(n, u) {
      t.step?.(u);
      let d = t.solve();
      if (i === `battery` && a(`battery`)) {
        setSupplySlider(a(`battery`), t.powered?.() ?? true);
      }
      for (let r of d.burn ?? []) {
        let i = a(r);
        if (!i || i.userData.burnt) {
          continue;
        }
        i.userData.burnt = n;
        let o = new Vector3();
        i.userData.anchor?.getWorldPosition(o);
        s.burst(o, n + Pb);
        setTimeout(() => t.onBurn?.(r), Pb);
      }
      let f = false;
      for (let [e, t] of Object.entries(d.leds ?? {})) {
        let r = a(e);
        if (!r) {
          continue;
        }
        let i = r.userData.burnt;
        if (i && n - i > Pb) {
          Rb(r.userData.light);
          f = true;
        } else {
          setLedBrightness(r.userData.light, i ? 2.4 : ledBrightness(t));
        }
        c.add(e);
      }
      for (let { group: e } of r.values()) {
        e.userData.tick?.(d, u);
      }
      for (let e of [`meter`, `meter2`]) {
        let t = a(e);
        if (!t) {
          continue;
        }
        let n = d[e];
        if (n) {
          setMeterReading(t, {
            mode: n.mode,
            on: true,
            ...formatMultimeterReading(n.value, n.mode),
          });
        } else {
          setMeterReading(t, {
            mode: `off`,
            on: false,
          });
        }
      }
      for (let [e, { group: t }] of r) {
        let r = t.userData.burnt;
        if (!!r && !t.userData.light && !t.userData.scorched && !(n - r <= Pb)) {
          t.userData.scorch?.();
          t.userData.scorched = true;
          c.add(e);
        }
      }
      o.update(u, f ? null : d.flows, t.showFlow());
      let p = s.update(n);
      let m = (p ? [] : (d.labels ?? (d.label ? [d.label] : [])))
        .map((e) => {
          let t = a(e.part);
          return (
            t && {
              text: f && !d.labels ? `burnt out` : e.text,
              position: Hb(t).clone(),
            }
          );
        })
        .filter(Boolean);
      t.readout(m.length ? m : null);
      if (!t.step) {
        return true;
      }
      let h = p || Object.values(d.flows ?? {}).some((e) => Math.abs(e) > 1e-7);
      let ee = h || l;
      l = h;
      return ee;
    },
    stop() {
      o.dispose();
      s.dispose();
      for (let e of c) {
        if (!a(e)?.userData.burnt) {
          setLedBrightness(a(e)?.userData.light, 0);
        }
      }
      if (a(`battery`)) {
        setSupplySlider(a(`battery`), false);
      }
      for (let e of [`meter`, `meter2`]) {
        if (a(e)) {
          setMeterReading(a(e), {
            mode: `off`,
            on: false,
          });
        }
      }
      for (let { group: e } of r.values()) {
        e.userData.rest?.();
      }
      t.readout(null);
    },
  };
}
