import {
  Box3,
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Vector3,
  WebGLRenderTarget,
} from "three";
import { encodeResistorBands, ledColours } from "../electronics.js";
import {
  createCell,
  createGenerator,
  createKnifeSwitch,
  createLightBulb,
  sd,
} from "./components/bench-parts.js";
import { createBreadboard } from "./components/breadboard.js";
import {
  Fl,
  createLdr,
  createMaterialSample,
  createPiezoBuzzer,
  createPotentiometer,
  createPushButton,
  createRgbLed,
  setRgbLed,
} from "./components/controls-and-sensors.js";
import {
  createBandedResistor,
  createCeramicCapacitor,
  createDiode,
  createElectrolyticCapacitor,
  createHallSwitch,
  createLed,
  createMagnet,
  createReedSwitch,
  createResistor,
  createSlideSwitch,
  createThermistor,
  createTouchPad,
  createTransistor,
  createTrimmer,
  createWireLink,
  setReedSwitch,
  setResistorHeat,
  setSlideSwitch,
} from "./components/discrete.js";
import {
  LOGIC_GATE_PINS,
  TIMER_555_PINS,
  createChip,
  createSevenSegmentDisplay,
  createSmallLed,
  createUprightResistor,
  setDisplaySegments,
} from "./components/integrated-circuits.js";
import { createBenchMeter, setMeterReading } from "./components/meter.js";
import { createMultimeter, setMultimeterReading } from "./components/multimeter.js";
import { t_ } from "./layouts/water-tank.js";
import { OutlineRenderer } from "./outline-renderer.js";
import { PIN_PITCH, disposeObject } from "./primitives.js";

