import { setSlideSwitch } from "../components/discrete.js";
import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, Th, hh, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { pushButtonSpec } from "./controls.js";

export var Mh = (e, t) => ({
  key: `slide-block|${e}`,
  build: om.slide,
  apply: (n, r) => setSlideSwitch(n, t(r[e])),
  interact: {
    type: `toggle`,
    param: e,
  },
});
export var switchLayouts = {
  "push-button": () => {
    let e = new CircuitBuilder();
    let t = e.battery();
    let n = e.part(`r1`, `resistor`, V(-28, -12), Ch(220));
    let r = e.part(`led-red`, `led`, V(-2, -12), wh(`red`));
    let i = e.part(`button`, `button`, V(28, -12), pushButtonSpec());
    e.flow(
      `main`,
      Th(
        e,
        t,
        [
          {
            h: n,
          },
          {
            h: r,
          },
          {
            h: i,
          },
        ],
        {
          left: -46,
          right: 50,
        },
      ),
    );
    return e.done();
  },
  "slide-switch": () => {
    let e = new CircuitBuilder();
    let t = e.battery();
    let n = e.part(
      `s1`,
      `slide`,
      V(-30, -17),
      Mh(`sw`, (e) => e === `green`),
      hh * -90,
    );
    let r = e.part(`r1`, `resistor`, V(-4, -27), Ch(220));
    let i = e.part(`led-red`, `led`, V(22, -27), wh(`red`));
    let a = e.part(`r2`, `resistor`, V(-4, -7), Ch(220));
    let o = e.part(`led-green`, `led`, V(22, -7), wh(`green`));
    let s = B(40, H, -7);
    let c = e.wire(
      `w-plus`,
      U.red,
      t.plus,
      [
        [-46, 16],
        [-46, -17],
      ],
      n.t(`m`),
    );
    let l = e.wire(`w-back`, U.green, s, [[40, 16]], t.minus);
    let u = (r, i, a, o, c, u) => [
      n.path(`m`, i),
      e.wire(`w-${r}-r`, U.green, n.t(i), c, a.t(`a`)),
      a.path(`a`, `b`),
      e.wire(`w-${r}-l`, U.green, a.t(`b`), [], o.t(`a`)),
      o.path(`a`, `b`),
      e.wire(`w-${r}-out`, U.green, o.t(`b`), u, s),
      l,
      t.inside,
    ];
    e.flow(`main`, c);
    e.flow(
      `red`,
      ...u(
        `red`,
        `l`,
        r,
        i,
        [
          [-30, -35],
          [-18, -35],
          [-18, -27],
        ],
        [[40, -27]],
      ),
    );
    e.flow(
      `green`,
      ...u(
        `green`,
        `r`,
        a,
        o,
        [
          [-30, 1],
          [-18, 1],
          [-18, -7],
        ],
        [],
      ),
    );
    return e.done();
  },
  "and-or": (e) => {
    let t = new CircuitBuilder();
    let n = t.battery();
    let r = (e) => !!e;
    if (e.wiring !== `parallel`) {
      let e = t.part(`s1`, `slide`, V(-36, -12), Mh(`s1`, r));
      let i = t.part(`s2`, `slide`, V(-4, -12), Mh(`s2`, r));
      let a = t.part(`r1`, `resistor`, V(25, -12), Ch(220));
      let o = t.part(`led-red`, `led`, V(51, -12), wh(`red`));
      t.flow(
        `main`,
        t.wire(
          `w-1`,
          U.red,
          n.plus,
          [
            [-52, 16],
            [-52, 1],
            [-36, 1],
          ],
          e.t(`m`),
        ),
        e.path(`m`, `r`),
        t.wire(
          `w-2`,
          U.green,
          e.t(`r`),
          [
            [-20, -12],
            [-20, 1],
            [-4, 1],
          ],
          i.t(`m`),
        ),
        i.path(`m`, `r`),
        t.wire(`w-3`, U.green, i.t(`r`), [], a.t(`a`)),
        a.path(`a`, `b`),
        t.wire(`w-4`, U.green, a.t(`b`), [], o.t(`a`)),
        o.path(`a`, `b`),
        t.wire(
          `w-5`,
          U.green,
          o.t(`b`),
          [
            [68, -12],
            [68, 16],
          ],
          n.minus,
        ),
        n.inside,
      );
      return t.done();
    }
    let i = t.part(`s1`, `slide`, V(-16, -30), Mh(`s1`, r));
    let a = t.part(`s2`, `slide`, V(-16, -8), Mh(`s2`, r));
    let o = t.part(`r1`, `resistor`, V(24, -19), Ch(220));
    let s = t.part(`led-red`, `led`, V(50, -19), wh(`red`));
    let c = B(-38, H, 4);
    let l = B(-38, H, -19);
    let u = B(6, H, -19);
    t.flow(`main`, t.wire(`w-left`, U.red, n.plus, [[-38, 16]], c));
    t.flow(
      `a`,
      t.wire(`w-a-in`, U.red, c, [], l),
      t.wire(`w-a`, U.red, l, [[-16, -19]], i.t(`m`)),
      i.path(`m`, `r`),
      t.wire(`w-a-out`, U.green, i.t(`r`), [[6, -30]], u),
    );
    t.flow(
      `b`,
      t.wire(`w-b`, U.red, c, [[-16, 4]], a.t(`m`)),
      a.path(`m`, `r`),
      t.wire(`w-b-out`, U.green, a.t(`r`), [[6, -8]], u),
    );
    t.flow(
      `main`,
      t.wire(`w-r`, U.green, u, [], o.t(`a`)),
      o.path(`a`, `b`),
      t.wire(`w-l`, U.green, o.t(`b`), [], s.t(`a`)),
      s.path(`a`, `b`),
      t.wire(
        `w-back`,
        U.green,
        s.t(`b`),
        [
          [66, -19],
          [66, 16],
        ],
        n.minus,
      ),
      n.inside,
    );
    return t.done();
  },
  "two-way": () => {
    let e = new CircuitBuilder();
    let t = e.battery();
    let n = e.part(
      `s1`,
      `slide`,
      V(-38, -14),
      Mh(`s1`, (e) => e === `right`),
      hh * -90,
    );
    let r = e.part(
      `s2`,
      `slide`,
      V(-4, -14),
      Mh(`s2`, (e) => e !== `right`),
      hh * 90,
    );
    let i = e.part(`r1`, `resistor`, V(20, -14), Ch(220));
    let a = e.part(`led-red`, `led`, V(46, -14), wh(`red`));
    e.flow(
      `main`,
      e.wire(
        `w-plus`,
        U.red,
        t.plus,
        [
          [-52, 16],
          [-52, -14],
        ],
        n.t(`m`),
      ),
    );
    e.flow(
      `left`,
      n.path(`m`, `l`),
      e.wire(
        `w-trav-back`,
        U.yellow,
        n.t(`l`),
        [
          [-38, -31],
          [-4, -31],
        ],
        r.t(`r`),
      ),
      r.path(`r`, `m`),
    );
    e.flow(
      `right`,
      n.path(`m`, `r`),
      e.wire(
        `w-trav-front`,
        U.yellow,
        n.t(`r`),
        [
          [-38, 3],
          [-4, 3],
        ],
        r.t(`l`),
      ),
      r.path(`l`, `m`),
    );
    e.flow(
      `main`,
      e.wire(`w-r`, U.green, r.t(`m`), [], i.t(`a`)),
      i.path(`a`, `b`),
      e.wire(`w-l`, U.green, i.t(`b`), [], a.t(`a`)),
      a.path(`a`, `b`),
      e.wire(
        `w-back`,
        U.green,
        a.t(`b`),
        [
          [62, -14],
          [62, 16],
        ],
        t.minus,
      ),
      t.inside,
    );
    return e.done();
  },
};
