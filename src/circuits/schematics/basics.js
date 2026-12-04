import { renderLoopCircuit, renderOhmmeterCircuit } from "./passive.js";
import { C, D, E, O, S, T, Tt, _t, bt, it, k, lt, ot, pt, st, w, wt, xt, yt } from "./symbols.js";

export function renderColourCodeCircuit({ bands: e, picked: t, value: n }) {
  let r = it / 2;
  let i = r - 120;
  let a = ``;
  a += S(`M30 92 L${i} 92 M330 92 L390 92`, `sym`);
  a += `<rect class="sym body" x="${i}" y="62" width="240" height="60" rx="30"/>`;
  let o = e.length === 5;
  let s = o ? [0.16, 0.29, 0.42, 0.55, 0.84] : [0.18, 0.33, 0.48, 0.82];
  e.forEach((e, n) => {
    let r = i + s[n] * 240;
    let c = o ? 15 : 18;
    a += T(
      e.id,
      `${st(r - c / 2 - 6, 54, c + 12, 106)}<rect class="sym band${e.id === t ? ` is-picked` : ``}" x="${ot(r - c / 2)}" y="63" width="${c}" height="58" style="fill:${e.color}"/>${C(r, 148, e.text, `val`)}`,
    );
  });
  a += C(r, 190, n, `meter-lbl`);
  return Tt(a, true);
}
export function renderHallCircuit({ on: e, magnet: t, lit: n, current: r }) {
  let i = ``;
  i += S(
    `M62 112 L62 34 L330 34 L330 40 M330 92 L330 94 M330 138 L330 150 L290 150 M62 168 L62 198 L330 198`,
  );
  i += S(`M252 34 L252 116 M252 168 L252 198`);
  i += bt(62, 140, `3 V`);
  i += T(`r1`, D(330, 40, 90, E(O, -12, 12) + k()) + C(348, 70, `220 Ω`, `val`, `start`));
  i += T(
    `led-red`,
    D(330, 94, 90, E(44, -14, 14) + lt(n ? `#e8392e` : ``)) + C(352, 120, `LED`, `val`, `start`),
  );
  i += T(
    `hall`,
    `${st(208, 110, 88, 64)}<rect class="sym chip${e && n ? ` is-on` : ``}" x="214" y="116" width="76" height="52" rx="5"/>${C(252, 147, `Hall`, `lbl`)}${C(258, 110, `V+`, `val`, `start`)}${C(258, 184, `GND`, `val`, `start`)}${C(294, 144, `OUT`, `val`, `start`)}`,
  );
  i += w(252, 34) + w(252, 198);
  let a = t === `north` ? `N` : `S`;
  let o = a === `N` ? `S` : `N`;
  let s = (e) => (e === `N` ? `#d64a3a` : `#3d6fc4`);
  let c = `<g transform="translate(${t === `away` ? -40 : 0} 0)"${t === `away` ? ` opacity="0.45"` : ``}><rect x="140" y="132" width="30" height="20" style="fill:${s(o)}" class="magnet"/><rect x="170" y="132" width="30" height="20" style="fill:${s(a)}" class="magnet"/>${C(155, 147, o, `magnet-lbl`)}${C(185, 147, a, `magnet-lbl`)}</g>`;
  i += T(`magnet`, st(94, 126, 112, 32) + c);
  if (r) {
    i += wt(280, 34, 0, r, -9);
  }
  return Tt(i, e);
}
export function renderAcDcCircuit({
  on: e,
  ac: t,
  volts: n = `3 V`,
  red: r,
  green: i,
  current: a,
  dir: o = 1,
}) {
  let s = ``;
  s += S(`M62 46 L62 81 M62 137 L62 172`);
  s += bt(62, 109, n, t);
  s += S(`M62 46 L${177 - O / 2} 46 M203 46 L356 46`);
  s += T(`r1`, D(177 - O / 2, 46, 0, E(O, -12, 12) + k()) + C(177, 74, `220 Ω`, `val`));
  s += S(`M292 46 L292 87 M292 131 L292 172 M356 46 L356 87 M356 131 L356 172 M62 172 L356 172`);
  s += T(
    `led-red`,
    _t(292, 87, 90, 44, false, E(44, -14, 14) + lt(r ? `#e8392e` : ``)) + C(274, 114, `red`, `val`, `end`),
  );
  s += T(
    `led-green`,
    _t(356, 87, 90, 44, true, E(44, -14, 14) + lt(i ? `#3fbf6a` : ``)) + C(376, 114, `green`, `val`, `start`),
  );
  s += w(292, 46) + w(292, 172);
  if (a) {
    s += wt(88, 46, o > 0 ? 0 : 180, a);
  }
  return Tt(s, e);
}
export function renderCircuitTypesCircuit({ type: e, lit: t = [], current: n }) {
  let r = S(`M62 46 L62 81 M62 137 L62 172`);
  r += bt(62, 109, `3 V`);
  let i = (e, n, r, i = 0) => T(`bulb${e}`, D(n, r, i, E(44, -16, 16) + xt(!!t[e - 1])));
  if (e === `open` || e === `closed`) {
    let t = e === `closed`;
    r += S(`M62 46 L160 46 M206 46 L366 46 L366 87 M366 131 L366 172 L62 172`);
    r += T(`switch`, D(160, 46, 0, E(46, -14, 6) + pt(t)) + C(183, 72, t ? `closed` : `open`, `val`));
    r += i(1, 366, 87, 90);
  } else if (e === `short`) {
    r += S(`M62 46 L366 46 L366 87 M366 131 L366 172 L62 172`);
    r += i(1, 366, 87, 90);
    r += S(`M62 46 L122 46 L122 172`, `wire short`);
    r += w(122, 46) + w(122, 172);
    r += C(132, 114, `short!`, `warn`, `start`);
  } else if (e === `series`) {
    r += S(`M62 46 L150 46 M194 46 L250 46 M294 46 L366 46 L366 172 L62 172`);
    r += i(1, 150, 46) + i(2, 250, 46);
  } else if (e === `parallel`) {
    r += S(
      `M62 46 L310 46 M62 172 L310 172 M210 46 L210 87 M210 131 L210 172 M310 46 L310 87 M310 131 L310 172`,
    );
    r += i(1, 210, 87, 90) + i(2, 310, 87, 90);
    r += w(210, 46) + w(210, 172);
  } else {
    r += S(
      `M62 46 L130 46 M174 46 L340 46 M62 172 L340 172 M250 46 L250 87 M250 131 L250 172 M340 46 L340 87 M340 131 L340 172`,
    );
    r += i(1, 130, 46) + i(2, 250, 87, 90) + i(3, 340, 87, 90);
    r += w(250, 46) + w(250, 172);
  }
  if (n) {
    r += wt(88, 46, 0, n);
  }
  return Tt(r, !!n);
}
export function renderMeterTestsCircuit({ test: e, reading: t, lit: n, current: r }) {
  let i = (e, n, r, i = e, a = n - 26, o = `middle`) =>
    T(`dmm`, D(e, n, 0, yt(r)) + C(i, a, t || ``, `flow-lbl`, o));
  if (e === `resistance`) {
    return renderOhmmeterCircuit({
      on: true,
      id: `r1`,
      label: `20 Ω · out of the circuit`,
      reading: t,
    });
  }
  if (e === `continuity`) {
    let e = S(`M120 70 L300 70`);
    e += T(`wire`, st(118, 58, 184, 24) + C(210, 56, `loose wire`, `val`));
    e += S(`M120 70 L120 160 L193 160 M227 160 L300 160 L300 70`, `wire probe`);
    e += i(210, 160, `Ω`, 240, 140, `start`);
    e += w(120, 70) + w(300, 70);
    e += C(210, 200, t ? `beep: it conducts` : ``, `flow-lbl`);
    return Tt(e, true);
  }
  let a = S(`M62 66 L62 98 M62 154 L62 186`);
  a += bt(62, 126, `3 V`);
  let o = e === `current`;
  a += S(
    `M62 66 L${160 - O / 2} 66 M186 66 ${o ? `L233 66 M267 66 L330 66` : `L330 66`} L330 104 M330 148 L330 186 L62 186`,
  );
  a += T(`r1`, D(160 - O / 2, 66, 0, E(O, -12, 12) + k()) + C(160, 94, `20 Ω`, `val`));
  a += T(`bulb`, D(330, 104, 90, E(44, -16, 16) + xt(!!n)) + C(308, 131, `bulb`, `val`, `end`));
  if (o) {
    a += i(250, 66, `A`);
  } else if (e === `battery`) {
    a += S(`M62 66 L28 66 L28 109 M28 143 L28 186 L62 186`, `wire probe`);
    a += i(28, 126, `V`, 28, 100);
    a += w(62, 66) + w(62, 186);
  } else if (e === `vres`) {
    a += S(`M${160 - O / 2 - 8} 66 L${160 - O / 2 - 8} 22 L143 22 M177 22 L194 22 L194 66`, `wire probe`);
    a += w(160 - O / 2 - 8, 66) + w(194, 66);
    a += i(160, 22, `V`, 186, 27, `start`);
  } else {
    a += S(`M330 96 L392 96 L392 109 M392 143 L392 156 L330 156`, `wire probe`);
    a += w(330, 96) + w(330, 156);
    a += i(392, 126, `V`, 392, 86);
  }
  if (r) {
    a += wt(88, 66, 0, r);
  }
  return Tt(a, true);
}
export function renderBreadboardStepsCircuit({ step: e, on: t, lit: n, current: r }) {
  if (e !== `battery`) {
    return renderLoopCircuit({
      on: t,
      parts: [
        {
          kind: `resistor`,
          label: `220 Ω`,
        },
      ],
      led: {
        lit: n,
        shorted: e === `mistake`,
      },
      current: r,
    });
  }
  let i = S(`M62 66 L62 88 M62 144 L62 166`);
  i += bt(62, 116, `3 V`);
  i += `<path class="wire rail-plus" d="M62 66 L380 66"/><path class="wire rail-minus" d="M62 166 L380 166"/>`;
  i += C(220, 54, `+ rail: 3 V all along it`, `val`);
  i += C(220, 190, `− rail: 0 V all along it`, `val`);
  i += C(220, 121, `nothing joins them yet: no current`, `lbl`);
  return Tt(i, t);
}