var hx = Math.PI / 180;
function gx(e, n, r = 0.35) {
  let i = document.createElement(`canvas`);
  i.width = i.height = 128;
  let a = i.getContext(`2d`);
  let o = a.createRadialGradient(64, 64, 6, 64, 64, 62);
  o.addColorStop(0, `rgba(110, 80, 45, ${r})`);
  o.addColorStop(1, `rgba(110, 80, 45, 0)`);
  a.fillStyle = o;
  a.fillRect(0, 0, 128, 128);
  let s = new CanvasTexture(i);
  let c = new Mesh(
    new PlaneGeometry(e, n),
    new MeshBasicMaterial({
      map: s,
      transparent: true,
      depthWrite: false,
    }),
  );
  c.rotation.x = -Math.PI / 2;
  c.layers.set(1);
  c.renderOrder = -1;
  return c;
}
function _x() {
  let e = createResistor(220);
  e.rotation.y = hx * -18;
  return {
    group: e,
    az: 24,
    el: 30,
    pad: 1.12,
    shadow: [16, 7, 0],
  };
}
function vx() {
  let e = createResistor(22, PIN_PITCH * 5, {
    size: 1.45,
    watts: 1,
  });
  setResistorHeat(e, 0.7);
  e.rotation.y = hx * -18;
  return {
    group: e,
    az: 24,
    el: 30,
    pad: 1.12,
    shadow: [22, 9, 0],
  };
}
function yx() {
  let e = new Group();
  let t = 3.7;
  for (let [n, r, i, a] of [
    [-3.7, -3.7, 45, 1000],
    [t, -3.7, -45, 10000],
    [-3.7, t, -45, 1000],
    [t, t, 45, 3300],
  ]) {
    let t = createResistor(a, PIN_PITCH * 4);
    t.position.set(n, 0, r);
    t.rotation.y = i * hx;
    e.add(t);
  }
  return {
    group: e,
    az: 18,
    el: 46,
    pad: 1.08,
    shadow: [24, 24, 0],
  };
}
function bx() {
  let e = new Group();
  let t = createResistor(100);
  t.position.set(-6, 0, 0);
  e.add(t);
  for (let [t, n] of [
    [-3.6, 220],
    [3.6, 470],
  ]) {
    let r = createResistor(n);
    r.position.set(6.5, 0, t);
    e.add(r);
  }
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 36,
    pad: 1.1,
    shadow: [34, 16, 0],
  };
}
function xx() {
  return {
    group: createBandedResistor(encodeResistorBands(4700)),
    az: 6,
    el: 12,
    pad: 1.08,
    shadow: [16, 6, 0],
  };
}
function Sx() {
  let e = new Group();
  for (let [t, n] of [
    [PIN_PITCH * -2, 220],
    [PIN_PITCH * 2, 1000],
  ]) {
    let r = createResistor(n);
    r.position.x = t;
    e.add(r);
  }
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 30,
    pad: 1.1,
    shadow: [28, 8, 0],
  };
}
function Cx() {
  let e = new Group();
  for (let [t, n] of [
    [-3.4, 1000],
    [3.4, 470],
  ]) {
    let r = createResistor(n);
    r.position.z = t;
    e.add(r);
  }
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 34,
    pad: 1.12,
    shadow: [18, 14, 0],
  };
}
function wx() {
  let e = new Group();
  [1000, 2200, 4700, 10000].forEach((t, n) => {
    let r = createResistor(t);
    r.position.set(n * 1.6, 0, (n - 1.5) * 5.2);
    e.add(r);
  });
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 38,
    pad: 1.1,
    shadow: [22, 24, 0],
  };
}
function Tx() {
  let e = new Group();
  let t = createPushButton();
  t.position.set(-5, 0, 0);
  e.add(t);
  let n = createResistor(10000);
  n.position.set(9, 0, 3);
  n.rotation.y = hx * 90;
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 32,
    pad: 1.1,
    shadow: [30, 16, 0],
  };
}
function Ex() {
  let e = createDiode(PIN_PITCH * 4, {
    zener: 4.7,
  });
  e.rotation.y = hx * -18;
  return {
    group: e,
    az: 24,
    el: 28,
    pad: 1.14,
    shadow: [14, 6, 0],
  };
}
function Dx() {
  let e = createRgbLed();
  setRgbLed(e, 255, 40, 230);
  let t = e.userData.light;
  t.lens.emissiveIntensity = 0.75;
  t.lens.color.copy(t.base).lerp(t.hue, 0.85);
  t.glow.material.opacity = 0.7;
  return {
    group: e,
    az: 18,
    el: 16,
    pad: 1.12,
    shadow: [12, 6, 0],
  };
}
function Ox() {
  let e = createChip(`MCP6002`);
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 40,
    pad: 1.16,
    shadow: [16, 12, 0],
  };
}
function kx() {
  let e = new Group();
  let t = createChip(`MCP6002`);
  t.position.set(-3, 0, 0);
  e.add(t);
  let n = createUprightResistor(100000);
  n.position.set(7, 0, 4);
  e.add(n);
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 32,
    pad: 1.12,
    shadow: [24, 16, 0],
  };
}
function Ax() {
  let e = new Group();
  let t = createChip(`MCP6002`);
  t.position.set(-4, 0, -2);
  e.add(t);
  let n = createResistor(1000);
  n.position.set(5, 0, 6);
  e.add(n);
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 36,
    pad: 1.12,
    shadow: [26, 18, 0],
  };
}
function jx() {
  let e = new Group();
  let t = createChip(`MCP6002`);
  t.position.set(-6, 0, 2);
  e.add(t);
  let n = createPotentiometer();
  n.position.set(7, 0, -1);
  n.userData.knob.rotation.y = hx * -40;
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 30,
    pad: 1.1,
    shadow: [28, 16, 0],
  };
}
var Mx = () =>
  createChip(`TLC555`, {
    names: TIMER_555_PINS,
  });
