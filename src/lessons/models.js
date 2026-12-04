import { schematicRenderers } from "../circuits/schematics/index.js";
import {
  ambientLightLevel,
  diodeBranchCurrent,
  diodeCurrent,
  formatCurrent,
  formatResistance,
  formatVoltage,
  ledBrightness,
  ledForwardVoltages,
  resistorBandColours,
  resistorMultipliers,
  resistorTolerances,
} from "../electronics.js";

export var RED_LED_FORWARD_VOLTAGE = ledForwardVoltages.red;
export var RED_LED_HEADROOM = 3 - RED_LED_FORWARD_VOLTAGE;
export var formatOneDecimal = (e) => e.toFixed(1);
export var formatSignedVoltage = (e) => formatVoltage(Math.abs(e) < 0.005 ? 0 : e).replace(`-`, `−`);
export var buildModeParameter = {
  key: `view`,
  part: `circuit`,
  label: `Build it`,
  type: `choice`,
  value: `picture`,
  options: [
    {
      value: `picture`,
      label: `Without a breadboard`,
      note: `Big parts and thick wires, laid out like the circuit diagram.`,
    },
    {
      value: `board`,
      label: `On a breadboard`,
      note: `The same circuit as you would really build it: a power supply, a breadboard and jumper wires.`,
    },
  ],
};
export var isBreadboardView = (e) => e.view === `board`;
export var powerSupplyComponent = (e) => [`battery`, isBreadboardView(e) ? `Power supply` : `Battery`, `3 V`];
export var wireComponent = (e, t, n) => [
  `wire`,
  isBreadboardView(e) ? `Jumper wires` : `Wires`,
  String(isBreadboardView(e) ? t : n),
];
export var Vn = {
  band1: `1st digit`,
  band2: `2nd digit`,
  band3: `3rd digit`,
  mult: `Multiplier`,
  tol: `Tolerance`,
};
function withCachedNote(e, t) {
  if (!t) {
    return e;
  }
  let n;
  return Object.defineProperty(e, "note", {
    get: () => (n ??= t()),
    enumerable: true,
    configurable: true,
  });
}
export var choiceParameter = (e, t, n, r, i, a) => ({
  key: e,
  part: t,
  label: n,
  type: `choice`,
  value: i,
  options: r.map((e) =>
    withCachedNote(
      {
        value: e,
        label: formatResistance(e),
      },
      a && (() => a(e)),
    ),
  ),
});
export var formatMultiplier = (e) =>
  e >= 1000000000
    ? `${e / 1000000000}G`
    : e >= 1000000
      ? `${e / 1000000}M`
      : e >= 1000
        ? `${e / 1000}k`
        : String(e);
export var extendedMultipliers = {
  ...resistorMultipliers,
  violet: 10000000,
  grey: 100000000,
  white: 1000000000,
};
export var extendedTolerances = {
  ...resistorTolerances,
  blue: 0.0025,
  violet: 0.001,
  grey: 0.0005,
};
export var bandOptions = (e, t) =>
  e.map((e) => ({
    value: e,
    label: t(e),
    color: resistorBandColours[e],
  }));
export var Jn = 10;
export var Yn = 12;
export function appendVoltageHistory(e, t, n = Yn) {
  e.t += t;
  if (e.t - (e.hist[e.hist.length - 1]?.[0] ?? -1) >= 0.05) {
    e.hist.push([e.t, e.vc]);
  }
  while (e.hist.length > 2 && e.hist[0][0] < e.t - n - 1) {
    e.hist.shift();
  }
}
export var Zn = (e, t = []) => ({
  points: e?.hist ?? [],
  now: e?.t ?? 0,
  seconds: Yn,
  max: 3,
  unit: `V`,
  label: `Capacitor voltage`,
  marks: t,
});
export var Qn = {
  small: 220,
  medium: 470,
  large: 1000,
};
export var $n = {
  narrow: 10000,
  medium: 4700,
  wide: 2200,
};
export var er = 1000;
export var tr = 10;
export var nr = {
  small: `Small`,
  medium: `Medium`,
  large: `Large`,
};
export var rr = {
  narrow: `Narrow`,
  medium: `Medium`,
  wide: `Wide`,
};
export var ir = 470;
export var ar = 4700;
export var or = (e) =>
  ({
    one: ir,
    series: ir / 2,
    parallel: ir * 2,
  })[e];
