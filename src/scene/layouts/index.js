import { capacitorLayouts } from "./capacitors.js";
import { extraResistorLayouts } from "./extra-resistors.js";
import { ledLayouts } from "./leds.js";
import { logicLayouts } from "./logic.js";
import { opampLayouts } from "./opamps.js";
import { sensorLayouts } from "./sensors.js";
import { switchLayouts } from "./switches.js";
import { transistorLayouts } from "./transistors.js";

export var componentLayouts = {
  ...extraResistorLayouts,
  ...ledLayouts,
  ...capacitorLayouts,
  ...switchLayouts,
  ...transistorLayouts,
  ...sensorLayouts,
  ...logicLayouts,
  ...opampLayouts,
};
