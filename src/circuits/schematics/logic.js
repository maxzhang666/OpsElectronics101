import { nn } from "./semiconductors.js";
import { C, D, E, O, S, T, Tt, bt, dt, ft, k, lt, mt, ot, st, w } from "./symbols.js";
import { sn } from "./timer.js";

var un = (e, t) => S(`M${e - 9} ${t} L${e + 9} ${t}`, `sym`) + C(e, t - 6, `+3 V`, `tag-lbl`);
var dn = (e, t) =>
  S(
    `M${e - 10} ${t} L${e + 10} ${t} M${e - 6} ${t + 4} L${e + 6} ${t + 4} M${e - 2.5} ${t + 8} L${e + 2.5} ${t + 8}`,
    `sym`,
  );
function fn(e = 56, t = 112) {
  return (
    S(`M${e} ${t - 28} L${e} ${t - 48} M${e} ${t + 28} L${e} ${t + 46}`) +
    un(e, t - 48) +
    dn(e, t + 46) +
    bt(e, t, `3 V`)
  );
}
var pn = {
  and: 34,
  nand: 42,
  or: 38,
  xor: 44,
  not: 34,
};
var mn = (e, t) => t + pn[e] + 12;
function hn(e, t, n, r = false) {
  let i = (e, r) => `${ot(t + e)} ${ot(n + r)}`;
  let a = `sym opamp${r ? ` is-on` : ``}`;
  let o = pn[e];
  let s = st(t - 12, n - 20, o + 26, 40);
  let c = 0;
  if (e === `and` || e === `nand`) {
    s += `<path class="${a}" d="M${i(0, -16)} L${i(18, -16)} A16 16 0 0 1 ${i(18, 16)} L${i(0, 16)} Z"/>`;
  } else if (e === `not`) {
    s += `<path class="${a}" d="M${i(0, -14)} L${i(26, 0)} L${i(0, 14)} Z"/>`;
  } else {
    let t = e === `xor` ? 6 : 0;
    s += `<path class="${a}" d="M${i(t, -16)} Q${i(t + 22, -16)} ${i(t + 38, 0)} Q${i(t + 22, 16)} ${i(t, 16)} Q${i(t + 8, 0)} ${i(t, -16)} Z"/>`;
    if (t) {
      s += S(`M${i(0, -16)} Q${i(8, 0)} ${i(0, 16)}`, `sym`);
    }
    c = 3;
  }
  if (e === `nand` || e === `not`) {
    s += `<circle class="sym" cx="${ot(t + o - 4)}" cy="${ot(n)}" r="4"/>`;
  }
  s += S(
    e === `not` ? `M${i(-12, 0)} L${i(0, 0)}` : `M${i(-12, -8)} L${i(c, -8)} M${i(-12, 8)} L${i(c, 8)}`,
    `sym`,
  );
  s += S(`M${i(o, 0)} L${i(o + 12, 0)}`, `sym`);
  return s;
}
var gn = (e, t) => S(`M${e - 12} ${t - 8} L${e - 12} ${t + 8}`) + w(e - 12, t);
function _n(e, t, n, r, i, a = false, o = false) {
  let s = t - 26;
  let c = o ? (a ? n + 34 : n - 24) : a ? n + 19 : n - 8;
  return (
    T(
      e,
      mt(t, n, -26, 14, r) +
        S(`M${s} ${n - 14} L${s} ${n - 30} M${s} ${n + 14} L${s} ${n + 22}`) +
        un(s, n - 30) +
        dn(s, n + 22),
    ) + C(t + 4, c, `${i} = ${+!!r}`, `flow-lbl`, `start`)
  );
}
var vn = 138;
function yn(e, t, n, r, i = 296) {
  let a = i + 84;
  let o = S(
    `M${e} ${t} L${i} ${t} M${i + 52} ${t} L${a} ${t} L${a} ${t + 14} M${a} ${t + 58} L${a} ${t + 66}`,
  );
  o += T(`r1`, D(i, t, 0, E(O, -12, 12) + k()) + C(i + 26, t - 14, `220 Ω`, `val`));
  o += T(
    `led-red`,
    D(a, t + 14, 90, E(44, -14, 14) + lt(n ? `#e8392e` : ``)) + C(a - 18, t + 54, `LED`, `val`, `end`),
  );
  o += dn(a, t + 66);
  if (r) {
    o += C(i + 26, t + 30, r, `flow-lbl`);
  }
  return o;
}
export function renderLogicLevelsCircuit({ on: e, vin: t, reads: n, out: r }) {
  let i = fn();
  i += S(`M142 40 L142 84 M142 136 L142 172`) + un(142, 40) + dn(142, 172);
  i += T(
    `pot`,
    `${D(142, 84, 90, E(O, -26, 12) + k())}${S(`M168 110 L153 110`, `sym`)}<path class="sym diode" d="M152 110 L159 106 L159 114 Z"/>${C(120, 114, `10 kΩ`, `val`, `end`)}`,
  );
  i += S(`M168 110 L224 110`) + gn(236, 110);
  i += T(`u1`, hn(`and`, 236, 110, e && r));
  i += C(253, 82, `74HC08`, `lbl`);
  if (t) {
    i += C(194, 101, t, `flow-lbl`);
  }
  if (n) {
    i += C(253, 150, n, `val`);
  }
  i += yn(mn(`and`, 236), 110, e && r, ``);
  return Tt(i, e);
}
var xn = {
  not: `74HC04 · NOT`,
  and: `74HC08 · AND`,
  or: `74HC32 · OR`,
  nand: `74HC00 · NAND`,
  xor: `74HC86 · XOR`,
};
export function renderLogicGatesCircuit({ on: e, gate: t, a: n, b: r, y: i }) {
  let a = fn();
  if (t === `not`) {
    a += _n(`s1`, vn, 112, n, `A`);
    a += S(`M${vn} 112 L176 112`);
    a += T(`u1`, hn(`not`, 188, 112, e && i));
    a += C(182, 82, xn.not, `lbl`, `start`);
    a += yn(mn(`not`, 188), 112, e && i, `Y = ${+!!i}`);
    return Tt(a, e);
  } else {
    a += _n(`s1`, vn, 64, n, `A`) + _n(`s2`, vn, 160, r, `B`, true);
    a += S(`M${vn} 64 L154 64 L154 104 L176 104 M${vn} 160 L154 160 L154 120 L176 120`);
    a += T(`u1`, hn(t, 188, 112, e && i));
    a += C(182, 82, xn[t], `lbl`, `start`);
    a += yn(mn(t, 188), 112, e && i, `Y = ${+!!i}`);
    return Tt(a, e);
  }
}
export function renderLogicNandCircuit({ on: e, build: t, a: n, b: r, y: i, n1: a, n2: o }) {
  if (t === `nand`) {
    return renderLogicGatesCircuit({
      on: e,
      gate: `nand`,
      a: n,
      b: r,
      y: i,
    });
  }
  let s = fn();
  let c = (t, n, r) => T(`u1`, hn(`nand`, t, n, e && r));
  let l = `Y = ${+!!i}`;
  if (t === `not`) {
    s += _n(`s1`, vn, 112, n, `A`);
    s += S(`M${vn} 112 L198 112`) + gn(210, 112) + c(210, 112, i);
    s += C(228, 84, `74HC00`, `lbl`);
    s += yn(mn(`nand`, 210), 112, e && i, l);
  } else if (t === `and`) {
    s += _n(`s1`, vn, 64, n, `A`) + _n(`s2`, vn, 160, r, `B`, true);
    s += S(`M${vn} 64 L150 64 L150 104 L158 104 M${vn} 160 L150 160 L150 120 L158 120`);
    s += c(170, 112, a);
    s += S(`M${mn(`nand`, 170)} 112 L234 112`) + gn(246, 112) + c(246, 112, i);
    s += C(226, 74, `74HC00`, `lbl`);
    s += yn(mn(`nand`, 246), 112, e && i, l, 304);
  } else {
    s += _n(`s1`, vn, 64, n, `A`, false, true) + _n(`s2`, vn, 160, r, `B`, true, true);
    s += S(`M${vn} 64 L152 64 M${vn} 160 L152 160`) + gn(164, 64) + gn(164, 160);
    s += c(164, 64, a) + c(164, 160, o);
    let t = mn(`nand`, 164);
    s += S(`M${t} 64 L228 64 L228 104 L234 104 M${t} 160 L228 160 L228 120 L234 120`);
    s += c(246, 112, i);
    s += C(270, 84, `74HC00`, `lbl`);
    s += yn(mn(`nand`, 246), 112, e && i, l, 304);
  }
  return Tt(s, e);
}
var wn = (e) => `<tspan style="text-decoration:overline">${e}</tspan>`;
export function renderLogicLatchCircuit({ on: e, q: t, set: n, reset: r }) {
  let i = fn();
  i +=
    un(172, 20) + S(`M172 20 L172 24 M172 76 L200 76 M172 76 L166 76 M120 76 L110 76 L110 84`) + dn(110, 84);
  i += T(`r2`, D(172, 24, 90, E(O, -12, 12) + k()) + C(158, 54, `10 kΩ`, `val`, `end`));
  i += T(`set`, D(166, 76, 180, E(46, -22, 6) + ft(n)) + C(143, 98, `set`, `val`));
  i +=
    un(172, 116) +
    S(`M172 116 L172 120 M172 172 L200 172 M172 172 L166 172 M120 172 L110 172 L110 180`) +
    dn(110, 180);
  i += T(`r3`, D(172, 120, 90, E(O, -12, 12) + k()) + C(158, 150, `10 kΩ`, `val`, `end`));
  i += T(`reset`, D(166, 172, 180, E(46, -22, 6) + ft(r)) + C(143, 194, `reset`, `val`));
  i += w(172, 76) + w(172, 172);
  i += T(`u1`, hn(`nand`, 212, 84, e && t) + hn(`nand`, 212, 164, e && !t));
  let a = mn(`nand`, 212);
  i += S(
    `M${a} 84 L280 84 L280 104 L190 136 L190 156 L200 156 M${a} 164 L274 164 L274 144 L194 112 L194 92 L200 92`,
  );
  i += w(280, 84);
  i += C(a - 4, 74, `Q`, `val`, `end`) + C(a - 4, 190, wn(`Q`), `val`, `end`);
  i += C(232, 52, `74HC00`, `lbl`);
  i += S(`M280 84 L296 84 M348 84 L380 84 L380 98 M380 142 L380 150`) + dn(380, 150);
  i += T(`r1`, D(296, 84, 0, E(O, -12, 12) + k()) + C(322, 70, `220 Ω`, `val`));
  i += T(
    `led-red`,
    D(380, 98, 90, E(44, -14, 14) + lt(e && t ? `#e8392e` : ``)) + C(362, 138, `LED`, `val`, `end`),
  );
  i += C(322, 114, `Q = ${+!!t}`, `flow-lbl`);
  return Tt(i, e);
}
export function renderLogicCounterCircuit({ on: e, count: t, pressed: n }) {
  let r = [66, 98, 130, 162];
  let i = sn(
    `u1`,
    176,
    50,
    272,
    176,
    `74HC393`,
    [
      {
        name: `VCC`,
        side: `top`,
        at: 224,
        text: `+`,
      },
      {
        name: `CP`,
        side: `left`,
        at: 120,
        text: `CP`,
      },
      {
        name: `MR`,
        side: `bottom`,
        at: 204,
        text: `MR`,
      },
      {
        name: `GND`,
        side: `bottom`,
        at: 248,
        text: `−`,
      },
      ...r.map((e, t) => ({
        name: `Q${3 - t}`,
        side: `right`,
        at: e,
        text: `Q${3 - t}`,
      })),
    ],
    e,
    90,
  );
  let a = i.ends;
  let o = fn();
  o += i.svg;
  o += un(224, a.VCC[1]) + dn(204, a.MR[1]) + dn(248, a.GND[1]);
  o +=
    un(150, 40) +
    S(
      `M150 40 L150 44 M150 96 L150 126 M150 172 L150 180 M150 120 L${a.CP[0]} 120 M150 120 L118 120 L118 126 M118 172 L118 180`,
    ) +
    dn(150, 180) +
    dn(118, 180) +
    w(150, 120);
  o += T(`r2`, D(150, 44, 90, E(O, -12, 12) + k()) + C(136, 74, `10 kΩ`, `val`, `end`));
  o += T(`button`, D(150, 126, 90, E(46, -6, 22) + ft(n)));
  o += T(`c2`, D(118, 126, 90, E(46, -14, 14) + dt(false)) + C(118, 206, `100 nF`, `val`));
  let s = t.toString(2).padStart(4, `0`);
  r.forEach((t, n) => {
    let r = e && s[n] === `1`;
    o += S(`M${a[`Q${3 - n}`][0]} ${t} L288 ${t} M340 ${t} L342 ${t} M386 ${t} L396 ${t}`) + dn(396, t);
    o += T(`r-q${3 - n}`, D(288, t, 0, E(O, -10, 10) + k()));
    o += T(`led-q${3 - n}`, D(342, t, 0, E(44, -12, 12) + lt(r ? `#e8392e` : ``)));
  });
  o += C(314, 44, `220 Ω each`, `val`);
  o += C(216, 148, `${s} = ${t}`, `flow-lbl`);
  return Tt(o, e);
}
export function renderLogicDisplayCircuit({ on: e, digit: t, segs: n }) {
  let r = `abcdefg`;
  let i = [...r].map((e, t) => 30 + t * 24);
  let a = sn(
    `u1`,
    236,
    18,
    320,
    188,
    ``,
    [
      ...[...r].map((e, t) => ({
        name: e,
        side: `left`,
        at: i[t],
        text: e,
      })),
      {
        name: `COM`,
        side: `bottom`,
        at: 278,
        text: `−`,
      },
    ],
    false,
  );
  let o = a.svg + dn(278, a.ends.COM[1]);
  [...r].forEach((e, t) => {
    let r = i[t];
    let a = n.includes(e);
    o += `<circle class="sym contact" cx="84" cy="${r}" r="2.6"/>${C(76, r + 5, a ? `1` : `0`, `flow-lbl`, `end`)}`;
    o += S(`M86.6 ${r} L100 ${r} M152 ${r} L224 ${r}`);
    o += T(`r-${e}`, D(100, r, 0, E(O, -10, 10) + k()));
  });
  o += C(126, 16, `220 Ω each`, `val`);
  o += C(50, 205, `1 = +3 V · 0 = 0 V`, `tag-lbl`, `start`);
  for (let [t, [r, i, a, s]] of Object.entries({
    a: [274, 65, 298, 65],
    b: [303, 70, 303, 98],
    c: [303, 108, 303, 136],
    d: [274, 141, 298, 141],
    e: [269, 108, 269, 136],
    f: [269, 70, 269, 98],
    g: [274, 103, 298, 103],
  })) {
    o += `<path class="seg${e && n.includes(t) ? ` is-lit` : ``}" d="M${r} ${i} L${a} ${s}"/>`;
  }
  o += C(372, 70, `number`, `lbl`) + C(372, 102, String(t), `meter-lbl`);
  o += C(372, 140, r, `flow-lbl`) + C(372, 158, [...r].map((e) => +!!n.includes(e)).join(``), `flow-lbl`);
  return Tt(o, e);
}
export function renderOpampCompareCircuit({ on: e, vp: t, vm: n, high: r }) {
  let i = fn();
  let a = (e, t, n) => {
    let r = n + 30;
    return T(
      e,
      `${un(t, n) + S(`M${t} ${n} L${t} ${n + 4} M${t} ${n + 56} L${t} ${n + 62}`) + dn(t, n + 62)}${D(t, n + 4, 90, E(O, -26, 12) + k())}${S(`M${t + 26} ${r} L${t + 11} ${r}`, `sym`)}<path class="sym diode" d="M${t + 10} ${r} L${t + 17} ${r - 4} L${t + 17} ${r + 4} Z"/>`,
    );
  };
  i += a(`pot-b`, 118, 30) + a(`pot-a`, 168, 116);
  i += S(`M144 60 L204 60 L204 86 L222 86 M194 146 L208 146 L208 114 L222 114`);
  if (n) {
    i += C(172, 52, `− ${n}`, `flow-lbl`);
  }
  if (t) {
    i += C(214, 162, `+ ${t}`, `flow-lbl`, `start`);
  }
  i += C(98, 64, `B`, `val`, `end`) + C(148, 150, `A`, `val`, `end`);
  i += T(
    `u1`,
    nn(232, 100, {
      on: e && r,
    }),
  );
  i += C(254, 60, `MCP6002`, `lbl`);
  i += yn(288, 100, e && r, r ? `high` : `low`, 300);
  return Tt(i, e);
}