export var sr = 6;
export var cr = 50;
export var lr = 25;
export var ur = 470;
export var dr = 1;
export var fr = 0.06;
export var pr = (e) => sr * Math.sin(Math.PI * 2 * cr * e);
export var mr = (e, t, n, r) => ({
  key: `uf`,
  part: `c1`,
  label: `Capacitance`,
  type: `choice`,
  value: t,
  options: e.map((e) =>
    withCachedNote(
      {
        value: e,
        label: `${e} µF`,
      },
      n && (() => n(e)),
    ),
  ),
  ...r,
});
var hr = {
  coil: 2.5,
  k: 0.0021,
  friction: 0.00025,
  start: 0.00032,
  fan: 7.5e-10,
};
export function solveMotor(e, t) {
  let n = hr.coil + t;
  let r = e / n;
  if (hr.k * r <= hr.start) {
    return {
      amps: r,
      rpm: 0,
      stalled: true,
    };
  }
  let i = hr.fan;
  let a = (hr.k * hr.k) / n;
  let o = hr.friction - (hr.k * e) / n;
  let s = (-a + Math.sqrt(a * a - i * 4 * o)) / (i * 2);
  return {
    amps: (e - hr.k * s) / n,
    rpm: (s * 60) / (Math.PI * 2),
    stalled: false,
  };
}
export var _r = (e) => (e.stalled ? `stalled` : `${(Math.round(e.rpm / 10) * 10).toLocaleString(`en`)} rpm`);
export var vr = 200;
export var yr = 0.7;
export var br = 0.1;
export var xr = 0.8;
export function solveTransistor(e, t, { on: n = true, darlington: r = false } = {}) {
  let i = n ? diodeCurrent(e, t, r ? yr * 2 : yr) : 0;
  let a = diodeCurrent(e - (r ? xr : br), 220, RED_LED_FORWARD_VOLTAGE);
  let o = (r ? 40000 : vr) * i;
  return {
    ib: i,
    ic: Math.min(o, a),
    sat: a,
    saturated: o > a,
  };
}
var Cr = 1000000;
var wr = 100000;
export function Tr(e) {
  let t = 1 - e.pot / 100;
  let n = Math.round((Cr * (10 ** (t * 2) - 1)) / 99);
  return {
    rp: n,
    ...solveTransistor(3, n + wr),
  };
}
export function Er(e, t, n = 0.00005) {
  let r = e.sat / vr;
  let i = t ? e.ib : 0;
  let a = t ? e.ic : 0;
  return {
    kind: `xy`,
    label: `Current gain`,
    x: {
      label: `base current`,
      unit: `µA`,
      max: n * 1000000,
    },
    y: {
      label: `collector current`,
      unit: `mA`,
      max: 5,
    },
    curve: [
      [0, 0],
      [r * 1000000, e.sat * 1000],
      [n * 1000000, e.sat * 1000],
    ],
    point: [i * 1000000, a * 1000],
    notes: [
      {
        x: r * 1000000 * 0.5,
        y: e.sat * 1000 * 0.28,
        text: `× ${vr}: amplifying`,
      },
      {
        x: n * 1000000,
        y: e.sat * 1000 + 0.35,
        text: `saturated: fully on`,
        anchor: `end`,
      },
    ],
    reading: t ? `${formatCurrent(i)} in → ${formatCurrent(a)} out` : `switched off`,
  };
}
export var sampleCurve = (e, t, n, r = 64) =>
  Array.from(
    {
      length: r + 1,
    },
    (i, a) => {
      let o = t + ((n - t) * a) / r;
      return [o, e(o)];
    },
  );
