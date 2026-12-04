export var it = 420;
var at = 214;
export var ot = (e) => Math.round(e * 10) / 10;
export var S = (e, t = `wire`) => `<path class="${t}" d="${e}"/>`;
export var C = (e, t, n, r = `lbl`, i = `middle`) =>
  `<text class="${r}" x="${ot(e)}" y="${ot(t)}" text-anchor="${i}">${n}</text>`;
export var w = (e, t) => `<circle class="node" cx="${e}" cy="${t}" r="3.6"/>`;
export var T = (e, t) => (e ? `<g class="part" data-part="${e}">${t}</g>` : t);
export var E = (e, t = -16, n = 16) =>
  `<rect class="hit" x="-7" y="${t - 3}" width="${e + 14}" height="${n - t + 6}" rx="8"/>`;
export var st = (e, t, n, r) =>
  `<rect class="hit" x="${ot(e)}" y="${ot(t)}" width="${ot(n)}" height="${ot(r)}" rx="8"/>`;
export var D = (e, t, n, r) => `<g transform="translate(${ot(e)} ${ot(t)}) rotate(${n})">${r}</g>`;
export var O = 52;
export function k() {
  let e = `M0 0 L6 0`;
  for (let t = 0; t < 6; t++) {
    e += ` L${ot(6 + (t + 0.5) * 6.666666666666667)} ${t % 2 ? 8 : -8}`;
  }
  e += ` L46 0 L${O} 0`;
  return S(e, `sym`);
}
export function ct() {
  return `${k()}${S(`M8 14 L46 -13`, `sym`)}${S(`M39 -13.5 L47 -13.8 L44 -6.5`, `sym`)}`;
}
export function lt(e, { burnt: t = false } = {}) {
  let n = e ? ` style="fill:${e}"` : ``;
  let r = e ? `<circle class="glow" cx="22" cy="0" r="22" style="fill:${e}"/>` : ``;
  let i = t ? S(`M15 -8 L29 8 M29 -8 L15 8`, `sym burnt`) : ``;
  return `${r}${S(`M0 0 L12 0 M32 0 L44 0`, `sym`)}<path class="sym led${e ? ` is-lit` : ``}" d="M12 -11 L12 11 L31 0 Z"${n}/>${S(`M31 -11 L31 11`, `sym`)}${S(`M20 -15 L28 -24 M26 -23.6 L28.4 -24.4 L27.8 -21.8 M27 -11 L35 -20 M33 -19.6 L35.4 -20.4 L34.8 -17.8`, `sym thin`)}${i}`;
}
export function ut() {
  return `${S(`M0 0 L16 0 M36 0 L52 0`, `sym`)}<path class="sym diode" d="M16 -10 L16 10 L35 0 Z"/>${S(`M35 -10 L35 10`, `sym`)}`;
}
export function dt(e = true) {
  let t = S(e ? `M30 -13 Q25 0 30 13` : `M28 -13 L28 13`, `sym`);
  return `${S(`M0 0 L20 0 M28 0 L46 0`, `sym`)}${S(`M20 -13 L20 13`, `sym`)}${t}${e ? S(`M10 -11 L16 -11 M13 -14 L13 -8`, `sym thin`) : ``}`;
}
export function ft(e) {
  let t = e ? -2.5 : -10;
  return `${S(`M0 0 L13 0 M33 0 L46 0`, `sym`)}<circle class="sym contact" cx="15" cy="0" r="2.2"/><circle class="sym contact" cx="31" cy="0" r="2.2"/>${S(`M11 ${t} L35 ${t} M23 ${t} L23 ${t - 7} M19 ${t - 7} L27 ${t - 7}`, `sym`)}`;
}
export function pt(e) {
  return `${S(`M0 0 L14 0 M32 0 L46 0`, `sym`)}<circle class="sym contact" cx="15" cy="0" r="2.2"/><circle class="sym contact" cx="31" cy="0" r="2.2"/>${S(e ? `M16.5 -1.5 L31 -2` : `M16.5 -1.5 L29 -13`, `sym`)}`;
}
export function mt(e, t, n, r, i) {
  let a = e + n;
  let o = S(`M${e} ${t} L${ot(a - Math.sign(n) * 3)} ${ot(t + (i ? -r : r) + (i ? 3 : -3))}`, `sym`);
  return `${st(Math.min(e, a) - 9, t - r - 9, Math.abs(n) + 18, r * 2 + 18)}${o}<circle class="sym contact" cx="${e}" cy="${t}" r="2.6"/><circle class="sym contact" cx="${a}" cy="${t - r}" r="2.6"/><circle class="sym contact" cx="${a}" cy="${t + r}" r="2.6"/>`;
}
export function ht(e, t, n) {
  let r = (n, r) => `${ot(e + n)} ${ot(t + r)}`;
  return `${st(e - 26, t - 33, 48, 66)}<circle class="sym meter${n ? ` is-on` : ``}" cx="${ot(e + 2)}" cy="${ot(t)}" r="18"/>${S(`M${r(-22, 0)} L${r(-6, 0)}`, `sym`)}${S(`M${r(-6, -11)} L${r(-6, 11)}`, `sym thick`)}${S(`M${r(-6, -5)} L${r(14, -18)} L${r(14, -30)} M${r(-6, 5)} L${r(14, 18)} L${r(14, 30)}`, `sym`)}<path class="sym diode" d="M${r(11, 16)} L${r(4.1, 15.7)} L${r(7.9, 9.8)} Z"/>`;
}
export function gt(e, t, n) {
  let r = (n, r) => `${ot(e + n)} ${ot(t + r)}`;
  return `${st(e - 26, t - 33, 48, 66)}<circle class="sym meter${n ? ` is-on` : ``}" cx="${ot(e + 2)}" cy="${ot(t)}" r="18"/>${S(`M${r(-22, 0)} L${r(-6, 0)}`, `sym`)}${S(`M${r(-6, -11)} L${r(-6, 11)}`, `sym thick`)}${S(`M${r(-6, -5)} L${r(14, -18)} L${r(14, -30)} M${r(-6, 5)} L${r(14, 18)} L${r(14, 30)}`, `sym`)}<path class="sym diode" d="M${r(-2, -7.6)} L${r(4.9, -7.9)} L${r(1.1, -13.8)} Z"/>`;
}
export var _t = (e, t, n, r, i, a) =>
  i
    ? D(e + r * Math.cos((n * Math.PI) / 180), t + r * Math.sin((n * Math.PI) / 180), n + 180, a)
    : D(e, t, n, a);
