import { Euler, Group, Quaternion, Vector3 } from "three";
import { joinDigits, ledColours } from "../electronics.js";
import { BREADBOARD, createBreadboard, holePosition } from "../scene/components/breadboard.js";
import {
  createDeskLamp,
  createLdr,
  createMotor,
  createPotentiometer,
  createPushButton,
  setLedColour,
} from "../scene/components/controls-and-sensors.js";
import {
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
  setCapacitorCode,
  setReedSwitch,
} from "../scene/components/discrete.js";
import { createBenchMeter } from "../scene/components/meter.js";
import { createPowerSupply, supplyLeadPoints } from "../scene/components/power-supply.js";

export var h_ = Math.PI / 180;
export var g_ = new Vector3(0, -4, 0);
export var K = (e, t) => holePosition(e, t).add(g_);
export var __ = K;
export var v_ = (t, n, r) => new Vector3(t, n, r);
export var q = {
  red: `#d64a3a`,
  navy: `#2f3547`,
  black: `#2a2d38`,
  orange: `#f0a53a`,
  yellow: `#f0b53a`,
  green: `#3fae6a`,
  blue: `#3d6fc4`,
};
var y_ = (e) => [0, e * h_, 0];
export function b_(e, t, n) {
  let r = new Euler(...(n ?? [0, 0, 0]));
  return e.clone().applyEuler(r).add(t);
}
export function x_(e) {
  let t = new Quaternion().setFromUnitVectors(v_(0, 1, 0), e.clone().normalize());
  let n = new Euler().setFromQuaternion(t, `XYZ`);
  return [n.x, n.y, n.z];
}
export var S_ = BREADBOARD.width / 2;
export var C_ = -4 + BREADBOARD.height;
export var w_ = -3.4;
export var T_ = g_.z + BREADBOARD.depth / 2;
export var E_ = g_.z - BREADBOARD.depth / 2;
export var D_ = v_(-S_ + 15, -4, T_ + 11);
export var O_ = v_(6, -4, E_ - 17);
export var k_ = v_(-30, -4, E_ - 17);
export var A_ = y_(36);
var j_ = supplyLeadPoints();
function M_({ at: e, out: t }, n) {
  let r = b_(e, D_);
  return [
    r,
    r
      .clone()
      .addScaledVector(t, 0.8)
      .add(v_(0, 1.6, 0)),
    v_(n.x + (r.x - n.x) * 0.3, C_ + 2.4, T_ + 0.8),
    n.clone().add(v_(0, 1.6, 1)),
    n.clone().add(v_(0, -0.6, 0)),
  ];
}
export var N_ = M_(j_.red, K(3, `+F`));
export var P_ = M_(j_.black, K(1, `-F`));
export var F_ = {
  red: {
    tip: v_(S_ - 5, -2.65, E_ - 14),
    dir: v_(-1, 0, -0.3).normalize(),
  },
  black: {
    tip: v_(S_ - 6, -2.65, E_ - 9.5),
    dir: v_(-1, 0, -0.12).normalize(),
  },
};
export var I_ = {
  red: `#d64a3a`,
  black: `#2a2d38`,
};
export var L_ = 0.55;
export var R_ = v_(22, -4, T_ + 12);
export var z_ = y_(20);
export var B_ = (e) => b_(v_(e === `plus` ? -4.5 : 4.5, 20, -16.6).multiplyScalar(L_), R_, z_);
export function V_() {
  let e = new Group();
  let t = createMotor();
  t.scale.setScalar(L_);
  e.add(t);
  for (let n of [`tick`, `rest`, `part`, `anchor`, `reach`]) {
    e.userData[n] = t.userData[n];
  }
  return e;
}
export function H_(e, t) {
  return [
    e,
    e.clone().add(v_(0, 1.2, -1.5)),
    v_(e.x + (t.x - e.x) * 0.45, C_ + 5.5, T_ + 0.5),
    t.clone().add(v_(0, 2.2, 1.4)),
    t.clone().add(v_(0, -0.6, 0)),
  ];
}
export function U_(e) {
  return {
    tip: e.clone(),
    dir: v_(0, 1, 0),
  };
}
export function W_(e, t) {
  return {
    tip: e.clone(),
    dir: v_(t * 0.42, 1, 0).normalize(),
  };
}
export var G_ = {
  breadboard: {
    build: createBreadboard,
    at: g_,
  },
  battery: {
    key: `battery|3`,
    build: () => createPowerSupply(3),
    at: D_,
  },
  meter: {
    build: createBenchMeter,
    at: O_,
    rot: A_,
  },
};
var K_ = (e) => ledColours[e.color] ?? ledColours.red;
export var componentSpecs = {
  r1: {
    build: () => createResistor(220),
  },
  r2: {
    build: () => createResistor(220),
  },
  "led-red": {
    build: (e) => createLed(K_(e)),
    apply: (e, t) => setLedColour(e, K_(t)),
  },
  "led-red-2": {
    build: (e) => createLed(ledColours[e.color2] ?? ledColours.red),
    apply: (e, t) => setLedColour(e, ledColours[t.color2] ?? ledColours.red),
  },
  d1: {
    build: () => createDiode(),
  },
  c1: {
    build: (e) => createElectrolyticCapacitor(e.uf ?? 470),
  },
  c2: {
    build: () => createCeramicCapacitor(),
    apply: (e, t) => setCapacitorCode(e, joinDigits(t.d1 ?? 1, t.d2 ?? 0, t.zeros ?? 4)),
  },
  button: {
    build: () => createPushButton(),
    interact: {
      type: `press`,
      input: `button`,
    },
  },
  "led-green": {
    build: () => createLed(ledColours.green),
  },
  s1: {
    build: () => createSlideSwitch(),
  },
  s2: {
    build: () => createSlideSwitch(),
  },
  t1: {
    build: () => createTransistor(),
  },
  t2: {
    build: () => createTransistor(),
  },
  rb: {
    build: () => createResistor(47000),
  },
  touch: {
    build: createTouchPad,
    interact: {
      type: `press`,
      input: `button`,
    },
  },
  ldr: {
    build: createLdr,
  },
  lamp: {
    build: createDeskLamp,
  },
  therm: {
    build: () => createThermistor(),
    interact: {
      type: `press`,
      input: `button`,
    },
  },
  reed: {
    build: () => createReedSwitch(),
    apply: (e, t) => setReedSwitch(e, !!t.magnet),
  },
  magnet: {
    build: createMagnet,
    interact: {
      type: `toggle`,
      param: `magnet`,
    },
  },
  pot: {
    build: createPotentiometer,
    apply: (e, t) => X_(e, t.pot ?? 50),
  },
  trim: {
    build: createTrimmer,
    apply: (e, t) => X_(e, t.trim ?? 50),
    interact: {
      type: `knob`,
      param: `trim`,
      min: 0,
      max: 100,
      sweep: 270,
    },
  },
  hall: {
    build: createHallSwitch,
  },
  set: {
    build: () =>
      J_(
        createPushButton(`#3fae6a`),
        `Set button`,
        `Press it to set the latch: its output goes to 1, and stays there.`,
      ),
    interact: {
      type: `press`,
      input: `set`,
    },
  },
  reset: {
    build: () =>
      J_(
        createPushButton(`#e3604b`),
        `Reset button`,
        `Press it to reset the latch: its output goes back to 0, and stays there.`,
      ),
    interact: {
      type: `press`,
      input: `reset`,
    },
  },
};
function J_(e, t, n) {
  e.userData.part = {
    name: t,
    desc: n,
  };
  return e;
}
export var Y_ = [0, Math.PI, 0];
export function X_(e, t) {
  e.userData.knob.rotation.y = -((t / 100) * 270 - 135) * h_;
}