export var xyChart = (e, t, n, r, i, a = {}) => ({
  kind: `xy`,
  label: e,
  x: t,
  y: n,
  curve: sampleCurve(r, t.from ?? 0, t.max),
  point: i,
  ...a,
});
export var kr = (e) => e * 1000;
export var ldrResistance = (e) => 1000000 / 10 ** ((e * 3) / 100);
var jr = 3950;
export var thermistorResistance = (e) => Math.exp(jr * (1 / (e + 273.15) - 1 / 298.15)) * 10000;
export var Nr = 22;
export var Pr = 34;
var Fr = 7e-15;
var Ir = 0.02585;
export var Lr = 10000;
export var Rr = 33000;
export var zr = 20;
export var Br = diodeCurrent(3 - br, 220, RED_LED_FORWARD_VOLTAGE);
export function Vr(e) {
  if (e <= 0) {
    return {
      ib: 0,
      iin: 0,
      vb: 0,
    };
  }
  let t = (e) => (Fr / vr) * Math.expm1(e / Ir);
  let n = 0;
  let r = e;
  for (let i = 0; i < 48; i++) {
    let i = (n + r) / 2;
    if (t(i) + i / Rr > (e - i) / Lr) {
      r = i;
    } else {
      n = i;
    }
  }
  return {
    ib: t(n),
    iin: (e - n) / Lr,
    vb: n,
  };
}
var Hr = {};
export function Ur(e) {
  if (Hr[e]) {
    return Hr[e];
  }
  let t = e * 0.000001;
  let n = 0.01;
  let r = 3;
  let i = null;
  let a = null;
  let o = [];
  for (let e = 0; e < 120 && a === null; e += n) {
    let { ib: s, iin: c } = Vr(r);
    let l = Math.min(vr * s, Br);
    if (i === null && l < Br * 0.999) {
      i = {
        t: e,
        vc: r,
      };
    }
    if (l < 0.00002) {
      a = e;
    }
    o.push([e, r]);
    r -= (c * n) / t;
  }
  Hr[e] = {
    pts: o,
    hold: i?.t ?? 0,
    vcHold: i?.vc ?? 0,
    out: a ?? 120,
  };
  return Hr[e];
}
export function Wr(e, t) {
  let n = Ur(e);
  let r = n.pts.find((e) => e[1] <= t);
  return Math.max(0, n.hold - (r ? r[0] : 0));
}
var Gr = 220;
export var Kr = 47000;
export var qr = 6;
export var Jr = [10, 22, 47, 100];
export var Yr = () => ({
  which: 1,
  q1: 0,
  q2: 0,
  vb1: 0,
  vb2: 0,
  vc1: 0,
  vc2: 0,
  i1: 0,
  i2: 0,
  irb1: 0,
  irb2: 0,
});
export function Xr(e, t, n, r) {
  if (e.which === 1) {
    e.vc1 = br;
    e.vb1 = yr;
    e.vb2 = e.vc1 - e.q1;
    e.irb2 = (3 - e.vb2) / Kr;
    e.q1 -= (e.irb2 * r) / t;
    e.vc2 = e.vb1 + e.q2;
    e.i2 = diodeBranchCurrent(3 - e.vc2, Gr, `green`);
    e.q2 += (e.i2 * r) / n;
    e.i1 = diodeBranchCurrent(3 - br, Gr, `red`);
    e.irb1 = (3 - yr) / Kr;
    if (e.vc1 - e.q1 >= yr) {
      e.which = 2;
    }
  } else {
    e.vc2 = br;
    e.vb2 = yr;
    e.vb1 = e.vc2 - e.q2;
    e.irb1 = (3 - e.vb1) / Kr;
    e.q2 -= (e.irb1 * r) / n;
    e.vc1 = e.vb2 + e.q1;
    e.i1 = diodeBranchCurrent(3 - e.vc1, Gr, `red`);
    e.q1 += (e.i1 * r) / t;
    e.i2 = diodeBranchCurrent(3 - br, Gr, `green`);
    e.irb2 = (3 - yr) / Kr;
    if (e.vc2 - e.q2 >= yr) {
      e.which = 1;
    }
  }
}
var Zr = {};
export function solveFlasher(e, t) {
  let n = `${e}|${t}`;
  if (Zr[n]) {
    return Zr[n];
  }
  let r = Yr();
  let i = 0.0005;
  let a = [];
  let o = 0;
  for (let n = 0, s = r.which; n < 60 && a.length < 9; n += i) {
    Xr(r, e * 0.000001, t * 0.000001, i);
    o = Math.min(o, r.vb1, r.vb2);
    if (r.which !== s) {
      a.push({
        t: n,
        to: r.which,
      });
      s = r.which;
    }
  }
  let s = a.length;
  let c = (e) => {
    for (let t = s - 1; t > 0; t--) {
      if (a[t - 1].to === e) {
        return a[t].t - a[t - 1].t;
      }
    }
    return 0;
  };
  Zr[n] = {
    red: c(1),
    green: c(2),
    low: o,
  };
  return Zr[n];
}
function $r(e, t) {
  let n = (t * 3) / (e + t);
  let r = (e * t) / (e + t);
  let i = (e) => (Fr / vr) * Math.expm1(e / Ir);
  let a = 0;
  let o = Math.max(0, n);
  for (let e = 0; e < 60; e++) {
    let e = (a + o) / 2;
    if (i(e) * r > n - e) {
      o = e;
    } else {
      a = e;
    }
  }
  let s = a;
  let c = Math.max(0, (n - s) / r);
  let l = diodeCurrent(3 - br, 220, RED_LED_FORWARD_VOLTAGE);
  return {
    vth: n,
    rth: r,
    vnode: s,
    ib: c,
    ic: Math.min(vr * c, l),
    sat: l,
  };
}
export var ei = (e) => (e * yr) / (3 - yr);
export var ti = (e) => (e * (3 - yr)) / yr;
export var ni = 100000;
export function ri(e, t = ni) {
  let n = ldrResistance(e);
  let r = $r(t, n);
  return {
    rl: n,
    ...r,
    divider: r.vnode / n,
  };
}
export var ii = (e) => (100 / 3) * Math.log10(1000000 / e);
export var ai = 100000;
var oi = 10000;
export var si = (e) => oi + (ai * e) / 100;
export var ci = 2400;
export function li(e) {
  let t = thermistorResistance(e);
  let n = $r(t, ci);
  return {
    rt: t,
    ...n,
    divider: n.vnode / ci,
  };
}
export var ui = (e) => (e >= 0.001 ? _i(true) : e >= 0.00002 ? `faint` : `dark`);
export var di = (e) =>
  e.ic >= 0.001
    ? `Enough for the base: ${formatCurrent(e.ib)} flows into it, and the transistor lets ${formatCurrent(e.ic)} through the LED${e.ic >= e.sat * 0.99 ? ` — as much as its 220 Ω allows` : ``}.`
    : e.ic >= 0.00002
      ? `Just about enough for the base: a trickle flows into it, and the LED only glows faintly (${formatCurrent(e.ic)}).`
      : `Below the ${formatOneDecimal(yr)} V or so the base needs, so almost no current flows into it and the LED stays dark.`;
