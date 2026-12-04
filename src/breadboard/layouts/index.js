import { basicLayouts } from "../../scene/layouts/basics.js";
import { componentLayouts } from "../../scene/layouts/index.js";
import { resistorLayouts } from "../../scene/layouts/resistors.js";
import { waterTank } from "../../scene/layouts/water-tank.js";
import { basicsBoardLayouts } from "./basics.js";
import { capacitorBoardLayouts } from "./capacitors.js";
import { diodeBoardLayouts } from "./diodes.js";
import { extraResistorBoardLayouts } from "./extra-resistors.js";
import { ledBoardLayouts } from "./leds.js";
import { logicBoardLayouts } from "./logic.js";
import { opampBoardLayouts } from "./opamps.js";
import { resistorBoardLayouts } from "./resistors.js";
import { sensorBoardLayouts } from "./sensors.js";
import { switchBoardLayouts } from "./switches.js";
import { timerBoardLayouts } from "./timer555.js";
import { transistorBoardLayouts } from "./transistors.js";

function configureLessonDiagrams(diagrams) {
  for (let e of [`resistor`, `series`, `parallel`, `divider`, `pot`, `power`, `bridge`]) {
    let t = diagrams[e];
    diagrams[e] = (n) => (n.view === `board` ? t(n) : resistorLayouts[e](n));
  }
  diagrams[`colour-code`] = resistorLayouts[`colour-code`];
  diagrams.kirchhoff = resistorLayouts.kirchhoff;
  diagrams[`cap-tank`] = waterTank;
  for (let e of Object.keys(componentLayouts)) {
    let t = diagrams[e];
    diagrams[e] = (n) => (n.view === `board` ? t(n) : componentLayouts[e](n));
  }
  return diagrams;
}
export var lessonLayouts = configureLessonDiagrams({
  ...resistorBoardLayouts,
  ...extraResistorBoardLayouts,
  ...ledBoardLayouts,
  ...diodeBoardLayouts,
  ...capacitorBoardLayouts,
  ...switchBoardLayouts,
  ...transistorBoardLayouts,
  ...sensorBoardLayouts,
  ...opampBoardLayouts,
  ...timerBoardLayouts,
  ...logicBoardLayouts,
  ...basicsBoardLayouts,
  ...basicLayouts,
});
