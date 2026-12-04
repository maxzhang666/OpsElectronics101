import { basicsCourse } from "./courses/basics.js";
import { capacitorsCourse } from "./courses/capacitors.js";
import { ledsCourse } from "./courses/leds.js";
import { logicCourse } from "./courses/logic.js";
import { opampsCourse } from "./courses/opamps.js";
import { resistorsCourse } from "./courses/resistors.js";
import { sensorsCourse } from "./courses/sensors.js";
import { switchesCourse } from "./courses/switches.js";
import { timer555Course } from "./courses/timer555.js";
import { transistorsCourse } from "./courses/transistors.js";
import { buildModeParameter, isBreadboardView } from "./models.js";

export var lessonGroups = configureCourses([
  basicsCourse,
  resistorsCourse,
  ledsCourse,
  capacitorsCourse,
  switchesCourse,
  transistorsCourse,
  sensorsCourse,
  opampsCourse,
  timer555Course,
  logicCourse,
]);
function configureCourses(courses) {
  for (let e of courses) {
    if ([`leds`, `capacitors`, `switches`, `transistors`, `sensors`, `opamps`, `logic`].includes(e.id)) {
      for (let t of e.experiments) {
        if ([`cap-tank`, `flasher`, `counter`, `display`].includes(t.id)) {
          continue;
        }
        t.params = [buildModeParameter, ...(t.params ?? [])];
        let e = t.components;
        t.components = (t) =>
          e(t)
            .map((e) =>
              isBreadboardView(t)
                ? e
                : e[0] === `battery` && e[1] === `Power supply`
                  ? [`battery`, `Battery`, e[2]]
                  : e[0] === `wire`
                    ? [`wire`, `Wires`, `thick, on the bench`]
                    : e[0] === `chip`
                      ? [`chip`, e[1].replace(/ chip$/, ``), `${e[2]}, drawn as its symbol`]
                      : e,
            )
            .filter((e) => isBreadboardView(t) || e[0] !== `meter`);
      }
    }
  }
  return courses;
}
export var comingSoonLessons = [];
export var experiments = lessonGroups.flatMap((e) =>
  e.experiments.map((t, n) =>
    Object.assign(t, {
      tutorial: e,
      index: n,
    }),
  ),
);
export function findExperiment(e) {
  return experiments.find((t) => t.id === e) ?? null;
}
export function defaultValues(e) {
  return Object.fromEntries((e.params ?? []).map((e) => [e.key, e.value]));
}