export var fi = (e) => 1 / (1 / 298.15 + Math.log(e / 10000) / jr) - 273.15;
export var pi = 0.1;
export var mi = 0.003;
export function hi(e, t, n) {
  return `<table class="truth"><thead><tr>${e.map((e) => `<th>${e}</th>`).join(``)}</tr></thead><tbody>${t.map((e, t) => `<tr class="${t === n ? `is-now` : ``}">${e.map((e) => `<td>${e}</td>`).join(``)}</tr>`).join(``)}</tbody></table>`;
}
export var gi = (e) => (e ? `on` : `off`);
export var _i = (e) => (e ? `<b class="lit">lit</b>` : `dark`);
export var vi = 4.7;
var yi = 10;
var bi = 220;
export var xi = [3, 4.5, 6, 9];
export function Si(e, t) {
  let n = t !== `forward`;
  let r = diodeCurrent(e, bi + (n ? yi : 2), n ? vi : ambientLightLevel);
  return {
    i: r,
    vz: e - r * bi,
    reverse: n,
  };
}
var Ci = 4.5;
export var wi = {
  r: {
    name: `red`,
    vf: 2,
    fixed: 150,
    color: `#e8392e`,
  },
  g: {
    name: `green`,
    vf: 3,
    fixed: 100,
    color: `#3fbf6a`,
  },
  b: {
    name: `blue`,
    vf: 3,
    fixed: 100,
    color: `#3d7be0`,
  },
};
export var Ti = [`r`, `g`, `b`];
export var Ei = (e) => Math.round((1 - e / 100) * 10000);
export function Di(e) {
  let t = {};
  for (let n of Ti) {
    let r = wi[n];
    let i = Ei(e[n]);
    let a = diodeCurrent(Ci, r.fixed + i, r.vf);
    t[n] = {
      rp: i,
      i: a,
      level: Math.min(1, ledBrightness(a) / ledBrightness(diodeCurrent(Ci, r.fixed, r.vf))),
    };
  }
  return t;
}
export function Oi(e) {
  let t = Math.max(e.r.level, e.g.level, e.b.level);
  if (t < 0.12) {
    return `barely lit`;
  }
  let [n, r, i] = Ti.map((n) => e[n].level / t);
  let a = (e) => e > 0.7;
  let o = (e) => e > 0.35;
  if (a(n) && a(r) && a(i)) {
    return `white`;
  } else if (a(n) && a(r)) {
    return `yellow`;
  } else if (a(r) && a(i)) {
    return `cyan`;
  } else if (a(n) && a(i)) {
    return `magenta`;
  } else if (a(n)) {
    if (o(r)) {
      return `orange`;
    } else if (o(i)) {
      return `pink`;
    } else {
      return `red`;
    }
  } else if (a(r)) {
    if (o(n)) {
      return `lime`;
    } else if (o(i)) {
      return `sea green`;
    } else {
      return `green`;
    }
  } else if (o(n)) {
    return `purple`;
  } else if (o(r)) {
    return `sky blue`;
  } else {
    return `blue`;
  }
}
export var ki = {
  yellow: [1, 1, 0],
  cyan: [0, 1, 1],
  magenta: [1, 0, 1],
  white: [1, 1, 1],
};
export var Ai = (e) => `rgb(${Ti.map((t) => Math.round(e[t].level * 255)).join(`, `)})`;
var ji = 1;
export var Mi = 2;
export var Ni = diodeCurrent(3, 220, RED_LED_FORWARD_VOLTAGE);
export function Pi(e, t) {
  e.ghost.push([e.t, e.high ? 3 : 0], [e.t, t ? 3 : 0]);
  e.high = t;
  if (t) {
    e.flashes = (e.flashes ?? 0) + 1;
  }
}
export function Fi(e, t, { tc: n, td: r, top: i = 3, bottom: a = 0 }) {
  let o = t;
  for (let t = 0; o > 0 && t < 400; t++) {
    if (e.high) {
      let t = e.vc >= Mi ? 0 : n * Math.log((i - e.vc) / (i - Mi));
      if (t > o) {
        e.vc = i + (e.vc - i) * Math.exp(-o / n);
        e.t += o;
        o = 0;
      } else {
        e.t += t;
        o -= t;
        e.vc = Mi;
        Pi(e, false);
      }
    } else {
      let t = e.vc <= ji ? 0 : r * Math.log((e.vc - a) / (ji - a));
      if (t > o) {
        e.vc = a + (e.vc - a) * Math.exp(-o / r);
        e.t += o;
        o = 0;
      } else {
        e.t += t;
        o -= t;
        e.vc = ji;
        Pi(e, true);
      }
    }
  }
  e.t += o;
}
export function Ii(e) {
  if (e.t - (e.hist[e.hist.length - 1]?.[0] ?? -1) >= 0.04) {
    e.hist.push([e.t, e.vc]);
    e.ghost.push([e.t, e.high ? 3 : 0]);
  }
  let t = e.t - Yn - 1;
  while (e.hist.length > 2 && e.hist[0][0] < t) {
    e.hist.shift();
  }
  while (e.ghost.length > 2 && e.ghost[0][0] < t) {
    e.ghost.shift();
  }
}
export var Li = (e, t, n = true) => ({
  points: e?.hist ?? [],
  ghost: n ? (e?.ghost ?? []) : [],
  now: e?.t ?? 0,
  seconds: Yn,
  max: 3,
  unit: `V`,
  label: `Capacitor voltage`,
  marks: t,
});
export var Ri = [
  {
    y: Mi,
    label: `⅔: the output switches off`,
  },
  {
    y: ji,
    label: `⅓: on again`,
  },
];
export var zi = [1000, 10000, 47000];
export var Bi = [10000, 47000, 100000];
export var Vi = [10, 47, 100];
export function astableTiming(e, t, n) {
  let r = n * 0.000001;
  let i = Math.LN2 * (e + t) * r;
  let a = Math.LN2 * t * r;
  return {
    th: i,
    tl: a,
    f: 1 / (i + a),
    duty: i / (i + a),
  };
}
export var Ui = (e) => (e < 1 ? `${Math.round(e * 1000)} ms` : `${e.toFixed(e < 10 ? 2 : 1)} s`);
export var Wi = (e) =>
  e >= 1000
    ? `${(e / 1000).toFixed(e >= 10000 ? 1 : 2)} kHz`
    : e >= 10
      ? `${Math.round(e)} Hz`
      : `${e.toFixed(2)} Hz`;