function Nx() {
  let e = new Group();
  let t = Mx();
  t.position.set(-4, 0, 0);
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(7, 0, 2);
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 30,
    pad: 1.1,
    shadow: [26, 14, 0],
  };
}
function Px() {
  let e = new Group();
  let t = Mx();
  t.position.set(-6, 0, 0);
  e.add(t);
  let n = createPushButton();
  n.position.set(8, 0, 2);
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 32,
    pad: 1.1,
    shadow: [30, 16, 0],
  };
}
function Fx() {
  let e = new Group();
  let t = createPiezoBuzzer();
  t.position.set(4, 0, 0);
  e.add(t);
  let n = Mx();
  n.position.set(-9, 0, 3);
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 32,
    pad: 1.1,
    shadow: [34, 18, 0],
  };
}
function Ix() {
  let e = new Group();
  let t = createPotentiometer();
  t.userData.knob.rotation.y = hx * -60;
  t.position.set(-6, 0, 0);
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(6, 0, 2);
  n.userData.light.lens.emissiveIntensity = 0.45;
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 26,
    pad: 1.1,
    shadow: [28, 14, 0],
  };
}
var Lx = (e) =>
  createChip(e, {
    names: LOGIC_GATE_PINS,
  });
function Rx() {
  let e = new Group();
  let t = createPotentiometer();
  t.userData.knob.rotation.y = hx * 40;
  t.position.set(-8, 0, 0);
  e.add(t);
  let n = Lx(`74HC08`);
  n.position.set(7, 0, 2);
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 30,
    pad: 1.1,
    shadow: [32, 16, 0],
  };
}
function zx() {
  let e = new Group();
  [true, false].forEach((t, n) => {
    let r = createSlideSwitch();
    setSlideSwitch(r, t);
    r.position.set(-8, 0, -5 + n * 9);
    e.add(r);
  });
  let t = Lx(`74HC32`);
  t.position.set(7, 0, 0);
  e.add(t);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 34,
    pad: 1.1,
    shadow: [32, 20, 0],
  };
}
function Bx() {
  let e = new Group();
  let t = Lx(`74HC00`);
  t.position.set(-3, 0, 0);
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(11, 0, 2);
  e.add(n);
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 22,
    el: 30,
    pad: 1.1,
    shadow: [30, 14, 0],
  };
}
function Vx() {
  let e = new Group();
  let t = createPushButton(`#3fae6a`);
  t.position.set(-9, 0, 0);
  e.add(t);
  let n = createPushButton(`#e3604b`);
  n.position.set(5, 0, 0);
  e.add(n);
  let r = Kx(ledColours.red);
  r.position.set(16, 0, 1);
  e.add(r);
  e.rotation.y = hx * -10;
  return {
    group: e,
    az: 20,
    el: 30,
    pad: 1.1,
    shadow: [40, 18, 0],
  };
}
function Hx() {
  let e = new Group();
  [false, true, false, true].forEach((t, n) => {
    let r = createSmallLed(ledColours.red);
    r.position.set((n - 1.5) * 2 * PIN_PITCH, 0, 0);
    if (t) {
      r.userData.light.lens.emissiveIntensity = 1.1;
      r.userData.light.glow.material.opacity = 0.6;
    }
    e.add(r);
  });
  e.rotation.y = hx * -10;
  return {
    group: e,
    az: 18,
    el: 26,
    pad: 1.14,
    shadow: [24, 10, 0],
  };
}
function Ux() {
  let e = createSevenSegmentDisplay();
  setDisplaySegments(e, `acdfg`);
  e.rotation.y = hx * -10;
  return {
    group: e,
    az: 14,
    el: 58,
    pad: 1.12,
    shadow: [16, 22, 0],
  };
}
function Wx() {
  let e = createBenchMeter();
  setMeterReading(e, {
    mode: `volts`,
    on: true,
    digits: `1.50`,
    unit: `V`,
  });
  e.rotation.y = hx * 18;
  return {
    group: e,
    az: 16,
    el: 56,
    pad: 1.08,
    shadow: [46, 76, 0],
  };
}
function Gx() {
  let e = createPotentiometer();
  e.userData.knob.rotation.y = hx * -40;
  return {
    group: e,
    az: 22,
    el: 26,
    pad: 1.12,
    shadow: [18, 13, -1.5],
  };
}
function Kx(e) {
  let t = createLed(e);
  t.userData.light.lens.emissiveIntensity = 0.9;
  return t;
}
function qx() {
  return {
    group: Kx(ledColours.red),
    az: 20,
    el: 16,
    pad: 1.12,
    shadow: [9, 5, 0],
  };
}
function Jx() {
  let e = new Group();
  [ledColours.red, ledColours.green, ledColours.blue].forEach((t, n) => {
    let r = Kx(t);
    r.position.set((n - 1) * 7.5, 0, (n % 2) * 2);
    e.add(r);
  });
  return {
    group: e,
    az: 20,
    el: 16,
    pad: 1.1,
    shadow: [26, 7, 0],
  };
}
function Yx() {
  let e = new Group();
  let t = createLed(`#4a3c37`);
  t.userData.light.lens.emissiveIntensity = 0;
  t.position.set(3, 0, -3);
  e.add(t);
  let n = createWireLink();
  n.position.set(-2, 0, 3);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 24,
    pad: 1.12,
    shadow: [20, 12, 0],
  };
}
function Xx() {
  let e = createDiode();
  e.rotation.y = hx * -14;
  return {
    group: e,
    az: 22,
    el: 28,
    pad: 1.12,
    shadow: [16, 7, 0],
  };
}
function Zx() {
  let e = new Group();
  for (let t of [-4, 4]) {
    let n = Kx(ledColours.red);
    n.position.x = t;
    e.add(n);
  }
  return {
    group: e,
    az: 20,
    el: 16,
    pad: 1.1,
    shadow: [18, 6, 0],
  };
}
function Qx() {
  let e = new Group();
  let t = Kx(ledColours.red);
  t.position.set(-7, 0, -1);
  e.add(t);
  let n = createLed(ledColours.green);
  n.position.set(7, 0, -1);
  e.add(n);
  for (let t of [-2.6, 2.6]) {
    let n = createElectrolyticCapacitor(47);
    n.position.set(t, 0, 3);
    n.rotation.y = t < 0 ? 0 : Math.PI;
    e.add(n);
  }
  return {
    group: e,
    az: 18,
    el: 20,
    pad: 1.1,
    shadow: [26, 10, 0],
  };
}
function $x() {
  let e = createLightBulb();
  e.userData.light.lens.emissiveIntensity = 1.4;
  e.userData.light.glow.material.opacity = 0.7;
  for (let t of e.userData.light.also) {
    t.emissiveIntensity = 2.2;
  }
  return e;
}
function eS() {
  let e = new Group();
  let t = $x();
  t.position.set(-12, 0, -2);
  e.add(t);
  let n = createKnifeSwitch();
  n.position.set(10, 0, 4);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 26,
    pad: 1.08,
    shadow: [52, 22, 0],
  };
}
function tS() {
  let e = new Group();
  for (let [t, n, r] of [
    [`clip`, -4.5, 0.12],
    [`graphite`, 0.2, -0.08],
    [`rubber`, 5, 0.1],
  ]) {
    let i = createMaterialSample(t);
    i.position.set(0, -Fl, n);
    i.rotation.y = r;
    e.add(i);
  }
  e.rotation.y = hx * -12;
  return {
    group: e,
    az: 20,
    el: 34,
    pad: 1.1,
    shadow: [20, 16, 0],
  };
}
function nS() {
  let e = new Group();
  [
    [`#5fb44a`, `V`],
    [`#3d6fc4`, `A`],
    [`#d8463a`, `R`],
  ].forEach(([t, n], r) => {
    let i = sd(t, n);
    i.position.set((r - 1) * 7.5, 0, r === 1 ? 2 : 0);
    e.add(i);
  });
  return {
    group: e,
    az: 12,
    el: 14,
    pad: 1.06,
    shadow: [26, 8, 0],
  };
}
function rS() {
  return {
    group: createBreadboard(),
    az: 24,
    el: 38,
    pad: 1.04,
    shadow: [80, 52, 0],
  };
}
function iS() {
  let e = createMultimeter();
  setMultimeterReading(e, {
    dial: `vdc`,
    sockets: [`v`, `com`],
    digits: `3.00`,
    unit: `V`,
    mode: `volts`,
  });
  return {
    group: e,
    az: 14,
    el: 22,
    pad: 1.06,
    shadow: [40, 40, 0],
  };
}
function aS() {
  let e = new Group();
  for (let t of [-10, 10]) {
    let n = $x();
    n.position.x = t;
    e.add(n);
  }
  return {
    group: e,
    az: 18,
    el: 20,
    pad: 1.08,
    shadow: [42, 14, 0],
  };
}
function oS() {
  let e = createGenerator();
  e.userData.rotor.rotation.y = 0.6;
  return {
    group: e,
    az: 24,
    el: 30,
    pad: 1.08,
    shadow: [30, 18, 0],
  };
}
function sS() {
  return {
    group: createElectrolyticCapacitor(470),
    az: 24,
    el: 22,
    pad: 1.1,
    shadow: [12, 8, 0],
  };
}
function cS() {
  let e = new Group();
  for (let [t, n, r] of [
    [`a`, -7, 1],
    [`b`, 7, 0.45],
  ]) {
    let i = createCell(t);
    i.userData.tick({
      charge: {
        [t]: r,
      },
    });
    i.position.z = n;
    e.add(i);
  }
  return {
    group: e,
    az: 24,
    el: 26,
    pad: 1.08,
    shadow: [40, 26, 0],
  };
}
function lS() {
  let e = t_(`medium`);
  e.userData.tick({
    level: 0.6,
  });
  return {
    group: e,
    az: 22,
    el: 20,
    pad: 1.08,
    shadow: [16, 16, 0],
  };
}
function uS() {
  let e = new Group();
  let t = createDiode(PIN_PITCH * 3);
  t.position.set(-4.5, 0, 1.5);
  e.add(t);
  let n = createElectrolyticCapacitor(470);
  n.position.set(4.4, 0, -1);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 24,
    pad: 1.1,
    shadow: [20, 12, 0],
  };
}
function dS() {
  let e = new Group();
  for (let [t, n, r] of [
    [-5, -5, 45],
    [5, -5, 135],
    [-5, 5, 135],
    [5, 5, 45],
  ]) {
    let i = createDiode(PIN_PITCH * 3);
    i.position.set(t, 0, n);
    i.rotation.y = r * hx;
    e.add(i);
  }
  return {
    group: e,
    az: 22,
    el: 40,
    pad: 1.1,
    shadow: [24, 24, 0],
  };
}
function fS() {
  let e = new Group();
  let t = createPushButton();
  t.position.set(-4.2, 0, 1);
  e.add(t);
  let n = createElectrolyticCapacitor(470);
  n.position.set(4.6, 0, -1);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 24,
    pad: 1.1,
    shadow: [20, 12, 0],
  };
}
function pS() {
  let e = new Group();
  for (let [t, n] of [
    [-3.6, -1.5],
    [3.6, 1.5],
  ]) {
    let r = createElectrolyticCapacitor(470);
    r.position.set(t, 0, n);
    e.add(r);
  }
  return {
    group: e,
    az: 24,
    el: 22,
    pad: 1.1,
    shadow: [18, 10, 0],
  };
}
function mS() {
  let e = new Group();
  let t = createElectrolyticCapacitor(470);
  t.position.x = -4.5;
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(4, 0, 2);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 18,
    pad: 1.1,
    shadow: [20, 9, 0],
  };
}
function hS() {
  let e = new Group();
  let t = createElectrolyticCapacitor(470);
  t.position.x = -7;
  e.add(t);
  let n = createPushButton();
  n.position.set(6, 0, 1);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 26,
    pad: 1.1,
    shadow: [26, 12, 0],
  };
}
function gS() {
  return {
    group: createCeramicCapacitor(`104`),
    az: 12,
    el: 14,
    pad: 1.12,
    shadow: [8, 5, 0],
  };
}
function _S() {
  return {
    group: createPushButton(),
    az: 24,
    el: 34,
    pad: 1.14,
    shadow: [20, 14, 0],
  };
}
function vS() {
  let e = createSlideSwitch();
  setSlideSwitch(e, true);
  return {
    group: e,
    az: 20,
    el: 30,
    pad: 1.14,
    shadow: [14, 8, 0],
  };
}
function yS() {
  let e = new Group();
  [false, true].forEach((t, n) => {
    let r = createSlideSwitch();
    setSlideSwitch(r, t);
    r.position.set((n - 0.5) * 12, 0, n * 2);
    e.add(r);
  });
  return {
    group: e,
    az: 20,
    el: 30,
    pad: 1.1,
    shadow: [28, 10, 0],
  };
}
function bS() {
  let e = new Group();
  [true, true].forEach((t, n) => {
    let r = createSlideSwitch();
    setSlideSwitch(r, t);
    r.position.set(n * 11 - 11, 0, n * 2);
    e.add(r);
  });
  let t = Kx(ledColours.red);
  t.position.set(10, 0, 1);
  e.add(t);
  return {
    group: e,
    az: 20,
    el: 24,
    pad: 1.08,
    shadow: [36, 10, 0],
  };
}
function xS() {
  let e = createTransistor();
  e.rotation.y = hx * -18;
  return {
    group: e,
    az: 16,
    el: 18,
    pad: 1.12,
    shadow: [10, 6, 0],
  };
}
function SS() {
  let e = new Group();
  let t = createTransistor();
  t.position.x = -6;
  e.add(t);
  let n = createResistor(470000);
  n.position.set(5, 0, 3);
  e.add(n);
  return {
    group: e,
    az: 18,
    el: 22,
    pad: 1.1,
    shadow: [24, 10, 0],
  };
}
function CS() {
  let e = new Group();
  let t = createTransistor();
  t.position.set(-6.5, 0, 1);
  e.add(t);
  let n = createPotentiometer();
  n.userData.knob.rotation.y = hx * -40;
  n.scale.setScalar(0.62);
  n.position.set(4.5, 0, 0);
  e.add(n);
  return {
    group: e,
    az: 20,
    el: 24,
    pad: 1.1,
    shadow: [22, 12, 0],
  };
}
function wS() {
  let e = new Group();
  let t = createTransistor(`BC547`);
  t.position.x = -3.4;
  t.rotation.y = hx * -14;
  e.add(t);
  let n = createTransistor(`BC557`, {
    pnp: true,
  });
  n.position.set(3.4, 0, -1);
  n.rotation.y = hx * -14;
  e.add(n);
  return {
    group: e,
    az: 16,
    el: 18,
    pad: 1.1,
    shadow: [16, 8, 0],
  };
}
function TS() {
  let e = createTouchPad();
  e.userData.onPress(true);
  return {
    group: e,
    az: 20,
    el: 30,
    pad: 1.08,
    shadow: [12, 10, 0],
  };
}
function ES() {
  let e = new Group();
  let t = createTransistor();
  t.position.x = -6;
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(5, 0, 2);
  e.add(n);
  return {
    group: e,
    az: 18,
    el: 18,
    pad: 1.1,
    shadow: [22, 8, 0],
  };
}
function DS() {
  return {
    group: createLdr(),
    az: 20,
    el: 34,
    pad: 1.14,
    shadow: [8, 6, 0],
  };
}
function OS() {
  let e = new Group();
  let t = createLdr();
  t.position.x = -4;
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(4, 0, 1.5);
  e.add(n);
  return {
    group: e,
    az: 20,
    el: 20,
    pad: 1.1,
    shadow: [18, 8, 0],
  };
}
function kS() {
  return {
    group: createThermistor(),
    az: 18,
    el: 22,
    pad: 1.14,
    shadow: [8, 6, 0],
  };
}
function AS() {
  let e = new Group();
  let t = createThermistor();
  t.position.x = -4;
  e.add(t);
  let n = Kx(ledColours.red);
  n.position.set(4, 0, 1.5);
  e.add(n);
  return {
    group: e,
    az: 20,
    el: 20,
    pad: 1.1,
    shadow: [18, 8, 0],
  };
}
function jS() {
  let e = new Group();
  let t = createTrimmer();
  t.position.set(-4.5, 0, 1);
  t.userData.knob.rotation.y = 0.6;
  e.add(t);
  let n = createLdr();
  n.position.set(5, 0, 0);
  e.add(n);
  return {
    group: e,
    az: 22,
    el: 30,
    pad: 1.1,
    shadow: [20, 10, 0],
  };
}
function MS() {
  let e = new Group();
  let t = createHallSwitch();
  e.add(t);
  let n = createMagnet();
  n.scale.setScalar(0.7);
  n.rotation.y = Math.PI / 2;
  n.position.set(0, 3.2, 7.6);
  e.add(n);
  return {
    group: e,
    az: 58,
    el: 26,
    pad: 1.1,
    shadow: [16, 18, 2],
  };
}
function NS() {
  let e = new Group();
  let t = createReedSwitch();
  setReedSwitch(t, true);
  e.add(t);
  let n = createMagnet();
  n.position.set(0, 0, 7);
  n.scale.setScalar(0.8);
  e.add(n);
  return {
    group: e,
    az: 16,
    el: 34,
    pad: 1.08,
    shadow: [22, 14, 2],
  };
}
var lessonThumbnails = {
  loop: eS,
  materials: tS,
  ohm: nS,
  types: aS,
  board: rS,
  dmm: iS,
  acdc: oS,
  ldr: DS,
  night: OS,
  therm: kS,
  reed: NS,
  heat: AS,
  trim: jS,
  hall: MS,
  npn: xS,
  npnpot: CS,
  pnp: wS,
  gain: SS,
  touch: TS,
  not: ES,
  button: _S,
  slide: vS,
  slides: yS,
  twoway: bS,
  cap: sS,
  cappair: pS,
  delay: fS,
  smooth: uS,
  rectifier: dS,
  tank: lS,
  cells: cS,
  capled: mS,
  capflash: hS,
  ceramic: gS,
  led: qx,
  leds: Jx,
  link: Yx,
  diode: Xx,
  twoleds: Zx,
  flasher: Qx,
  resistor: _x,
  power: vx,
  bridge: yx,
  kirchhoff: bx,
  bands: xx,
  series: Sx,
  parallel: Cx,
  meter: Wx,
  e12: wx,
  timer: Nx,
  levels: Rx,
  gates: zx,
  nand: Bx,
  latch: Vx,
  counter: Hx,
  display: Ux,
  oneshot: Px,
  tone: Fx,
  pwm: Ix,
  opamp: Ox,
  schmitt: kx,
  follower: Ax,
  amplifier: jx,
  zener: Ex,
  rgb: Dx,
  pullup: Tx,
  pot: Gx,
};
function fitThumbnailCamera(t, n, r, i, a, o) {
  t.position.set(
    Math.sin(r * hx) * Math.cos(i * hx) * 300,
    Math.sin(i * hx) * 300,
    Math.cos(r * hx) * Math.cos(i * hx) * 300,
  );
  t.lookAt(0, 0, 0);
  t.updateMatrixWorld();
  let s = t.matrixWorldInverse;
  let c = new Box3();
  let l = new Vector3();
  n.updateMatrixWorld(true);
  n.traverseVisible((e) => {
    if (!e.isMesh || e.layers.mask !== 1) {
      return;
    }
    let t = e.geometry.attributes.position;
    for (let n = 0; n < t.count; n += 1) {
      l.fromBufferAttribute(t, n).applyMatrix4(e.matrixWorld).applyMatrix4(s);
      c.expandByPoint(l);
    }
  });
  let u = (c.min.x + c.max.x) / 2;
  let d = (c.min.y + c.max.y) / 2;
  let f = (c.max.x - c.min.x) * o;
  let p = (c.max.y - c.min.y) * o;
  if (f / p > a) {
    p = f / a;
  } else {
    f = p * a;
  }
  t.left = u - f / 2;
  t.right = u + f / 2;
  t.top = d + p / 2;
  t.bottom = d - p / 2;
  t.near = 1;
  t.far = 800;
  t.updateProjectionMatrix();
}
export async function drawLessonThumbnails(e, { renderer: t, environment: n } = {}) {
  let i = new OutlineRenderer(t, {
    lineColor: `#141a2c`,
    thickness: 1,
  });
  let a = document.createElement(`canvas`);
  let o = a.getContext(`2d`, {
    willReadFrequently: true,
  });
  let s = [...e].filter((e) => e.isConnected && lessonThumbnails[e.dataset.thumb]);
  let u = [];
  for (let e of s) {
    let d = e.clientWidth || Number(e.dataset.w) || 100;
    let f = e.clientHeight || Number(e.dataset.h) || 84;
    let p = Math.round(d * 3);
    let m = Math.round(f * 3);
    let h = new Scene();
    h.environment = n;
    h.environmentIntensity = 0.4;
    h.add(new HemisphereLight(`#fffaf3`, `#c2ae90`, 0.5));
    let te = new DirectionalLight(`#fff6ea`, 1.2);
    te.position.set(-55, 100, 62);
    h.add(te);
    let ne = new DirectionalLight(`#ffffff`, 0.001);
    ne.castShadow = true;
    h.add(ne);
    let g = lessonThumbnails[e.dataset.thumb]();
    h.add(g.group);
    let re = new OrthographicCamera();
    fitThumbnailCamera(re, g.group, g.az, g.el, d / f, g.pad);
    if (g.shadow[0]) {
      let e = new Box3().setFromObject(g.group);
      let t = gx(g.shadow[0], g.shadow[1]);
      t.position.set(0, e.min.y - 0.2, g.shadow[2]);
      h.add(t);
    }
    let ie = new WebGLRenderTarget(p, m);
    i.setSize(d, f, 3);
    let ae = t.shadowMap.needsUpdate;
    i.render(h, re, ie);
    t.shadowMap.needsUpdate = ae;
    let oe = new Uint8Array(p * m * 4);
    await t.readRenderTargetPixelsAsync(ie, 0, 0, p, m, oe);
    ie.dispose();
    ne.dispose();
    disposeObject(h);
    let se = o.createImageData(p, m);
    let ce = p * 4;
    for (let e = 0; e < m; e++) {
      se.data.set(oe.subarray((m - 1 - e) * ce, (m - e) * ce), e * ce);
    }
    a.width = p;
    a.height = m;
    o.putImageData(se, 0, 0);
    let le = await new Promise((e) => a.toBlob(e, `image/png`));
    if (le) {
      URL.revokeObjectURL(e.dataset.url ?? ``);
      e.dataset.url = URL.createObjectURL(le);
      e.src = e.dataset.url;
      u.push(
        e
          .decode()
          .catch(() => {})
          .then(() => e.classList.add(`is-ready`)),
      );
    }
    await new Promise((e) => setTimeout(e, 0));
  }
  i.dispose();
  await Promise.all(u);
}
