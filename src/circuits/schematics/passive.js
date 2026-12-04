import {
  C,
  Ct,
  D,
  E,
  O,
  S,
  T,
  Tt,
  _t,
  bt,
  ct,
  dt,
  ft,
  ht,
  it,
  k,
  lt,
  mt,
  ot,
  pt,
  ut,
  w,
  wt,
  xt,
  yt,
} from "./symbols.js";

export function renderLoopCircuit({
  on: e,
  parts: t = [],
  parallel: n = null,
  led: r,
  leds: i = 1,
  volts: a = `3 V`,
  current: o,
  ac: s = false,
  bulb: c = false,
  supplyId: l = `battery`,
  motor: u = null,
}) {
  let d = {
    r: 0,
    s: 0,
  };
  let f = (e) =>
    e.id ??
    {
      resistor: () => `r${++d.r}`,
      link: () => `r${++d.r}`,
      switch: () => `s${++d.s}`,
      pot: () => `pot`,
      diode: () => `d1`,
      cap: () => `c1`,
      button: () => `button`,
      sample: () => `sample`,
      meter: () => `meter`,
    }[e.kind ?? `resistor`]?.();
  let p = ``;
  p += S(`M62 46 L62 81 M62 137 L62 172`);
  p += bt(62, 109, a, s, l);
  let m = r?.lit === true ? `#e8392e` : r?.lit || ``;
  let h = u || i === 0 ? [] : i === 2 ? [82, 136] : [109];
  let ee = `M366 46`;
  for (let e of h) {
    ee += ` L366 ${e - 22} M366 ${e + 22}`;
  }
  if (u) {
    ee += ` L366 91 M366 127`;
  }
  p += S(`${ee} L366 172`);
  if (u) {
    p += T(`motor`, D(366, 109, 0, yt(`M`)) + C(340, 114, u.label ?? `motor`, `val`, `end`));
  }
  h.forEach((e, t) => {
    let n = r?.ids?.[t] ?? (t ? `led-red-2` : `led-red`);
    p += c
      ? T(
          t ? `bulb2` : `bulb`,
          D(366, e - 22, 90, E(44, -16, 16) + xt(!!m)) + C(388, e + 5, `bulb`, `val`, `start`),
        )
      : T(
          n,
          _t(
            366,
            e - 22,
            90,
            44,
            r?.reversed,
            E(44, -14, 14) +
              lt(m, {
                burnt: r?.burnt,
              }),
          ) + C(388, e + 5, i === 2 ? `LED ${t + 1}` : `LED`, `val`, `start`),
        );
  });
  if (r?.reversed) {
    p += C(336, 114, `backwards`, `warn`, `end`);
  }
  if (r?.shorted) {
    p += S(`M366 77 L326 77 L326 141 L366 141`, `wire short`);
    p += w(366, 77) + w(366, 141);
    p += C(318, 105, `shorted by`, `warn`, `end`) + C(318, 123, `the clip`, `warn`, `end`);
  }
  p += S(`M62 172 L366 172`);
  if (n) {
    p += S(`M62 46 L140 46 M140 46 L140 108 M280 46 L280 108${t[0] ? `` : ` M280 46 L366 46`}`);
    n.forEach((e, t) => {
      let n = t ? 108 : 46;
      p += S(`M140 ${n} L${210 - O / 2} ${n} M236 ${n} L280 ${n}`);
      let r = ``;
      r =
        e.kind === `switch`
          ? S(`M${210 - O / 2} ${n} L187 ${n} M233 ${n} L236 ${n}`) +
            D(187, n, 0, E(46, -14, 6) + pt(e.closed))
          : D(210 - O / 2, n, 0, E(O, -12, 12) + k());
      p += T(f(e), r + C(210, n + (t ? 26 : -15), e.label, `val`));
      if (e.current) {
        p += wt(162, n, 0, e.current, t ? -9 : 15);
      }
    });
    p += w(140, 46) + w(280, 46);
    if (t[0]) {
      p += S(`M280 46 L${323 - O / 2} 46 M349 46 L366 46`);
      p += T(f(t[0]), D(323 - O / 2, 46, 0, E(O, -12, 12) + k()) + C(323, 74, t[0].label, `val`));
    }
  } else {
    let e = t.length;
    let n = t.map((t, n) => 102 + ((n + 0.5) * 224) / e);
    let r = `M62 46`;
    n.forEach((e) => {
      r += ` L${e - O / 2} 46 M${e + O / 2} 46`;
    });
    r += ` L366 46`;
    p += S(r);
    t.forEach((e, t) => {
      let r = n[t];
      let i = ``;
      if (e.kind === `cap`) {
        i =
          S(`M${r - O / 2} 46 L${r - 23} 46 M${r + 23} 46 L${r + O / 2} 46`) +
          D(r - 23, 46, 0, E(46, -14, 14) + dt());
        if (e.bypass) {
          p +=
            S(`M${r - 26} 46 L${r - 26} 16 M${r + 26} 46 L${r + 26} 16`) +
            T(`button`, D(r - 26, 16, 0, `${E(52, -20, 6)}${ft(e.pressed)}${S(`M46 0 L52 0`, `sym`)}`)) +
            w(r - 26, 46) +
            w(r + 26, 46);
        }
      } else if (e.kind === `switch` || e.kind === `button`) {
        p += S(`M${r - O / 2} 46 L${r - 23} 46 M${r + 23} 46 L${r + O / 2} 46`);
        i = D(
          r - 23,
          46,
          0,
          (e.kind === `button` ? E(46, -20, 6) : E(46, -14, 6)) +
            (e.kind === `button` ? ft(e.pressed) : pt(e.closed)),
        );
      } else {
        i =
          e.kind === `link`
            ? D(r - O / 2, 46, 0, E(O, -10, 10)) + S(`M${r - O / 2} 46 L${r + O / 2} 46`)
            : e.kind === `sample`
              ? D(r - O / 2, 46, 0, E(O, -10, 10) + Ct(e.insulator))
              : e.kind === `meter`
                ? S(`M${r - O / 2} 46 L${r - 17} 46 M${r + 17} 46 L${r + O / 2} 46`, `wire`) +
                  D(r, 46, 0, yt(e.letter ?? `A`))
                : e.kind === `diode`
                  ? _t(r - O / 2, 46, 0, O, e.reversed, E(O, -12, 12) + ut())
                  : D(
                      r - O / 2,
                      46,
                      0,
                      (e.kind === `pot` ? E(O, -16, 16) : E(O, -12, 12)) + (e.kind === `pot` ? ct() : k()),
                    );
      }
      p += T(f(e), i + C(r, 74, e.label, e.kind === `link` ? `warn` : `val`));
    });
  }
  if (o) {
    p += wt(84, 46, 0, o);
    p += wt(344, 172, 180, ``, 0);
  }
  return Tt(p, e);
}
export function renderOhmmeterCircuit({ on: e, label: t, reading: n, id: r = `r1` }) {
  let i = ``;
  i += S(`M120 64 L${210 - O / 2} 64 M236 64 L300 64`);
  i += T(r, D(210 - O / 2, 64, 0, E(O, -12, 12) + k()) + C(210, 46, t, `val`));
  i += S(`M120 64 L120 160 L193 160 M227 160 L300 160 L300 64`, `wire probe`);
  i += T(`meter`, D(210, 160, 0, yt(`Ω`)) + C(240, 138, n || `meter off`, n ? `flow-lbl` : `lbl`, `start`));
  i += w(120, 64) + w(300, 64);
  return Tt(i, e);
}
export function renderDividerCircuit({
  on: e,
  r1: t,
  r2: n,
  reading: r,
  readings: i,
  ids: a = [`r1`, `r2`],
}) {
  let o = ``;
  o += S(`M70 30 L70 82 M70 138 L70 190`);
  o += bt(70, 110, `3 V`);
  o += S(`M70 30 L250 30 L250 44 M250 96 L250 124 M250 176 L250 190 L70 190`);
  o += T(a[0], D(250, 44, 90, E(O, -12, 12) + k()) + C(232, 75, t, `val`, `end`));
  o += T(a[1], D(250, 124, 90, E(O, -12, 12) + k()) + C(232, 155, n, `val`, `end`));
  if (i) {
    o += S(`M250 30 L350 30 L350 53 M350 87 L350 110 L250 110`, `wire probe`);
    o += S(`M350 110 L350 133 M350 167 L350 190 L250 190`, `wire probe`);
    o += T(`meter`, D(350, 70, 0, yt(`V`)));
    o += T(`meter2`, D(350, 150, 0, yt(`V`)));
    o += w(250, 30) + w(250, 110) + w(250, 190) + w(350, 110);
    o += C(374, 75, i[0] || `V1`, i[0] ? `flow-lbl` : `lbl`, `start`);
    o += C(374, 155, i[1] || `V2`, i[1] ? `flow-lbl` : `lbl`, `start`);
    if (e) {
      o += wt(96, 30, 0, ``);
    }
    return Tt(o, e);
  } else {
    o += S(`M250 110 L350 110 L350 133 M350 167 L350 190 L250 190`, `wire probe`);
    o += T(`meter`, D(350, 150, 0, yt(`V`)));
    o += w(250, 110) + w(250, 190);
    o += C(350, 98, r || `middle`, r ? `flow-lbl` : `lbl`);
    if (e) {
      o += wt(96, 30, 0, ``);
    }
    return Tt(o, e);
  }
}
export function renderBridgeCircuit({ on: e, r3: t, rx: n, reading: r, balanced: i }) {
  let a = [236, 21];
  let o = [236, 193];
  let s = [118, 107];
  let c = [354, 107];
  let l = ``;
  l += S(`M46 79 L46 ${a[1]} L${a[0]} ${a[1]} M46 135 L46 ${o[1]} L${o[0]} ${o[1]}`);
  l += bt(46, 107, `3 V`);
  let u = (e, t, n, r, i, a, o = 24) => {
    let s = n[0] - t[0];
    let c = n[1] - t[1];
    let l = Math.hypot(s, c);
    let [u, d] = [s / l, c / l];
    let [f, p] = [(t[0] + n[0]) / 2, (t[1] + n[1]) / 2];
    let m = [f - (u * O) / 2, p - (d * O) / 2];
    let h = [f + (u * O) / 2, p + (d * O) / 2];
    let ee = (Math.atan2(d, u) * 180) / Math.PI;
    let [te, ne] = [f < 236 ? -Math.abs(d) : Math.abs(d), p < 107 ? -Math.abs(u) : Math.abs(u)];
    let g = S(`M${t[0]} ${t[1]} L${ot(m[0])} ${ot(m[1])} M${ot(h[0])} ${ot(h[1])} L${n[0]} ${n[1]}`);
    g += T(
      e,
      D(m[0], m[1], ee, E(O, -14, 14) + r) + C(f + te * o, p + ne * o + 4, i, `val`, a < 0 ? `end` : `start`),
    );
    return g;
  };
  l += u(`r1`, a, s, k(), `R1 1 kΩ`, -1);
  l += u(`r2`, s, o, k(), `R2 1 kΩ`, -1);
  l += u(`pot`, a, c, ct(), t, 1, 28);
  l += u(`rx`, c, o, k(), n, 1);
  l += S(`M${s[0]} 107 L219 107 M253 107 L${c[0]} 107`, `wire probe`);
  l += T(`meter`, D(236, 107, 0, yt(`V`)));
  l += C(236, 143, r || `meter`, r ? `flow-lbl` : `lbl`);
  if (i) {
    l += C(236, 160, `balanced`, `flow-lbl`);
  }
  l += C(s[0] - 12, 111, `A`, `lbl`, `end`) + C(c[0] + 12, 111, `B`, `lbl`, `start`);
  l += w(...a) + w(...o) + w(...s) + w(...c);
  if (e) {
    l += wt(72, a[1], 0, ``);
  }
  return Tt(l, e);
}
export function renderFlasherCircuit({ on: e, c1: t, c2: n, which: r }) {
  let [i, a, o, s] = [104, 152, 268, 316];
  let c = (e, t) => `<g transform="translate(${e * 2} 0) scale(-1 1)">${t}</g>`;
  let l = ``;
  l += S(`M46 122 L46 16 L${s} 16 L${s} 22 M46 178 L46 204 L${s} 204 L${s} 204 M${i} 204 L${i} 204`);
  l += bt(46, 150, `3 V`);
  l += w(i, 16) + w(a, 16) + w(o, 16) + w(i, 204);
  for (let [t, n, a, o, c, u] of [
    [i, 1, r === 1, `#e8392e`, `red`, -1],
    [s, 2, r === 2, `#3fbf6a`, `green`, 1],
  ]) {
    l += S(`M${t} 16 L${t} 22 M${t} 74 L${t} 76 M${t} 120 L${t} 144`);
    l += T(
      `r${n}`,
      D(t, 22, 90, E(O, -12, 12) + k()) + C(t + u * 12, 52, `220 Ω`, `val`, u < 0 ? `end` : `start`),
    );
    let r = E(44, -14, 14) + lt(e && a ? o : ``);
    l += T(
      `led-${c}`,
      D(t, 76, 90, u < 0 ? `<g transform="scale(1 -1)">${r}</g>` : r) +
        C(t + u * 30, 102, c, `val`, u < 0 ? `end` : `start`),
    );
  }
  for (let [e, t, n, r] of [
    [a, `rb`, i + 36, 1],
    [o, `rb2`, s - 36, -1],
  ]) {
    l += S(`M${e} 16 L${e} 22 M${e} 74 L${e} 174 L${n} 174`);
    l += T(t, D(e, 22, 90, E(O, -12, 12) + k()) + C(e + r * 11, 52, `47 kΩ`, `val`, r < 0 ? `end` : `start`));
  }
  l += T(`t1`, c(i + 14, ht(i + 14, 174, e && r === 1)) + C(i - 10, 198, `Q1`, `lbl`, `end`));
  l += T(`t2`, ht(s - 14, 174, e && r === 2) + C(s + 10, 198, `Q2`, `lbl`, `start`));
  let u = a + 8;
  let d = o - 8;
  l += S(`M${i} 124 L${a - 5} 124 A5 5 0 0 1 ${a + 5} 124 L${u} 124 M${u + 46} 124 L${o} 124`);
  l += S(`M${s} 142 L${o + 5} 142 A5 5 0 0 0 ${o - 5} 142 L${d} 142 M${d - 46} 142 L${a} 142`);
  l += w(i, 124) + w(o, 124) + w(s, 142) + w(a, 142);
  l += T(`c1`, D(u, 124, 0, E(46, -14, 12) + dt()) + C(u + 24, 107, t, `val`));
  l += T(`c2`, D(d, 142, 180, E(46, -12, 14) + dt()) + C(d - 29, 170, n, `val`));
  if (e) {
    l += wt(72, 16, 0, ``);
  }
  return Tt(l, e);
}
export function renderKirchhoffCircuit({ on: e, show: t, r: n, i: r, v: i }) {
  let a = ``;
  a += S(`M62 40 L62 81 M62 137 L62 178 L350 178 L350 40`);
  a += bt(62, 109, `3 V`);
  a += S(`M62 40 L${126 - O / 2} 40 M152 40 L${284 - O / 2} 40 M310 40 L350 40`);
  a += S(`M190 40 L190 108 L${284 - O / 2} 108 M310 108 L350 108`);
  let o = e && t === `voltages`;
  let s = (e, t, n, r, i) =>
    T(
      e,
      D(t - O / 2, n, 0, E(O, -12, 12) + k()) +
        C(t, n + 28, r, `val`) +
        (o ? C(t, n + 44, i, `flow-lbl`) : ``),
    );
  a +=
    s(`r1`, 126, 40, `R1 ${n[0]}`, `V1 ${i[0]}`) +
    s(`r2`, 284, 40, `R2 ${n[1]}`, `V2 ${i[1]}`) +
    s(`r3`, 284, 108, `R3 ${n[2]}`, `V3 ${i[2]}`);
  a += w(190, 40) + w(190, 108) + w(350, 40) + w(350, 108);
  a += C(180, 126, `junction`, `lbl`, `end`);
  if (o) {
    a += C(it / 2, 202, `V1 + V2 = 3 V`, `lbl`);
  } else if (e) {
    a += wt(88, 40, 0, `I1 ${r[0]}`, -18);
    a += wt(208, 40, 0, ``) + C(204, 22, `I2 ${r[1]}`, `flow-lbl`, `start`);
    a += wt(208, 108, 0, ``) + C(204, 90, `I3 ${r[2]}`, `flow-lbl`, `start`);
    a += C(it / 2, 202, `I1 = I2 + I3`, `lbl`);
  }
  return Tt(a, e);
}
export function renderRcCircuit({ on: e, r: t, c: n, vc: r, current: i, pressed: a }) {
  let o = ``;
  o += S(`M62 46 L62 81 M62 137 L62 172`);
  o += bt(62, 109, `3 V`);
  o += S(
    `M62 46 L${176 - O / 2} 46 M202 46 L372 46 M290 46 L290 86 M290 132 L290 172 M372 46 L372 86 M372 132 L372 172 M62 172 L372 172`,
  );
  o += T(`r1`, D(176 - O / 2, 46, 0, E(O, -12, 12) + k()) + C(176, 74, t, `val`));
  o += T(
    `c1`,
    D(290, 86, 90, E(46, -14, 14) + dt()) + C(270, 107, n, `val`, `end`) + C(270, 125, r, `flow-lbl`, `end`),
  );
  o += T(`button`, D(372, 86, 90, E(46, -20, 6) + ft(a)) + C(360, 114, `button`, `lbl`, `end`));
  o += w(290, 46) + w(290, 172);
  if (i) {
    o += wt(84, 46, 0, i);
  }
  return Tt(o, e);
}
function Nt() {
  return `${S(`M0 0 L20 0 M27 0 L46 0`, `sym`)}${S(`M20 -15 L20 15`, `sym`)}${S(`M27 -8 L27 8`, `sym thick`)}`;
}
export function renderCellsCircuit({ type: e, lit: t, volts: n, current: r }) {
  let i = ``;
  let a = (e, t, n) =>
    T(
      e,
      D(t, n, 90, E(46, -17, 17) + Nt()) +
        C(t - 22, n + 27, `1.5 V`, `val`, `end`) +
        C(t + 12, n + 14, `+`, `sign`),
    );
  if (e === `series`) {
    i += S(`M62 46 L62 52 M62 98 L62 112 M62 158 L62 172`);
    i += a(`cell1`, 62, 52) + a(`cell2`, 62, 112);
  } else if (e === `parallel`) {
    for (let [e, t] of [
      [`cell1`, 62],
      [`cell2`, 132],
    ]) {
      i += S(`M${t} 46 L${t} 86 M${t} 132 L${t} 172`);
      i += a(e, t, 86);
    }
    i += w(132, 46) + w(132, 172);
  } else {
    i += S(`M62 46 L62 86 M62 132 L62 172`);
    i += a(`cell1`, 62, 86);
  }
  i += S(`M62 46 L330 46 L330 87 M330 131 L330 172 L62 172`);
  i += T(
    `bulb1`,
    D(330, 87, 90, E(44, -16, 16) + xt(t)) + C(354, 114, n || `bulb`, n ? `flow-lbl` : `lbl`, `start`),
  );
  if (r) {
    i += wt(122, 46, 0, r);
  }
  return Tt(i, true);
}
export function renderTankCircuit({ on: e, pipe: t, tank: n, level: r, flowing: i, pressed: a }) {
  let o = ``;
  o += S(`M62 46 L62 81 M62 137 L62 172`);
  o += bt(62, 109, `30 cm`, false, `supply`);
  o += S(
    `M62 46 L96 46 M142 46 L${200 - O / 2} 46 M226 46 L372 46 M290 46 L290 86 M290 132 L290 172 M372 46 L372 86 M372 132 L372 172 M62 172 L372 172`,
  );
  o += T(
    `battery`,
    D(96, 46, 0, E(46, -14, 6) + pt(e)) + C(119, 28, e ? `tap open` : `tap shut`, e ? `flow-lbl` : `lbl`),
  );
  o += T(`pipe`, D(200 - O / 2, 46, 0, E(O, -12, 12) + k()) + C(200, 74, t, `val`));
  o += T(
    `tank`,
    D(290, 86, 90, E(46, -14, 14) + dt(false)) +
      C(270, 107, n, `val`, `end`) +
      C(270, 125, r, `flow-lbl`, `end`),
  );
  o += T(`button`, D(372, 86, 90, E(46, -20, 6) + ft(a)) + C(360, 114, `drain`, `lbl`, `end`));
  o += w(290, 46) + w(290, 172);
  if (i) {
    o += wt(84, 46.01, 0, ``);
  }
  return Tt(o, e);
}
export function renderRectifierCircuit({ on: e, bridge: t, lit: n }) {
  let r = [236, 21];
  let i = [236, 193];
  let a = [124, 107];
  let o = [348, 107];
  let s = ``;
  s += S(`M46 79 L46 ${r[1]} L${r[0]} ${r[1]} M46 135 L46 ${i[1]} L${i[0]} ${i[1]}`);
  s += bt(46, 107, `6 V`, true);
  let c = (e, t, n, r) => {
    let i = n[0] - t[0];
    let a = n[1] - t[1];
    let o = Math.hypot(i, a);
    let [s, c] = [i / o, a / o];
    let [l, u] = [(t[0] + n[0]) / 2, (t[1] + n[1]) / 2];
    let d = [l - (s * 52) / 2, u - (c * 52) / 2];
    let f = [l + (s * 52) / 2, u + (c * 52) / 2];
    let p = (Math.atan2(c, s) * 180) / Math.PI;
    let [m, h] = [l < 236 ? -1 : 1, u < 107 ? -1 : 1];
    return (
      S(`M${t[0]} ${t[1]} L${ot(d[0])} ${ot(d[1])} M${ot(f[0])} ${ot(f[1])} L${n[0]} ${n[1]}`) +
      T(
        e,
        D(d[0], d[1], p, E(52, -12, 12) + ut()) +
          C(l + m * 22, u + h * 22 + 4, r, `lbl`, m < 0 ? `end` : `start`),
      )
    );
  };
  s += c(`d1`, r, o, `D1`);
  if (t) {
    s += c(`d3`, i, o, `D3`);
    s += c(`d2`, a, r, `D2`);
    s += c(`d4`, a, i, `D4`);
  } else {
    s += S(`M${a[0]} ${a[1]} L${i[0]} ${i[1]}`);
  }
  s += S(`M${o[0]} 107 L306 107 M254 107 L230 107 M186 107 L${a[0]} 107`);
  s += T(`r1`, D(254, 107, 0, E(O, -12, 12) + k()) + C(306 - O / 2, 135, `470 Ω`, `val`));
  s += T(`led-red`, D(230, 107, 180, E(44, -14, 14) + lt(n ? `#e8392e` : ``)) + C(208, 137, `LED`, `val`));
  s += C(o[0] + 12, 112, `+`, `sign`, `start`) + C(a[0] - 12, 112, `−`, `sign`, `end`);
  s += w(...r) + w(...i) + w(...a) + w(...o);
  if (e) {
    s += wt(72, r[1], 0, ``);
  }
  return Tt(s, e);
}
export function renderSmoothingCircuit({ on: e, c: t, ripple: n, lit: r }) {
  let i = ``;
  i += S(`M62 46 L62 81 M62 137 L62 172`);
  i += bt(62, 109, `6 V`, true);
  i += S(`M62 46 L112 46 M164 46 L350 46 M350 46 L350 56 M350 108 L350 123 M350 167 L350 172 L62 172`);
  i += T(`d1`, D(112, 46, 0, E(52, -12, 12) + ut()) + C(138, 30, `1N4001`, `lbl`));
  if (t) {
    i += S(`M236 46 L236 86 M236 132 L236 172`);
    i += T(
      `c1`,
      D(236, 86, 90, E(46, -14, 14) + dt()) +
        C(216, 107, t, `val`, `end`) +
        C(216, 125, n, `flow-lbl`, `end`),
    );
    i += w(236, 46) + w(236, 172);
  }
  i += T(`r1`, D(350, 56, 90, E(O, -12, 12) + k()) + C(368, 86, `470 Ω`, `val`, `start`));
  i += T(
    `led-red`,
    D(350, 123, 90, E(44, -14, 14) + lt(r ? `#e8392e` : ``)) + C(372, 149, `LED`, `val`, `start`),
  );
  return Tt(i, e);
}
export function renderCapPairCircuit({ on: e, pair: t, r: n, c: r, each: i, current: a, pressed: o }) {
  if (t === `one`) {
    return renderRcCircuit({
      on: e,
      r: n,
      c: r,
      vc: i,
      current: a,
      pressed: o,
    });
  }
  let s = ``;
  s += S(`M62 46 L62 81 M62 137 L62 172`);
  s += bt(62, 109, `3 V`);
  let c = t === `parallel` ? 128 : 145;
  s += S(
    `M62 46 L${c - O / 2} 46 M${c + O / 2} 46 L372 46 M372 46 L372 86 M372 132 L372 172 M62 172 L372 172`,
  );
  s += T(`r1`, D(c - O / 2, 46, 0, E(O, -12, 12) + k()) + C(c, 74, n, `val`));
  s += T(`button`, D(372, 86, 90, E(46, -20, 6) + ft(o)) + C(360, 114, `button`, `lbl`, `end`));
  let l = (e, t, n) =>
    T(
      e,
      D(t, n, 90, E(46, -14, 14) + dt()) +
        C(t - 20, n + 21, r, `val`, `end`) +
        C(t - 20, n + 39, i, `flow-lbl`, `end`),
    );
  if (t === `series`) {
    s += S(`M290 46 L290 56 M290 102 L290 116 M290 162 L290 172`);
    s += l(`c1`, 290, 56) + l(`c2`, 290, 116);
    s += w(290, 46) + w(290, 172);
  } else {
    for (let [e, t] of [
      [`c1`, 196],
      [`c2`, 296],
    ]) {
      s += S(`M${t} 46 L${t} 86 M${t} 132 L${t} 172`);
      s += l(e, t, 86);
      s += w(t, 46) + w(t, 172);
    }
  }
  if (a) {
    s += wt(84, 46, 0, a);
  }
  return Tt(s, e);
}
export function renderCapLedCircuit({ on: e, c: t, vc: n, lit: r, current: i }) {
  let a = ``;
  a += S(`M62 46 L62 81 M62 137 L62 172`);
  a += bt(62, 109, `3 V`);
  a += S(`M62 46 L112 46 M158 46 L350 46 M210 46 L210 86 M210 132 L210 172`);
  a += T(
    `battery`,
    D(112, 46, 0, E(46, -14, 6) + pt(e)) + C(135, 28, e ? `on` : `off`, e ? `flow-lbl` : `lbl`),
  );
  a += T(
    `c1`,
    D(210, 86, 90, E(46, -14, 14) + dt()) + C(190, 107, t, `val`, `end`) + C(190, 125, n, `flow-lbl`, `end`),
  );
  a += S(`M350 46 L350 56 M350 108 L350 123 M350 167 L350 172 L62 172`);
  a += T(`r1`, D(350, 56, 90, E(O, -12, 12) + k()) + C(368, 86, `470 Ω`, `val`, `start`));
  a += T(
    `led-red`,
    D(350, 123, 90, E(44, -14, 14) + lt(r ? `#e8392e` : ``)) + C(372, 149, `LED`, `val`, `start`),
  );
  a += w(210, 46) + w(210, 172);
  if (i) {
    a += wt(316, 46, 0, i);
  }
  return Tt(a, e);
}
export function renderCodesCircuit({ code: e, value: t }) {
  let n = ``;
  n += S(`M60 90 L110 90 M156 90 L200 90`);
  n += T(
    `c2`,
    D(110, 90, 0, E(46, -14, 14) + dt(false)) +
      C(133, 58, `ceramic · ${e}`, `val`) +
      C(133, 128, t, `flow-lbl`) +
      C(133, 150, `either way round`, `lbl`),
  );
  n += S(`M240 90 L290 90 M336 90 L380 90`);
  n += T(
    `c1`,
    D(290, 90, 0, E(46, -14, 14) + dt(true)) +
      C(313, 58, `electrolytic`, `val`) +
      C(313, 128, `470 µF`, `flow-lbl`) +
      C(313, 150, `+ to +, stripe to −`, `lbl`),
  );
  return Tt(n, false);
}
export function renderSelectorCircuit({ on: e, up: t, red: n, green: r }) {
  let i = ``;
  i += S(`M62 112 L62 88 L106 88 M62 168 L62 188 L372 188 L372 56 M372 120 L372 120`);
  i += bt(62, 140, `3 V`);
  i += T(`s1`, mt(108, 88, 34, 32, t));
  for (let [e, t, a] of [
    [56, `red`, n],
    [120, `green`, r],
  ]) {
    i += S(`M145 ${e} L190 ${e} M242 ${e} L290 ${e} M334 ${e} L372 ${e}`);
    i += T(t === `red` ? `r1` : `r2`, D(190, e, 0, E(O, -12, 12) + k()) + C(216, e + 26, `220 Ω`, `val`));
    i += T(
      `led-${t}`,
      D(290, e, 0, E(44, -14, 14) + lt(a ? (t === `red` ? `#e8392e` : `#3fbf6a`) : ``)) +
        C(312, e + 28, t, `val`),
    );
  }
  i += w(372, 120);
  if (e) {
    i += wt(84, 88, 0, ``);
  }
  return Tt(i, e);
}
export function renderTwoWayCircuit({ on: e, s1up: t, s2up: n, lit: r, current: i }) {
  let a = ``;
  a += S(
    `M62 112 L62 92 L106 92 M62 168 L62 188 L196 188 M248 188 L290 188 M334 188 L372 188 L372 92 L286 92`,
  );
  a += bt(62, 140, `3 V`);
  a += T(`s1`, mt(108, 92, 36, 34, t) + C(102, 116, `S1`, `val`, `end`));
  a += T(`s2`, mt(284, 92, -36, 34, n) + C(290, 116, `S2`, `val`, `start`));
  a += S(`M144 58 L248 58 M144 126 L248 126`, `wire`);
  a += C(196, 50, `traveller`, `lbl`);
  a += C(196, 144, `traveller`, `lbl`);
  a += T(`led-red`, D(334, 188, 180, E(44, -14, 14) + lt(r ? `#e8392e` : ``)) + C(312, 160, `light`, `val`));
  a += T(`r1`, D(248, 188, 180, E(O, -12, 12) + k()) + C(222, 172, `220 Ω`, `val`));
  if (i) {
    a += wt(84, 92, 0, i);
  }
  return Tt(a, e);
}