export var Gi = [10000, 47000, 100000];
export var Ki = [10, 47, 100];
var qi = 1e-7;
export var Ji = (e) => 1000 + Math.round((1 - e / 100) * 10000);
export var Yi = (e) => 1 / (Math.LN2 * (1000 + Ji(e) * 2) * qi);
var Xi = [`C`, `C♯`, `D`, `D♯`, `E`, `F`, `F♯`, `G`, `G♯`, `A`, `A♯`, `B`];
export var Zi = 2 ** (39 / 12) * 440;
export function Qi(e) {
  let t = Math.round(Math.log2(e / 440) * 12) + 57;
  if (t > 96) {
    return null;
  } else {
    return `${Xi[((t % 12) + 12) % 12]}${Math.floor(t / 12)}`;
  }
}
var $i = 1e-7;
var ea = 10000;
var ta = Math.log((3 - ambientLightLevel - ji) / (3 - ambientLightLevel - Mi));
export function na(e) {
  let t = (ea * e) / 100;
  let n = ea - t;
  let r = ta * (1000 + t) * $i;
  let i = ta * n * $i;
  return {
    ra: t,
    rb: n,
    th: r,
    tl: i,
    f: 1 / (r + i),
    duty: r / (r + i),
  };
}
export var ra = 0.8999999999999999;
export var ia = 2.0999999999999996;
export var aa = 1.5;
export var oa = diodeCurrent(3, 220, RED_LED_FORWARD_VOLTAGE);
export var sa = (e) => 3 / (1 + Math.exp(-(e - aa) / 0.025));
var ca = {
  not: (e) => !e,
  and: (e, t) => e && t,
  or: (e, t) => e || t,
  nand: (e, t) => !e || !t,
  xor: (e, t) => e !== t,
};
var la = {
  not: `74HC04`,
  and: `74HC08`,
  or: `74HC32`,
  nand: `74HC00`,
  xor: `74HC86`,
};
export var N = (e) => +!!e;
export var ua = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
];
export function da(e, t, n, r, i) {
  return {
    kind: `truth`,
    label: e,
    head: t,
    rows: n,
    now: r,
    reading: i,
  };
}
function fa(e, t, n) {
  let r = e.toUpperCase();
  if (e === `not`) {
    return da(
      `${r} gate · every case`,
      [`A`, `Y`],
      [
        [0, 1],
        [1, 0],
      ],
      N(t),
      `A = ${N(t)} → Y = ${N(!t)}`,
    );
  }
  let i = ca[e];
  return da(
    `${r} gate · every case`,
    [`A`, `B`, `Y`],
    ua.map(([e, t]) => [N(e), N(t), N(i(e, t))]),
    ua.findIndex(([e, r]) => e === t && r === n),
    `A = ${N(t)}, B = ${N(n)} → Y = ${N(i(t, n))}`,
  );
}
var pa = [`not`, `and`, `or`, `xor`];
var ma = {
  not: {
    explain: `The NOT gate turns its input round: a 1 in gives a 0 out, and a 0 in gives a 1.`,
    rule: `Out is the opposite of in`,
    short: `Gives the<br />opposite.`,
    maths: (e) => `
          <p>The rule: <b>Y = NOT A</b>. A 1 in gives a 0 out; a 0 in gives a 1 out. One input has two ways to be, so the whole table is two rows:</p>
          ${hi(
            [`A`, `Y = NOT A`],
            [
              [0, 1],
              [1, 0],
            ],
            N(e.a),
          )}
          <p>Now A = ${N(e.a)}, so Y = <b>${N(e.y)}</b>: the LED is ${e.y ? `lit` : `dark`}.</p>
          <p class="note">Inside, a NOT gate is a couple of transistors — the Transistors tutorial’s NOT gate is one made from a single transistor. This chip, the 74HC04, holds six of them.</p>`,
  },
  and: {
    explain: `The AND gate gives a 1 only when A and B are both 1 — like a door with two locks, which opens only when both are unlocked.`,
    rule: `1 only when both inputs are 1`,
    short: `1 only if both<br />inputs are 1.`,
    maths: (e) => `
          <p>The rule: <b>Y = A AND B</b>. Two inputs can be set four ways, and only one of them — both 1 — gives a 1:</p>
          ${hi(
            [`A`, `B`, `Y = A AND B`],
            ua.map(([e, t]) => [N(e), N(t), N(e && t)]),
            ua.findIndex(([t, n]) => t === e.a && n === e.b),
          )}
          <p>Now A = ${N(e.a)} and B = ${N(e.b)}, so Y = <b>${N(e.y)}</b>.</p>
          <p class="note">Two switches one after the other do the same thing with the current itself (the Switches tutorial’s AND & OR lesson). A gate does it with 0s and 1s, so its output can feed the next gate.</p>`,
  },
  or: {
    explain: `The OR gate gives a 1 when A or B is 1, or both — like a doorbell with a button at the front door and one at the back: either one rings it.`,
    rule: `1 when either input is 1`,
    short: `1 if either<br />input is 1.`,
    maths: (e) => `
          <p>The rule: <b>Y = A OR B</b>. Three of the four ways give a 1; only both 0 gives a 0:</p>
          ${hi(
            [`A`, `B`, `Y = A OR B`],
            ua.map(([e, t]) => [N(e), N(t), N(e || t)]),
            ua.findIndex(([t, n]) => t === e.a && n === e.b),
          )}
          <p>Now A = ${N(e.a)} and B = ${N(e.b)}, so Y = <b>${N(e.y)}</b>.</p>
          <p class="note">Two switches side by side do the same with the current itself (the Switches tutorial’s AND & OR lesson).</p>`,
  },
  xor: {
    explain: `The XOR gate — “exclusive OR” — asks one question: are the two inputs different? One 1 and one 0 gives a 1; both the same gives a 0.`,
    rule: `1 when the inputs differ`,
    short: `1 if the inputs<br />differ.`,
    maths: (e) => `
          <p>The rule: <b>Y = A XOR B</b>: a 1 when the inputs differ, a 0 when they match.</p>
          ${hi(
            [`A`, `B`, `Y = A XOR B`],
            ua.map(([e, t]) => [N(e), N(t), N(e !== t)]),
            ua.findIndex(([t, n]) => t === e.a && n === e.b),
          )}
          <p>Now A = ${N(e.a)} and B = ${N(e.b)}, so Y = <b>${N(e.y)}</b>.</p>
          <p>Adding two binary digits: the digit in that column is A XOR B, and what carries into the next column is A AND B.</p>
          <div class="eq">${N(e.a)} + ${N(e.b)} = <b>${N(e.a && e.b)}${N(e.a !== e.b)}</b> in binary (carry ${N(e.a && e.b)}, sum ${N(e.a !== e.b)})</div>
          <p class="note">That pair — an XOR and an AND — is a half adder. Chain them and a chip adds whole numbers.</p>`,
  },
};
export function createLogicGatesLesson() {
  return {
    id: `gates`,
    title: `Logic gates`,
    cardTitle: `1. Logic<br />gates`,
    thumb: `gates`,
    heading: `Logic gates: NOT, AND, OR, XOR`,
    lede: `A logic gate is a tiny decision-maker on a chip. Everything it deals in is one of two values: 1, the wire at +3 V, or 0, the wire at 0 V.

Each kind of gate has its own rule for turning its inputs into its output. There are four kinds to try in this lesson, listed below: switch between them under Build it in the Circuit tab.

Flip switches A and B to set the inputs and watch the LED, the output. The table over the view shows every case, the one you are in lit up.`,
    features: [
      [`logic`, `NOT: the output is the opposite of the input`],
      [`logic`, `AND: 1 only when both inputs are 1`],
      [`logic`, `OR: 1 when either input is 1`],
      [`logic`, `XOR: 1 when the two inputs differ`],
    ],
    components: (e) => {
      let t = e.gate !== `not`;
      return [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `${la[e.gate]} chip`, `${t ? `four` : `six`} ${e.gate.toUpperCase()} gates (one used)`],
        t ? [`switch`, `Slide switches`, `2 · A and B`] : [`switch`, `Slide switch`, `A`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `on the output`],
        [`wire`, `Jumper wires`, t ? `10` : `7`],
      ];
    },
    params: [
      {
        key: `gate`,
        part: `u1`,
        label: `Gate type`,
        type: `choice`,
        value: `not`,
        circuitTab: true,
        options: pa.map((e) => ({
          value: e,
          label: e.toUpperCase(),
          note: `${ma[e].rule}.`,
        })),
      },
      {
        key: `a`,
        part: `s1`,
        label: `A is 1`,
        type: `toggle`,
        value: false,
      },
      {
        key: `b`,
        part: `s2`,
        label: `B is 1`,
        type: `toggle`,
        value: false,
      },
    ],
    chart: true,
    solve(e) {
      let t = e.gate;
      let n = t !== `not`;
      let r = !!e.a;
      let i = n && !!e.b;
      let a = n ? ca[t](r, i) : !r;
      let o = a ? oa : 0;
      return {
        a: r,
        b: i,
        y: a,
        iled: o,
        leds: {
          "led-red": o,
        },
        plates: {
          u1: a,
        },
        flows: {
          led: o,
        },
        chart: fa(t, r, i),
        labels: [
          {
            part: `s1`,
            text: `A = ${N(r)}`,
          },
          ...(n
            ? [
                {
                  part: `s2`,
                  text: `B = ${N(i)}`,
                },
              ]
            : []),
          {
            part: `led-red`,
            text: `Y = ${N(a)}`,
          },
        ],
      };
    },
    maths: (e, t) => `
          <p>${ma[e.gate].explain}</p>${ma[e.gate].maths(t)}`,
    schematic: (e, t, n) =>
      schematicRenderers.logicGates({
        on: n,
        gate: e.gate,
        a: t.a,
        b: t.b,
        y: t.y,
      }),
    callouts: [
      {
        anchor: `part:s1`,
        icon: `switch`,
        title: `Switch A`,
        body: `Click it to flip<br />it: 1 or 0.`,
        x: -505,
        y: -372,
        w: 238,
        side: `bottom`,
        at: 90,
        leg: 40,
        ring: true,
      },
      {
        anchor: `part:u1`,
        icon: `logic`,
        title: `The Gate`,
        body: `Pick its type in<br />the Circuit tab.`,
        x: -160,
        y: -372,
        w: 238,
        side: `bottom`,
        at: 150,
        leg: 30,
        ring: true,
      },
      {
        anchor: `part:led-red`,
        icon: `led`,
        title: `Output Y`,
        body: `Lit for a 1,<br />dark for a 0.`,
        x: 210,
        y: -372,
        w: 238,
        side: `bottom`,
        at: 50,
        leg: 30,
        ring: true,
      },
      {
        anchor: `part:s2`,
        icon: `switch`,
        title: `Switch B`,
        body: `Click it to flip<br />it: 1 or 0.`,
        x: -505,
        y: 0,
        w: 238,
        side: `right`,
        at: 50,
        leg: 36,
        ring: true,
      },
    ],
  };
}
export var ga = [`abcdef`, `bc`, `abdeg`, `abcdg`, `bcfg`, `acdfg`, `acdefg`, `abc`, `abcdefg`, `abcdfg`];
export var _a = `abcdefg`;
var va = 100000;
var opAmpOutput = (e, t) => Math.min(3, Math.max(0, 3 / 2 + va * (e - t)));
export var ba = 100000;
export var xa = 10000;
export var Sa = (e) => (ba * 3) / (ba + ldrResistance(e));
export function Ca(e, t) {
  if (!t) {
    return 3 / 2;
  }
  let n = 2 / xa + 1 / t;
  return (3 / xa + e / t) / n;
}
var wa = (e) => ba * (3 / e - 1);
export function Ta(e, t = 0, n = false) {
  let r = Sa(e);
  let i = n ? 3 : 0;
  let a = Ca(i, t);
  for (let e = 0; e < 4; e++) {
    i = opAmpOutput(a, r);
    a = Ca(i, t);
  }
  return {
    rl: ldrResistance(e),
    vm: r,
    vp: a,
    vout: i,
    iled: diodeCurrent(i, 220, RED_LED_FORWARD_VOLTAGE),
  };
}
export var Ea = [0, 100000, 47000];
export var Da = 1.2;
export var Oa = (e) => ii(wa(e));
export var ka = (e) => {
  let t = (xa * e) / (xa + e);
  return (t * 3) / (xa + t);
};
export var Aa = [1000, 4700, 10000];
var ja = 10000;
export var Ma = 10000;
var Na = (ja * 3) / 32000;
export var Pa = (e) => (Na * e) / 100;
export var Fa = [10000, 22000, 47000, 100000];
export var Ia = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export var La = [...Ia.map((e) => Math.round(e * 1000)), 10000];
export var Ra = (e, t, n) => (e === `parallel` ? (t * n) / (t + n) : t + n);
export function za(e) {
  let t = 10 ** Math.floor(Math.log10(e));
  return [...Ia, 10]
    .map((e) => e * t)
    .reduce((t, n) => (Math.abs(Math.log(n / e)) < Math.abs(Math.log(t / e)) ? n : t));
}
export var Ba = 10000;
var Va = [1.5, 2.4];
var Ha = diodeCurrent(3, 220, RED_LED_FORWARD_VOLTAGE);
export function Ua(e) {
  let t = Math.min(1, Math.max(0, (e - Va[0]) / (Va[1] - Va[0])));
  return t * t * (3 - t * 2) * Ha;
}
export var Wa = (e) => (e >= 2 ? `high` : e <= 0.8 ? `low` : `in between`);
export var Ga = {
  0.25: {
    label: `¼ W`,
    theta: 300,
    tau: 4,
  },
  1: {
    label: `1 W`,
    theta: 90,
    tau: 9,
  },
};
export var Ka = 260;
export var qa = 20;
export var Ja = [10, 22, 47, 100];
export var Ya = (e) => `${e.ohms}|${e.watts}`;
export var Xa = (e) => `${e < 0.1 ? e.toFixed(3) : e.toFixed(2)} W`;
export function Za(e, t) {
  let n = Nr + e * Ga[t].theta;
  if (n >= Ka) {
    return [`burns out`, n];
  } else if (e > t) {
    return [`too hot: over its rating`, n];
  } else if (e > t / 2) {
    return [`hot, within its rating`, n];
  } else {
    return [`warm, well within its rating`, n];
  }
}
export var Qa = (e) => Math.max(0, Math.min(1, (e - 40) / 220));
export var $a = 1000;
var eo = 10000;
export var to = {
  1500: `A`,
  3300: `B`,
  6800: `C`,
};
export var no = (e) => (eo * e.pot) / 100;
export var ro = (e, t) => (t * 3) / ((eo * e) / 100 + t) - 3 / 2;
export var io = 10;
export var ao = 3 / io;
export function oo(e) {
  let t = Math.max(0, e) / ao;
  let n = Math.min(1.1, t ** 1.7);
  if (n < 0.08) {
    return 0;
  } else {
    return n;
  }
}
var so = (e) => e * 0.018 * e;
export var co = (e) => so(oo(e));
export var lo = (e) => e * 0.04;
export var uo = () => ({
  t: 0,
});
export var fo = (e, t, n) => {
  e.t += n;
};
export var po = {
  copper: {
    ohms: 0.001,
    label: `Copper`,
    note: `A conductor: the bulb is as bright as with a plain wire.`,
  },
  clip: {
    ohms: 0.01,
    label: `Paper clip`,
    note: `Steel conducts too: no difference you could see.`,
  },
  graphite: {
    ohms: 5,
    label: `Pencil lead`,
    note: `Graphite (carbon) conducts, but resists far more than metal: the bulb dims.`,
  },
  wood: {
    ohms: 100000000000,
    label: `Wood`,
    note: `Dry wood is an insulator: practically no current, no light.`,
  },
  rubber: {
    ohms: 100000000000000,
    label: `Rubber`,
    note: `An insulator: practically no current, no light.`,
  },
};
export var mo = (e) => (e >= 1000000000 ? `over 1,000,000,000 Ω` : e < 0.1 ? `${e} Ω` : formatResistance(e));
var ho = {
  100: 3.6,
  220: 2.9,
  470: 2.2,
  1000: 1.6,
};
export var go = (e) => ho[e] ?? 3;
export var _o = 0.5;
export var vo = 0.05;
export var yo = {
  open: {
    label: `Open`,
    note: `The switch leaves a gap: the circuit is incomplete, so no current flows.`,
  },
  closed: {
    label: `Closed`,
    note: `The circuit is complete: current flows and the bulb lights.`,
  },
  short: {
    label: `Short`,
    note: `A bare wire straight across the battery: nearly all the current takes that easy path, the bulb stays dark and the battery heats up.`,
  },
  series: {
    label: `Series`,
    note: `One path through both bulbs: the same current flows through each, and both are dim.`,
  },
  parallel: {
    label: `Parallel`,
    note: `A separate path for each bulb: each gets the full 3 V and shines as brightly as one on its own.`,
  },
  combination: {
    label: `Combination`,
    note: `A mix: one bulb in series with a parallel pair.`,
  },
};
export function bo(e) {
  let t = io;
  if (e === `open`) {
    return {
      amps: 0,
      bulbs: [0],
    };
  }
  if (e === `closed`) {
    return {
      amps: 3 / t,
      bulbs: [3 / t],
    };
  }
  if (e === `short`) {
    let e = (vo * t) / 10.05;
    let n = 3 / 0.5497512437810945;
    let r = n * e;
    return {
      amps: n,
      bulbs: [r / t],
      short: r / vo,
      terminal: r,
    };
  }
  if (e === `series`) {
    return {
      amps: 3 / 20,
      bulbs: [3 / 20, 3 / 20],
    };
  }
  if (e === `parallel`) {
    return {
      amps: 6 / t,
      bulbs: [3 / t, 3 / t],
    };
  }
  let n = 3 / 15;
  return {
    amps: n,
    bulbs: [n, n / 2, n / 2],
  };
}
export var xo = 2;
export var So = 30;
var Co = (e) => (e >= 0.1 ? 1.2 + e * 0.3 : Math.max(0, e) * 12);
export function wo(e, t) {
  let n = e === `series` ? Co(t[0]) + Co(t[1]) : Co(t[0]);
  let r = n / io;
  return {
    volts: n,
    amps: r,
    each: e === `parallel` ? r / 2 : r,
  };
}
export var To = (e) => (xo / wo(e, [1, 1]).each).toFixed(e === `parallel` ? 0 : 1);
var Eo = 3;
export var Do = 0.03;
export var Oo = (e, t) => (e.mode === `ac` ? Eo * Math.sin(Math.PI * 2 * e.freq * t) : 3);
export var ko = (e) =>
  e >= 0 ? diodeCurrent(e, 220, ledForwardVoltages.red) : -diodeCurrent(-e, 220, ledForwardVoltages.green);
