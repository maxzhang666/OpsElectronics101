import { Group, Object3D } from "three";
import { createMagnet } from "../components/discrete.js";
import { boxMesh, createMaterial } from "../primitives.js";
import { hh } from "./builder.js";
import { om } from "./component-adapters.js";

export var pushButtonSpec = () => ({
  key: `button-block`,
  build: () => om.button(),
  interact: {
    type: `press`,
    input: `button`,
  },
});

export var LOGIC_INPUT_RESISTANCE = 10000;

export function setKnobAngle(e, t) {
  if (e.userData.knob) {
    e.userData.knob.rotation.y = -((t / 100) * 270 - 135) * hh;
  }
}

export function magnetSpec(e, t, n, r) {
  return {
    key: `big-magnet`,
    build: () => {
      let e = new Group();
      e.add(boxMesh(34, 3, 11, createMaterial(`#c99a62`, 0.75)));
      let t = createMagnet();
      t.scale.set(2, 2, 2);
      t.position.y = 3;
      e.add(t);
      e.userData.part = {
        name: `Magnet`,
        desc: r,
      };
      let n = new Object3D();
      n.position.set(0, 12, 0);
      e.add(n);
      e.userData.anchor = n;
      return e;
    },
    at: e,
    rot: [0, t, 0],
    interact: {
      type: `toggle`,
      param: n,
    },
  };
}
