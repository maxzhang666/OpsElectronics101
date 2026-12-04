import { C, D, E, O, S, T, Tt, bt, ct, dt, ft, k, lt, ot, st, ut, w } from "./symbols.js";

export function sn(e, t, n, r, i, a, o, s = false, c = (n + i) / 2 + 4) {
  let l = {};
  let u = `<rect class="hit" x="${t - 6}" y="${n - 6}" width="${r - t + 12}" height="${i - n + 12}" rx="8"/><rect class="sym opamp${s ? ` is-on` : ``}" x="${t}" y="${n}" width="${r - t}" height="${i - n}" rx="3"/>`;
  u += C((t + r) / 2, c, a, `lbl`);
  for (let { name: e, side: a, at: s, text: c = e } of o) {
    let [o, d, f, p, m, h, ee] = {
      top: [s, n, s, n - 12, s, n + 13, `middle`],
      bottom: [s, i, s, i + 12, s, i - 6, `middle`],
      left: [t, s, t - 12, s, t + 4, s + 4, `start`],
      right: [r, s, r + 12, s, r - 4, s + 4, `end`],
    }[a];
    u += S(`M${o} ${d} L${f} ${p}`, `sym`);
    u += `<text class="pin-lbl" x="${ot(m)}" y="${ot(h)}" text-anchor="${ee}">${c}</text>`;
    l[e] = [f, p];
  }
  return {
    svg: T(e, u),
    ends: l,
  };
}
function cn() {
  return `${S(`M0 0 L12 0 M32 0 L44 0`, `sym`)}<rect class="sym meter" x="12" y="-10" width="20" height="20" rx="3"/>${S(`M17 -10 L17 10 M27 -10 L27 10`, `sym thin`)}`;
}
export function renderTimer555Circuit({
  on: e,
  mode: t,
  r1: n,
  r2: r,
  c: i,
  vc: a,
  high: o,
  pressed: s,
  pot: c,
  f: l,
  duty: u,
  lit: d,
}) {
  let f = sn(
    `u1`,
    196,
    54,
    284,
    166,
    `TLC555`,
    [
      {
        name: `VCC`,
        side: `top`,
        at: 212,
        text: `8`,
      },
      {
        name: `RESET`,
        side: `top`,
        at: 268,
        text: `4`,
      },
      {
        name: `GND`,
        side: `bottom`,
        at: 226,
        text: `1`,
      },
      {
        name: `CTRL`,
        side: `bottom`,
        at: 268,
        text: `5`,
      },
      {
        name: `DIS`,
        side: `left`,
        at: 74,
        text: `DIS 7`,
      },
      {
        name: `THR`,
        side: `left`,
        at: 106,
        text: `THR 6`,
      },
      {
        name: `TRIG`,
        side: `left`,
        at: 140,
        text: `TRIG 2`,
      },
      {
        name: `OUT`,
        side: `right`,
        at: 110,
        text: `OUT 3`,
      },
    ],
    e && o,
    131,
  );
  let p = f.ends;
  let m = ``;
  m += S(`M56 84 L56 20 L392 20 M56 140 L56 204 L392 204`);
  m += bt(56, 112, `3 V`);
  m += f.svg;
  m += S(
    `M${p.VCC[0]} ${p.VCC[1]} L${p.VCC[0]} 20 M${p.RESET[0]} ${p.RESET[1]} L${p.RESET[0]} 20 M${p.GND[0]} ${p.GND[1]} L${p.GND[0]} 204`,
  );
  m += w(p.VCC[0], 20) + w(p.RESET[0], 20) + w(p.GND[0], 204);
  let h = (e, t, n, r) => T(e, D(t, n, 90, E(O, -12, 12) + k()) + C(t - 14, n + 30, r, `val`, `end`));
  if (t === `astable` || t === `tone`) {
    m += S(
      `M146 20 L146 22 M146 74 L${p.DIS[0]} 74 M146 74 L146 82 M146 134 L146 140 L${p.TRIG[0]} 140 M${p.THR[0]} 106 L170 106 L170 140 M146 140 L146 152 M146 198 L146 204`,
    );
    m += h(`r1`, 146, 22, t === `tone` ? `1 kΩ` : n);
    m +=
      t === `tone`
        ? T(
            `pot`,
            D(146, 82, 90, E(O, -16, 16) + ct()) +
              C(130, 104, `1 kΩ +`, `val`, `end`) +
              C(130, 121, c, `val`, `end`),
          )
        : h(`r2`, 146, 82, r);
    m += ((e, t, n, r, i = true) =>
      T(e, D(t, n, 90, E(46, -14, 14) + dt(i)) + C(t - 16, n + 27, r, `val`, `end`)))(
      `c1`,
      146,
      152,
      t === `tone` ? `100 nF` : i,
      t !== `tone`,
    );
    m += w(146, 74) + w(146, 140) + w(170, 140) + w(146, 20) + w(146, 204);
    if (a) {
      m += C(130, 146, a, `flow-lbl`, `end`);
    }
  } else if (t === `mono`) {
    m += S(
      `M146 20 L146 22 M146 74 L${p.DIS[0]} 74 M${p.THR[0]} 106 L170 106 L170 74 M146 74 L146 152 M146 198 L146 204`,
    );
    m += T(`r1`, D(146, 22, 90, E(O, -12, 12) + k()) + C(160, 52, n, `val`, `start`));
    m += T(`c1`, D(146, 152, 90, E(46, -14, 14) + dt(true)) + C(166, 178, i, `val`, `start`));
    m += S(`M110 20 L110 22 M110 74 L110 140 L${p.TRIG[0]} 140 M110 140 L110 150 M110 196 L110 204`);
    m += T(`r2`, D(110, 22, 90, E(O, -12, 12) + k()) + C(96, 50, `10 kΩ`, `val`, `end`));
    m += T(`button`, D(110, 150, 90, E(46, -6, 22) + ft(s)) + C(100, 178, `button`, `lbl`, `end`));
    m += w(146, 74) + w(170, 74) + w(110, 140) + w(146, 20) + w(110, 20) + w(146, 204) + w(110, 204);
    if (a) {
      m += C(166, 196, a, `flow-lbl`, `start`);
    }
  } else {
    m += S(
      `M138 20 L138 22 M138 74 L${p.DIS[0]} 74 M138 74 L138 82 M112 96 L112 104 M164 96 L164 104 M112 140 L112 160 L164 160 L164 140 M138 160 L138 166 M138 196 L138 204 M164 160 L174 160 L174 140 L${p.TRIG[0]} 140 M${p.THR[0]} 106 L174 106 L174 140`,
    );
    m += T(`r1`, D(138, 22, 90, E(O, -12, 12) + k()) + C(124, 50, `1 kΩ`, `val`, `end`));
    m += T(
      `pot`,
      `${st(106, 74, 64, 34)}${D(112, 96, 0, k())}${S(`M138 82 L138 84`, `sym`)}<path class="sym diode" d="M138 86 L134 79 L142 79 Z"/>${C(108, 76, `10 kΩ`, `val`, `end`)}`,
    );
    m += T(`d1`, D(112, 104, 90, `${E(36, -12, 12)}<g transform="scale(0.7 1)">${ut()}</g>`));
    m += T(`d2`, D(164, 140, -90, `${E(36, -12, 12)}<g transform="scale(0.7 1)">${ut()}</g>`));
    m += T(
      `c1`,
      D(138, 166, 90, `${E(30, -14, 14)}<g transform="scale(0.66 1)">${dt(false)}</g>`) +
        C(122, 186, `100 nF`, `val`, `end`),
    );
    m += w(138, 74) + w(138, 160) + w(164, 160) + w(174, 140) + w(138, 20) + w(138, 204);
  }
  let ee = l || u;
  if (ee) {
    m += C(p.OUT[0] + 6, 130, ee, `flow-lbl`, `start`);
  }
  if (t === `tone`) {
    m += S(`M${p.OUT[0]} 110 L372 110 L372 124 M372 168 L372 204`);
    m += T(`buzzer`, D(372, 124, 90, E(44, -14, 14) + cn()) + C(354, 182, `buzzer`, `val`, `end`));
  } else {
    m += S(`M${p.OUT[0]} 110 L306 110 M358 110 L372 110 L372 124 M372 168 L372 204`);
    m += T(`r3`, D(306, 110, 0, E(O, -12, 12) + k()) + C(332, 96, `220 Ω`, `val`));
    let t = d ?? (e && o);
    m += T(
      `led-red`,
      D(372, 124, 90, E(44, -14, 14) + lt(t ? `#e8392e` : ``)) + C(354, 182, `LED`, `val`, `end`),
    );
  }
  m += w(372, 204);
  return Tt(m, e);
}