export var Ao = (e) => (Math.abs(e) < 0.05 ? `0.0 V` : `${e >= 0 ? `+` : `−`}${Math.abs(e).toFixed(1)} V`);
export function jo(e, t) {
  let n = t.mode === `ac` && t.freq >= 10 ? 0.25 : 4;
  let r = e?.t ?? 0;
  let i = [];
  for (let e = 0; e <= 320; e++) {
    let a = r - n + (e * n) / 320;
    i.push([a, Oo(t, a)]);
  }
  return {
    points: i,
    now: r,
    seconds: n,
    max: Eo,
    min: -3,
    unit: `V`,
    label: `Source voltage`,
    grid: [Eo, 0, -3],
  };
}
export var Mo = 20;
export var No = 0.2;
export var Po = {
  battery: {
    label: `Battery · V`,
    dial: `vdc`,
    mode: `volts`,
    socket: `v`,
    dialName: `V⎓ (DC volts)`,
    sockets: `black in COM, red in VΩmA`,
    probes: `red on the battery’s +, black on its −`,
    note: `The battery’s voltage: the probes on its two ends.`,
    reading: () => ({
      digits: (3).toFixed(2),
      unit: `V`,
    }),
  },
  vres: {
    label: `Resistor · V`,
    dial: `vdc`,
    mode: `volts`,
    socket: `v`,
    dialName: `V⎓ (DC volts)`,
    sockets: `black in COM, red in VΩmA`,
    probes: `one on each side of the resistor, red on the side nearer +`,
    note: `The voltage across the resistor: one probe each side of it, with the circuit running.`,
    reading: (e) => ({
      digits: (e * Mo).toFixed(2),
      unit: `V`,
    }),
  },
  vbulb: {
    label: `Bulb · V`,
    dial: `vdc`,
    mode: `volts`,
    socket: `v`,
    dialName: `V⎓ (DC volts)`,
    sockets: `black in COM, red in VΩmA`,
    probes: `one on each side of the bulb, red on the side nearer +`,
    note: `The voltage across the bulb: one probe each side of it.`,
    reading: (e) => ({
      digits: (e * io).toFixed(2),
      unit: `V`,
    }),
  },
  current: {
    label: `Current · A`,
    dial: `a`,
    mode: `amps`,
    socket: `a`,
    dialName: `10A (current)`,
    sockets: `black in COM, red moved to 10A`,
    probes: `in the gap where a wire was taken out`,
    note: `The current: open the circuit and put the meter in the gap, so the current flows through it.`,
    reading: (e) => ({
      digits: e.toFixed(2),
      unit: `A`,
    }),
  },
  resistance: {
    label: `Resistance · Ω`,
    dial: `ohms`,
    mode: `ohms`,
    socket: `v`,
    dialName: `Ω (ohms)`,
    sockets: `black in COM, red in VΩmA`,
    probes: `on the resistor’s two ends, out of the circuit`,
    note: `A resistance: the part taken out of the circuit, no power on it.`,
    reading: () => ({
      digits: (20.2).toFixed(1),
      unit: `Ω`,
    }),
  },
  continuity: {
    label: `Continuity`,
    dial: `cont`,
    mode: `cont`,
    socket: `v`,
    dialName: `•))) (continuity)`,
    sockets: `black in COM, red in VΩmA`,
    probes: `on the wire’s two ends`,
    note: `Is it connected end to end? A beep says yes.`,
    reading: () => ({
      digits: (0.21000000000000002).toFixed(1),
      unit: `Ω`,
    }),
  },
};
export function potentiometerResistance(e) {
  return Math.round((1 - e.pot / 100) * 10000);
}
