import { Group, Object3D } from "three";
import { createMagnet } from "../components/discrete.js";
import { boxMesh, createMaterial } from "../primitives.js";
import { B, H, U, V } from "./basics.js";
import { Ch, CircuitBuilder, hh, wh } from "./builder.js";
import { om } from "./component-adapters.js";
import { LOGIC_INPUT_RESISTANCE, magnetSpec, pushButtonSpec, setKnobAngle } from "./controls.js";
import { Xh } from "./sensors.js";

var tg = () => ({
  key: `npn-block|2N7000|mosfet`,
  build: () =>
    om.npn(`2N7000`, {
      mosfet: true,
    }),
});
export var extraResistorLayouts = {
  e12: (e) => {
    let t = new CircuitBuilder();
    if (e.join === `parallel`) {
      let n = t.part(`r1`, `resistor`, V(0, -2), Ch(e.r1));
      let r = t.part(`r2`, `resistor`, V(0, 16), Ch(e.r2));
      t.wire(
        `w-left`,
        U.green,
        n.t(`a`),
        [
          [-16, -2],
          [-16, 16],
        ],
        r.t(`a`),
      );
      t.wire(
        `w-right`,
        U.green,
        n.t(`b`),
        [
          [16, -2],
          [16, 16],
        ],
        r.t(`b`),
      );
      Xh(t, V(2, -28), n.t(`a`), n.t(`b`), {
        interact: {
          type: `switch`,
        },
      });
    } else {
      let n = t.part(`r1`, `resistor`, V(-13, 6), Ch(e.r1));
      let r = t.part(`r2`, `resistor`, V(13, 6), Ch(e.r2));
      t.wire(`w-link`, U.green, n.t(`b`), [], r.t(`a`));
      Xh(t, V(2, -22), n.t(`a`), r.t(`b`), {
        interact: {
          type: `switch`,
        },
      });
    }
    return t.done();
  },
  pullup: (e) => {
    let t = new CircuitBuilder();
    let n = t.battery(3, V(0, 30), Math.PI);
    let r = t.part(`t1`, `npn`, V(-22, -22), tg());
    let i = t.part(`r1`, `resistor`, V(34, -22), Ch(220), Math.PI);
    let a = t.part(`led-red`, `led`, V(8, -22), wh(`red`), Math.PI);
    let o = B(56, H, 6);
    let s = B(-64, H, 6);
    let c = B(-22, H, 6);
    let l = t.wire(`w-plus`, U.red, n.plus, [[56, 30]], o);
    let u = t.wire(`w-plus-2`, U.red, o, [[56, -22]], i.t(`a`));
    let d = t.wire(`w-back`, U.green, r.t(`c`), [[-64, -22]], s);
    let f = t.wire(`w-back-2`, U.green, s, [[-64, 30]], n.minus);
    t.flow(
      `main`,
      l,
      u,
      i.path(`a`, `b`),
      t.wire(`w-1`, U.green, i.t(`b`), [], a.t(`a`)),
      a.path(`a`, `b`),
      t.wire(`w-2`, U.green, a.t(`b`), [], r.t(`e`)),
      r.path(`e`, `c`),
      d,
      f,
      n.inside,
    );
    t.wire(`w-gate`, U.yellow, r.t(`b`), [], c);
    let p = () => ({
      id: `button`,
      kind: `button`,
      spec: pushButtonSpec(),
    });
    let m = () => ({
      id: `rp`,
      kind: `resistor`,
      spec: Ch(LOGIC_INPUT_RESISTANCE),
    });
    let h = e.pull === `up` ? m() : p();
    let ee = e.pull === `down` ? m() : e.pull === `up` ? p() : null;
    let te = t.part(h.id, h.kind, V(4, 6), h.spec);
    let ne = t.wire(`w-in-plus`, U.red, o, [], te.t(`b`));
    let g = t.wire(`w-node-plus`, U.yellow, te.t(`a`), [], c);
    if (ee) {
      let e = t.part(ee.id, ee.kind, V(-44, 6), ee.spec);
      let n = t.wire(`w-node-minus`, U.yellow, c, [], e.t(`b`));
      let r = t.wire(`w-out-minus`, U.green, e.t(`a`), [], s);
      t.flow(`pull`, ne, te.path(`b`, `a`), g, n, e.path(`b`, `a`), r);
    }
    return t.done();
  },
};