function vt() {
  let e = S(`M0 0 L14 0 M42 0 L56 0`, `sym`);
  for (let [t, n] of [
    [14, true],
    [21, false],
    [35, true],
    [42, false],
  ]) {
    e += S(`M${t} ${n ? -15 : -8} L${t} ${n ? 15 : 8}`, n ? `sym` : `sym thick`);
  }
  return e;
}
export function yt(e) {
  return `${st(-22, -22, 44, 44)}<circle class="sym meter" cx="0" cy="0" r="17"/>${C(0, 6.5, e, `meter-lbl`)}`;
}
export function bt(e, t, n, r = false, i = `battery`) {
  if (r) {
    return T(i, D(e, t - 28, 90, E(56, -19, 19) + St()) + C(e - 26, t + 5, n, `val`, `end`));
  } else {
    return T(
      i,
      D(e, t - 28, 90, E(56, -17, 17) + vt()) +
        C(e - 26, t + 5, n, `val`, `end`) +
        C(e + 14, t - 18, `+`, `sign`),
    );
  }
}
export function xt(e) {
  return `${e ? `<circle class="glow" cx="22" cy="0" r="22" style="fill:#ffd75a"/>` : ``}${S(`M0 0 L9 0 M35 0 L44 0`, `sym`)}<circle class="sym lamp${e ? ` is-lit` : ``}" cx="22" cy="0" r="13"/>${S(`M12.8 -9.2 L31.2 9.2 M31.2 -9.2 L12.8 9.2`, `sym thin`)}`;
}
function St() {
  return `${S(`M0 0 L11 0 M45 0 L56 0`, `sym`)}<circle class="sym meter" cx="28" cy="0" r="17"/>${S(`M19 0 C22 -11 26 -11 28 0 S34 11 37 0`, `sym`)}`;
}
export function Ct(e) {
  return `${S(`M0 0 L10 0 M42 0 L52 0`, `sym`)}<rect class="sym sample${e ? ` is-insulator` : ``}" x="10" y="-7" width="32" height="14" rx="2"/>`;
}
export function wt(e, t, n, r, i = -12) {
  return `${D(e, t, n, S(`M-6 -5 L2 0 L-6 5`, `flow`))}${r ? C(e, t + i, r, `flow-lbl`) : ``}`;
}
export function Tt(e, t) {
  return `<svg class="schematic${t ? ` is-on` : ``}" viewBox="0 0 ${it} ${at}" role="img" aria-label="Circuit diagram">${e}</svg>`;
}
