import { formatCurrent } from "../../electronics.js";
import { C, D, E, O, S, T, Tt, _t, bt, ct, dt, ft, gt, ht, k, lt, ot, st, w, wt, yt } from "./symbols.js";

export function renderTransistorSwitchCircuit({
  on: e,
  base: t = `button`,
  pressed: n,
  rb: r,
  pot: i,
  ib: a,
  ic: o,
  lit: s,
  volts: c = `3 V`,
  darlington: l = false,
}) {
  let u = ``;
  u += S(`M62 112 L62 34 L330 34 L330 40 M330 92 L330 94 M62 168 L62 198 L330 198`);
  u += bt(62, 140, c);
  u += T(`r1`, D(330, 40, 90, E(O, -12, 12) + k()) + C(348, 70, `220 Ω`, `val`, `start`));
  u += T(
    `led-red`,
    D(330, 94, 90, E(44, -14, 14) + lt(s ? `#e8392e` : ``)) + C(352, 120, `LED`, `val`, `start`),
  );
  u += T(`t1`, ht(316, 168, e && o > 0.00001) + C(354, 178, l ? `T2` : `BC547`, `lbl`, `start`));
  let d = 294;
  let f = 168;
  if (l) {
    u += T(`t2`, ht(256, 138, e && a > 0) + C(246, 110, `T1`, `lbl`, `end`));
    u += S(`M270 168 L294 168 M270 108 L300 108 L300 138 L330 138`);
    u += w(330, 138);
    d = 234;
    f = 138;
  }
  let p = d - 64;
  u += S(`M110 34 L110 ${f} M${p + O} ${f} L${d} ${f}`);
  u += w(110, 34);
  if (t === `wire`) {
    u += S(`M110 ${f} L${p} ${f}`);
  } else if (t === `pot`) {
    u += S(`M162 ${f} L${p} ${f}`);
    u += T(`pot`, D(110, f, 0, E(O, -16, 16) + ct()) + C(120, f - 24, i, `val`, `start`));
  } else {
    u += S(`M156 ${f} L${p} ${f}`);
    u += T(
      t === `finger` ? `touch` : `button`,
      D(110, f, 0, E(46, -20, 6) + ft(n)) + C(133, f - 16, t === `finger` ? `your finger` : `button`, `lbl`),
    );
  }
  u += T(`rb`, D(p, f, 0, E(O, -12, 12) + k()) + C(p + O / 2, f - 14, r, `val`));
  if (e && o > 0.000001) {
    u += wt(280, 34, 0, `I<tspan class="sub">C</tspan> ${formatCurrent(o)}`, -9);
  }
  if (e && a > 0) {
    u +=
      wt(p - 10, f, 0, ``, 0) +
      C(p + O / 2, f + 20, `I<tspan class="sub">B</tspan> ${formatCurrent(a)}`, `flow-lbl`);
  }
  return Tt(u, e);
}
export function renderPnpSwitchCircuit({ on: e, pressed: t, rb: n, ib: r, ic: i, lit: a, volts: o = `3 V` }) {
  let s = ``;
  s += S(`M62 112 L62 34 L330 34 M330 138 L330 146 M330 198 L62 198 L62 168`);
  s += bt(62, 140, o);
  s += T(`t1`, gt(316, 64, e && i > 0.00001) + C(354, 74, `BC557`, `lbl`, `start`));
  s += T(
    `led-red`,
    D(330, 94, 90, E(44, -14, 14) + lt(a ? `#e8392e` : ``)) + C(352, 120, `LED`, `val`, `start`),
  );
  s += T(`r1`, D(330, 146, 90, E(O, -12, 12) + k()) + C(348, 176, `220 Ω`, `val`, `start`));
  s += S(`M282 64 L294 64 M156 64 L230 64 M110 64 L110 198`);
  s += w(110, 198);
  s += T(`button`, D(110, 64, 0, E(46, -20, 6) + ft(t)) + C(133, 86, `button`, `lbl`));
  s += T(`rb`, D(230, 64, 0, E(O, -12, 12) + k()) + C(256, 50, n, `val`));
  if (e && i > 0.000001) {
    s += wt(280, 34, 0, `I<tspan class="sub">C</tspan> ${formatCurrent(i)}`, -9);
  }
  if (e && r > 0) {
    s +=
      wt(224, 64, 180, ``, 0) + C(256, 94, `I<tspan class="sub">B</tspan> ${formatCurrent(r)}`, `flow-lbl`);
  }
  return Tt(s, e);
}
export function renderDelayCircuit({ on: e, pressed: t, c: n, vc: r, ib: i, ic: a, lit: o }) {
  let s = ``;
  s += S(`M62 112 L62 34 L240 34 M292 34 L330 34 L330 40 M330 84 L330 90 M62 168 L62 198 L330 198 L330 150`);
  s += bt(62, 140, `3 V`);
  s += T(`r1`, D(240, 34, 0, E(O, -12, 12) + k()) + C(266, 21, `220 Ω`, `val`));
  s += T(
    `led-red`,
    D(330, 40, 90, E(44, -14, 14) + lt(o ? `#e8392e` : ``)) + C(352, 66, `LED`, `val`, `start`),
  );
  s += T(`t1`, ht(316, 120, e && a > 0.00001) + C(354, 130, `BC547`, `lbl`, `start`));
  s += S(`M110 34 L110 120 M156 120 L196 120 L210 120 M262 120 L294 120`);
  s += w(110, 34) + w(196, 120) + w(286, 120);
  s += T(`button`, D(110, 120, 0, E(46, -20, 6) + ft(t)) + C(138, 102, `button`, `lbl`));
  s += S(`M196 120 L196 130 M196 176 L196 198`);
  s += T(
    `c1`,
    D(196, 130, 90, E(46, -14, 14) + dt()) + C(178, 150, n, `val`, `end`) + C(178, 168, r, `flow-lbl`, `end`),
  );
  s += w(196, 198);
  s += T(`rb`, D(210, 120, 0, E(O, -12, 12) + k()) + C(236, 106, `10 kΩ`, `val`));
  s += S(`M286 120 L286 132 M286 184 L286 198`);
  s += T(`rbe`, D(286, 132, 90, E(O, -12, 12) + k()) + C(272, 162, `33 kΩ`, `val`, `end`));
  s += w(286, 198);
  if (e && a > 0.000001) {
    s += wt(122, 34, 0, `I<tspan class="sub">C</tspan> ${formatCurrent(a)}`, -9);
  }
  if (e && i > 0) {
    s +=
      wt(206, 120, 0, ``, 0) + C(246, 190, `I<tspan class="sub">B</tspan> ${formatCurrent(i)}`, `flow-lbl`);
  }
  return Tt(s, e);
}
export function renderNotCircuit({ on: e, pressed: t, ib: n, ic: r, iled: i, lit: a }) {
  let o = ``;
  o += S(
    `M62 112 L62 34 L330 34 L330 40 M330 92 L330 120 M330 104 L380 104 L380 114 M380 158 L380 198 L62 198 L62 168`,
  );
  o += bt(62, 140, `3 V`);
  o += T(`r1`, D(330, 40, 90, E(O, -12, 12) + k()) + C(348, 70, `220 Ω`, `val`, `start`));
  o += T(
    `led-red`,
    D(380, 114, 90, E(44, -14, 14) + lt(a ? `#e8392e` : ``)) + C(370, 180, `LED`, `val`, `end`),
  );
  o += T(`t1`, ht(316, 150, e && r > 0.00001));
  o += w(330, 104);
  o += S(`M110 34 L110 150 M156 150 L230 150 M282 150 L294 150`);
  o += w(110, 34);
  o += T(`button`, D(110, 150, 0, E(46, -20, 6) + ft(t)) + C(133, 176, `button`, `lbl`));
  o += T(`rb`, D(230, 150, 0, E(O, -12, 12) + k()) + C(256, 136, `47 kΩ`, `val`));
  if (e && i > 0.00001) {
    o += wt(380, 106, 90, ``, 0) + C(372, 94, formatCurrent(i), `flow-lbl`, `end`);
  }
  if (e && r > 0.00001) {
    o += C(324, 118, `I<tspan class="sub">C</tspan> ${formatCurrent(r)}`, `flow-lbl`, `end`);
  }
  if (e && n > 0) {
    o += C(256, 176, `I<tspan class="sub">B</tspan> ${formatCurrent(n)}`, `flow-lbl`);
  }
  return Tt(o, e);
}
function qt() {
  return `${k()}${S(`M8 -26 L18 -14 M15 -15.6 L18.6 -13.4 L17.6 -17.2 M20 -28 L30 -16 M27 -17.6 L30.6 -15.4 L29.6 -19.2`, `sym thin`)}`;
}
function Jt() {
  return `${k()}${S(`M2 15 L9 15 L46 -15`, `sym thin`)}`;
}
export function renderNightLightCircuit({
  on: e,
  top: t,
  rl: n,
  vnode: r,
  ib: i,
  ic: a,
  lit: o,
  upper: s = `resistor`,
  lower: c = `ldr`,
}) {
  let l = ``;
  l += S(`M62 112 L62 34 L330 34 L330 40 M330 92 L330 94 M62 168 L62 198 L330 198`);
  l += bt(62, 140, `3 V`);
  l += T(`r1`, D(330, 40, 90, E(O, -12, 12) + k()) + C(348, 70, `220 Ω`, `val`, `start`));
  l += T(
    `led-red`,
    D(330, 94, 90, E(44, -14, 14) + lt(o ? `#e8392e` : ``)) + C(352, 120, `LED`, `val`, `start`),
  );
  l += T(`t1`, ht(316, 168, e && a > 0.00001) + C(354, 178, `BC547`, `lbl`, `start`));
  l += S(`M200 98 L200 128 M200 180 L200 198 M200 110 L260 110 L260 168 L294 168`);
  if (s === `trim`) {
    l += S(`M118 34 L118 44 M118 96 L118 110 L144 110 M196 110 L200 110`);
    l += T(`trim`, D(118, 44, 90, E(O, -16, 16) + ct()) + C(102, 74, t, `val`, `end`));
    l += T(`rb`, D(144, 110, 0, E(O, -12, 12) + k()) + C(200 - O / 2 - 4, 96, `10 kΩ`, `val`));
    l += w(118, 34);
  } else {
    l += S(`M200 34 L200 46`);
    let [e, n] = s === `ntc` ? [`therm`, Jt()] : [`rb`, k()];
    l += T(e, D(200, 46, 90, E(O, -16, 16) + n) + C(182, 76, t, `val`, `end`));
    l += w(200, 34);
  }
  let [u, d] = c === `resistor` ? [`rb`, k()] : [`ldr lamp`, qt()];
  l += T(u, D(200, 128, 90, E(O, c === `resistor` ? -12 : -30, 12) + d) + C(184, 168, n, `val`, `end`));
  l += w(200, 110) + w(200, 198);
  l += C(s === `trim` ? 206 : 192, s === `trim` ? 102 : 104, r, `flow-lbl`, s === `trim` ? `start` : `end`);
  if (e && a > 0.00002) {
    l += wt(280, 34, 0, `I<tspan class="sub">C</tspan> ${formatCurrent(a)}`, -9);
  }
  if (e && i > 1e-7) {
    l += C(277, 190, `I<tspan class="sub">B</tspan> ${formatCurrent(i)}`, `flow-lbl`);
  }
  return Tt(l, e);
}
export function renderPairCircuit({ on: e, join: t, r1: n, r2: r, reading: i }) {
  let a = ``;
  let o = 64;
  if (t === `parallel`) {
    o = 108;
    a += S(`M110 44 L110 ${o} M310 44 L310 ${o}`);
    for (let [e, t, i] of [
      [44, `r1`, n],
      [o, `r2`, r],
    ]) {
      a += S(`M110 ${e} L${210 - O / 2} ${e} M236 ${e} L310 ${e}`);
      a += T(t, D(210 - O / 2, e, 0, E(O, -12, 12) + k()) + C(210, e - 16, i, `val`));
    }
  } else {
    a += S(`M110 ${o} L${166 - O / 2} ${o} M192 ${o} L${254 - O / 2} ${o} M280 ${o} L310 ${o}`);
    a += T(`r1`, D(166 - O / 2, o, 0, E(O, -12, 12) + k()) + C(166, o - 18, n, `val`));
    a += T(`r2`, D(254 - O / 2, o, 0, E(O, -12, 12) + k()) + C(254, o - 18, r, `val`));
  }
  a += S(`M110 ${o} L110 172 L193 172 M227 172 L310 172 L310 ${o}`, `wire probe`);
  a += T(`meter`, D(210, 172, 0, yt(`Ω`)) + C(240, 150, i || `meter off`, i ? `flow-lbl` : `lbl`, `start`));
  a += w(110, o) + w(310, o);
  return Tt(a, e);
}
function Zt(e, t, n) {
  let r = (n, r) => `${ot(e + n)} ${ot(t + r)}`;
  return `${st(e - 26, t - 33, 48, 66)}<circle class="sym meter${n ? ` is-on` : ``}" cx="${ot(e + 2)}" cy="${ot(t)}" r="18"/>${S(`M${r(-22, 0)} L${r(-9, 0)} M${r(-9, -11)} L${r(-9, 11)}`, `sym`)}${S(`M${r(-4, -13)} L${r(-4, -6.5)} M${r(-4, -3.2)} L${r(-4, 3.2)} M${r(-4, 6.5)} L${r(-4, 13)}`, `sym thick`)}${S(`M${r(-4, -9.5)} L${r(14, -9.5)} L${r(14, -30)} M${r(-4, 9.5)} L${r(14, 9.5)} L${r(14, 30)} M${r(4, 0)} L${r(14, 0)} L${r(14, 9.5)}`, `sym`)}<path class="sym diode" d="M${r(-2.5, 0)} L${r(5, -3.6)} L${r(5, 3.6)} Z"/>`;
}
export function renderPullupCircuit({ on: e, pull: t, pressed: n, vg: r, floating: i, lit: a, current: o }) {
  let s = ``;
  s += S(`M62 112 L62 34 L330 34 L330 40 M330 92 L330 94 M62 168 L62 198 L330 198`);
  s += bt(62, 140, `3 V`);
  s += T(`r1`, D(330, 40, 90, E(O, -12, 12) + k()) + C(348, 70, `220 Ω`, `val`, `start`));
  s += T(
    `led-red`,
    D(330, 94, 90, E(44, -14, 14) + lt(a ? `#e8392e` : ``)) + C(352, 120, `LED`, `val`, `start`),
  );
  s += T(`t1`, Zt(316, 168, e && a) + C(354, 178, `2N7000`, `lbl`, `start`));
  s += S(`M200 110 L260 110 L260 168 L294 168`);
  let c = (e) => T(`button`, D(200, e, 90, E(46, -6, 22) + ft(n)) + C(226, e + 27, `button`, `lbl`, `start`));
  let l = (e, t) => T(`rp`, D(200, e, 90, E(O, -12, 12) + k()) + C(184, e + 30, t, `val`, `end`));
  if (t === `up`) {
    s += S(`M200 34 L200 46 M200 98 L200 110 L200 128 M200 174 L200 198`);
    s += l(46, `10 kΩ`) + c(128);
  } else {
    s += S(`M200 34 L200 52 M200 98 L200 110`);
    s += c(52);
    if (t === `down`) {
      s += S(`M200 110 L200 128 M200 180 L200 198`);
      s += l(128, `10 kΩ`);
      s += w(200, 198);
    }
  }
  s += w(200, 34) + w(200, 110);
  if (t === `up`) {
    s += w(200, 198);
  }
  s += C(214, 103, i ? `floating · ${r}` : `input ${r}`, i ? `warn` : `flow-lbl`, `start`);
  if (o) {
    s += wt(280, 34, 0, o, -9);
  }
  return Tt(s, e);
}
function $t() {
  return `${S(`M0 0 L16 0 M36 0 L52 0`, `sym`)}<path class="sym diode" d="M16 -10 L16 10 L35 0 Z"/>${S(`M30 -14 L35 -10 L35 10 L40 14`, `sym`)}`;
}
export function renderZenerCircuit({ on: e, volts: t, reverse: n, reading: r, current: i }) {
  let a = ``;
  a += S(`M62 46 L62 81 M62 137 L62 172`);
  a += bt(62, 109, t);
  a += S(`M62 46 L150 46 M202 46 L280 46 L280 83 M280 135 L280 172 L62 172`);
  a += T(`r1`, D(150, 46, 0, E(O, -12, 12) + k()) + C(176, 30, `220 Ω`, `val`));
  a += T(`d1`, _t(280, 83, 90, 52, n, E(52, -14, 14) + $t()) + C(262, 114, `4.7 V`, `val`, `end`));
  a += S(`M280 46 L384 46 L384 92 M384 126 L384 172 L280 172`, `wire probe`);
  a += T(`meter`, D(384, 109, 0, yt(`V`)) + C(334, 113, r || `meter off`, r ? `flow-lbl` : `lbl`));
  a += w(280, 46) + w(280, 172);
  if (n) {
    a += C(262, 131, `turned round`, `lbl`, `end`);
  }
  if (i) {
    a += wt(110, 46, 0, i, -9);
  }
  return Tt(a, e);
}
export function renderRgbCircuit({ on: e, mix: t, pots: n, current: r }) {
  let i = [50, 104, 158];
  let a = [`r`, `g`, `b`];
  let o = {
    r: `#e8392e`,
    g: `#3fbf6a`,
    b: `#3d7be0`,
  };
  let s = [`150 Ω`, `100 Ω`, `100 Ω`];
  let c = ``;
  c += S(`M66 76 L66 26 L120 26 L120 ${i[2]} M66 132 L66 198 L390 198 L390 ${i[0]}`);
  c += bt(66, 104, `4.5 V`);
  i.forEach((r, i) => {
    let l = a[i];
    let u = e && t && t[l].level > 0.25 ? o[l] : ``;
    c += S(`M120 ${r} L134 ${r} M186 ${r} L208 ${r} M260 ${r} L298 ${r} M342 ${r} L390 ${r}`);
    c += T(`pot-${l}`, D(134, r, 0, E(O, -16, 16) + ct()) + C(160, r + 26, n[i], `val`));
    c += T(`r${i + 1}`, D(208, r, 0, E(O, -12, 12) + k()) + C(234, r - 14, s[i], `val`));
    c += D(298, r, 0, lt(u));
    c += w(120, r) + w(390, r);
  });
  c += T(
    `rgb`,
    `<rect class="hit" x="282" y="26" width="76" height="160" rx="8"/><rect class="sym rgb-box" x="288" y="30" width="64" height="152" rx="6" style="fill:none;stroke-dasharray:4 4"/>`,
  );
  c += C(376, 22, `RGB LED`, `lbl`, `end`);
  if (r) {
    c += wt(92, 26, 0, r, -9);
  }
  return Tt(c, e);
}
export function nn(e, t, { minusTop: n = true, on: r = false } = {}) {
  let i = (n, r) => `${ot(e + n)} ${ot(t + r)}`;
  let a = n ? `−` : `+`;
  let o = n ? `+` : `−`;
  return `${st(e - 12, t - 34, 74, 68)}<path class="sym opamp${r ? ` is-on` : ``}" d="M${i(0, -30)} L${i(56, 0)} L${i(0, 30)} Z"/>${S(`M${i(-10, -14)} L${i(0, -14)} M${i(-10, 14)} L${i(0, 14)}`, `sym`)}${C(e + 9, t - 9.5, a, `sign`, `middle`)}${C(e + 9, t + 18.5, o, `sign`, `middle`)}`;
}
export function renderComparatorCircuit({ on: e, rl: t, vm: n, vp: r, high: i, current: a, rf: o = null }) {
  let s = ``;
  s += S(`M50 83 L50 22 L376 22 M50 139 L50 200 L376 200`);
  s += bt(50, 111, `3 V`);
  s += S(`M100 22 L100 30 M100 82 L100 138 M100 190 L100 200`);
  s += T(`r1`, D(100, 30, 90, E(O, -12, 12) + k()) + C(86, 60, `10 kΩ`, `val`, `end`));
  s += T(`r2`, D(100, 138, 90, E(O, -12, 12) + k()) + C(86, 168, `10 kΩ`, `val`, `end`));
  s += S(`M180 22 L180 24 M180 76 L180 138 M180 190 L180 200`);
  s += T(`ldr lamp`, D(180, 24, 90, E(O, -30, 12) + qt()) + C(164, 54, t, `val`, `end`));
  s += T(`rb`, D(180, 138, 90, E(O, -12, 12) + k()) + C(166, 168, `100 kΩ`, `val`, `end`));
  s += S(`M180 78 L230 78 M100 106 L230 106`);
  s += w(100, 22) + w(180, 22) + w(100, 200) + w(180, 200) + w(180, 78) + w(100, 106);
  s += C(188, 94, n, `flow-lbl`, `start`);
  s += C(108, 101, r, `flow-lbl`, `start`);
  s += T(
    `u1`,
    nn(240, 92, {
      on: i,
    }),
  );
  s += C(262, 52, `MCP6002`, `lbl`);
  s += S(`M296 92 L306 92 M358 92 L376 92 L376 120 M376 164 L376 200`);
  s += T(`r3`, D(306, 92, 0, E(O, -12, 12) + k()) + C(332, 78, `220 Ω`, `val`));
  s += T(
    `led-red`,
    D(376, 120, 90, E(44, -14, 14) + lt(i ? `#e8392e` : ``)) + C(356, 160, `LED`, `val`, `end`),
  );
  if (o) {
    s += S(`M302 92 L302 140 L284 140 M232 140 L200 140 L200 106`);
    s += T(`rf`, D(232, 140, 0, E(O, -12, 12) + k()) + C(258, 162, `Rf ${o}`, `val`));
    s += w(302, 92) + w(200, 106);
  }
  if (a) {
    s += wt(320, 200, 180, a, -8);
  }
  return Tt(s, e);
}
export function renderFollowerCircuit({ on: e, buffered: t, rl: n, reading: r }) {
  let i = ``;
  i += S(`M50 85 L50 30 L120 30 M50 141 L50 196 L380 196`);
  i += bt(50, 113, `3 V`);
  i += S(`M120 30 L120 40 M120 92 L120 134 M120 186 L120 196`);
  i += T(`r1`, D(120, 40, 90, E(O, -12, 12) + k()) + C(106, 70, `10 kΩ`, `val`, `end`));
  i += T(`r2`, D(120, 134, 90, E(O, -12, 12) + k()) + C(106, 164, `10 kΩ`, `val`, `end`));
  i += w(120, 113) + w(120, 196);
  if (t) {
    i += S(`M120 113 L150 113 L150 141 L186 141`);
    i += T(
      `u1`,
      nn(196, 127, {
        on: e,
      }),
    );
    i += S(`M252 127 L312 127 L312 138 M266 127 L266 74 L174 74 L174 113 L186 113`);
    i += w(266, 127);
    i += C(218, 89, `MCP6002`, `lbl`);
  } else {
    i += S(`M120 113 L312 113 L312 138`);
  }
  i += S(`M312 190 L312 196`);
  i += T(`rl`, D(312, 138, 90, E(O, -12, 12) + k()) + C(298, 168, `load ${n}`, `val`, `end`));
  let a = t ? 127 : 113;
  i += S(`M312 ${a} L380 ${a} L380 146 M380 180 L380 196`, `wire probe`);
  i += T(`meter`, D(380, 163, 0, yt(`V`)) + C(346, a - 7, r || `meter off`, r ? `flow-lbl` : `lbl`));
  i += w(312, a) + w(312, 196);
  return Tt(i, e);
}
export function renderAmplifierCircuit({ on: e, vin: t, rf: n, reading: r, gain: i }) {
  let a = ``;
  a += S(`M50 84 L50 24 L130 24 M50 140 L50 200 L386 200`);
  a += bt(50, 112, `3 V`);
  a += S(`M130 128 L130 200`);
  a += T(`r1`, D(130, 24, 90, E(O, -12, 12) + k()) + C(116, 54, `22 kΩ`, `val`, `end`));
  a += T(
    `pot`,
    `${st(114, 72, 50, 60)}${D(130, 76, 90, k())}${S(`M160 102 L142 102`, `sym`)}<path class="sym diode" d="M140 102 L147 98 L147 106 Z"/>${C(116, 106, `10 kΩ`, `val`, `end`)}`,
  );
  a += S(`M160 102 L226 102`);
  a += C(166, 95, t, `flow-lbl`, `start`);
  a += T(
    `u1`,
    nn(236, 116, {
      minusTop: false,
      on: e,
    }),
  );
  a += C(258, 76, `gain ${i}`, `lbl`);
  a += S(
    `M292 116 L322 116 L322 160 L310 160 M258 160 L212 160 L212 130 L226 130 M212 160 L212 164 M212 196 L212 200`,
  );
  a += T(`rf`, D(258, 160, 0, E(O, -12, 12) + k()) + C(284, 184, `Rf ${n}`, `val`));
  a += T(
    `rg`,
    D(212, 164, 90, `<g transform="scale(0.62 1)">${E(O, -12, 12)}${k()}</g>`) +
      C(198, 186, `Rg 10 kΩ`, `val`, `end`),
  );
  a += w(322, 116) + w(212, 160) + w(212, 200);
  a += S(`M322 116 L386 116 L386 141 M386 175 L386 200`, `wire probe`);
  a += T(`meter`, D(386, 158, 0, yt(`V`)) + C(354, 109, r || `meter off`, r ? `flow-lbl` : `lbl`));
  return Tt(a, e);
}
