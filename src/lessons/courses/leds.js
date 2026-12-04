import { schematicRenderers } from "../../circuits/schematics/index.js";
import {
  ambientLightLevel,
  capitalise,
  diodeBranchCurrent,
  diodeCurrent,
  emissiveLightLevel,
  formatCurrent,
  formatResistance,
  formatVoltage,
  ledColours,
  ledForwardVoltages,
  resistorToleranceStep,
} from "../../electronics.js";
import {
  Ai,
  Di,
  Do,
  Ei,
  Oi,
  RED_LED_FORWARD_VOLTAGE,
  RED_LED_HEADROOM,
  Si,
  Ti,
  cr,
  formatOneDecimal,
  fr,
  hi,
  ki,
  kr,
  lr,
  pr,
  sr,
  ur,
  vi,
  wi,
  xi,
  xyChart,
} from "../models.js";

export const ledsCourse = {
  id: `leds`,
  title: `LEDs & diodes`,
  icon: `led`,
  blurb: `Light that only flows one way: polarity, forward voltage, why LEDs need a resistor, the plain diode, the zener that holds a voltage, four diodes that turn AC into DC, and mixing colours with an RGB LED.`,
  experiments: [
    {
      id: `led-polarity`,
      title: `One way only`,
      cardTitle: `1. One way<br />only`,
      thumb: `led`,
      heading: `One way only`,
      lede: `An LED is a diode: it lets current through in one direction only. The long leg (the anode) goes towards +, the short leg (the cathode, by the flat edge of the rim) towards −. Turn it round and it blocks the current, and stays dark.`,
      features: [
        [`led`, `Long leg to +, short leg to −`],
        [`flow`, `Backwards, no current flows at all`],
        [`bulb`, `Click the LED to turn it round`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, e.flip === `forward` ? `long leg to +` : `long leg to −`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [
        {
          key: `flip`,
          part: `led-red`,
          label: `Which way round`,
          type: `choice`,
          value: `forward`,
          options: [
            {
              value: `forward`,
              label: `Long leg to +`,
              note: `Current flows from the long leg (anode) to the short one (cathode): it lights.`,
            },
            {
              value: `reverse`,
              label: `Long leg to −`,
              note: `Backwards: the LED blocks the current and nothing flows.`,
            },
          ],
        },
      ],
      solve(e) {
        let t = e.flip === `forward`;
        let n = t ? diodeBranchCurrent(3, 220) : 0;
        return {
          amps: n,
          forward: t,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
          },
          label: {
            part: `led-red`,
            text: t ? formatCurrent(n) : `blocked`,
          },
        };
      },
      maths: (e, t) =>
        t.forward
          ? `
          <p>The right way round, the LED keeps about ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V and the resistor takes the rest:</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V) ÷ 220 Ω = <b>${formatCurrent(t.amps)}</b></div>
          <p>Turn it round and see what happens to the numbers.</p>`
          : `
          <p>Backwards, the LED blocks:</p>
          <div class="eq big">I = 0</div>
          <p>With no current, the resistor has nothing to drop (V = I × R = 0), so the whole ${formatOneDecimal(3)} V sits across the LED — but it still won’t let any through.</p>
          <p class="note">An LED only takes about 5 V backwards before it breaks down, so don’t push your luck with bigger voltages.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: `220 Ω`,
            },
          ],
          led: {
            lit: n && t.forward,
            reversed: !t.forward,
          },
          current: n && t.forward && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `+ goes through the resistor<br />to the LED’s long leg.`,
          x: -505,
          y: -372,
          w: 270,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Click it to turn it<br />the other way round.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `220 Ω`,
          body: `Keeps the current<br />in check.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `led-colours`,
      title: `Colours and volts`,
      cardTitle: `2. Colours<br />& volts`,
      thumb: `leds`,
      heading: `Every colour needs its own voltage`,
      lede: `Each colour of LED needs a different voltage before it lights: red about 2 V, green a little more, blue and white about 3 V. 3 V only just reaches a blue LED; 4.5 V is plenty.`,
      features: [
        [`led`, `Click the LED to change its colour`],
        [`battery`, `Click the supply for 3 V or 4.5 V`],
        [`bolt`, `Blue and white need about 3 V`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `${formatOneDecimal(e.cells * resistorToleranceStep)} V`],
        [`resistor`, `Resistor`, `100 Ω`],
        [`led`, `${capitalise(e.color)} LED`, `needs ${formatOneDecimal(ledForwardVoltages[e.color])} V`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [
        {
          key: `color`,
          part: `led-red`,
          label: `Colour`,
          type: `swatch`,
          value: `red`,
          options: Object.entries(ledColours).map(([e, t]) => ({
            value: e,
            label: `${capitalise(e)} · ${formatOneDecimal(ledForwardVoltages[e])} V`,
            color: t,
          })),
        },
        {
          key: `cells`,
          part: `battery`,
          label: `Voltage`,
          type: `choice`,
          value: 2,
          options: [
            {
              value: 2,
              label: `3 V`,
              note: `Plenty for red, yellow and green.`,
            },
            {
              value: 3,
              label: `4.5 V`,
              note: `Enough for any colour.`,
            },
          ],
        },
      ],
      chart: true,
      solve(e) {
        let t = e.cells * resistorToleranceStep;
        let n = diodeBranchCurrent(t, 100, e.color);
        return {
          volts: t,
          amps: n,
          chart: xyChart(
            `LED current against supply voltage`,
            {
              label: `supply voltage`,
              unit: `V`,
              max: 5,
            },
            {
              label: `LED current`,
              unit: `mA`,
              max: 30,
            },
            (t) => kr(diodeBranchCurrent(t, 100, e.color)),
            [t, kr(n)],
            {
              notes: [
                {
                  x: ledForwardVoltages[e.color] - 0.15,
                  y: 24,
                  text: `needs ${formatOneDecimal(ledForwardVoltages[e.color])} V`,
                  anchor: `end`,
                },
              ],
              reading: `${formatOneDecimal(t)} V → ${formatCurrent(n)}`,
            },
          ),
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
          },
          label: {
            part: `led-red`,
            text: formatCurrent(n),
          },
        };
      },
      maths: (e, t) => {
        let n = t.volts - ledForwardVoltages[e.color];
        return `
          <p>The LED keeps its forward voltage; the resistor gets whatever is left:</p>
          <div class="eq big">I = (V − V<sub>f</sub>) ÷ R</div>
          ${
            n >= 0.15
              ? `<div class="eq">I = (${formatOneDecimal(t.volts)} V − ${formatOneDecimal(ledForwardVoltages[e.color])} V) ÷ 100 Ω = <b>${formatCurrent(t.amps)}</b></div>${t.amps > 0.02 ? `<p>That is a little more than the ${formatCurrent(emissiveLightLevel)} a small LED is made for — the next lesson shows what too much current does. A 150 Ω resistor would bring it down to ${formatCurrent(diodeBranchCurrent(t.volts, 150, e.color))}.</p>` : ``}`
              : `<div class="eq">${formatOneDecimal(t.volts)} V − ${formatOneDecimal(ledForwardVoltages[e.color])} V = ${n >= 0 ? `only ${formatOneDecimal(n)} V` : `less than nothing`}</div>
          <p>${n >= 0 ? `Almost nothing is left over` : `The supply doesn’t even reach the LED’s voltage`}, so the formula says no current at all. In fact an LED’s voltage isn’t a sharp edge: just below it a little current still creeps through — here <b>${formatCurrent(t.amps)}</b>, enough for only the faintest glow. It needs more volts.</p>`
          }
          <div class="band-row">${Object.keys(ledColours)
            .map(
              (e) =>
                `<span><span class="band-chip" style="--c:${ledColours[e]}"></span><b>${formatOneDecimal(ledForwardVoltages[e])} V</b><small>${e}</small></span>`,
            )
            .join(``)}</div>
          <p class="note">Bluer light carries more energy, so blue LEDs need more voltage. A white LED is a blue one inside, coated with a yellow phosphor that turns some of its blue light into the rest of the colours — so it needs a blue LED’s voltage too.</p>
          <p class="note">Green comes in two kinds: the classic yellowish green here needs about ${formatOneDecimal(ledForwardVoltages.green)} V, but a bright “true green” LED is made like a blue one and needs about 3 V.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          volts: `${formatOneDecimal(t.volts)} V`,
          parts: [
            {
              kind: `resistor`,
              label: `100 Ω`,
            },
          ],
          led: {
            lit: n && t.amps > 0.0002 && ledColours[e.color],
          },
          current: n && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `Pick 3 V or 4.5 V<br />in its settings.`,
          x: -505,
          y: -372,
          w: 270,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Click it to try<br />another colour.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `100 Ω`,
          body: `Takes the voltage<br />the LED leaves.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `led-burn`,
      title: `Too much current`,
      cardTitle: `3. Too much<br />current`,
      thumb: `link`,
      heading: `Too much current`,
      lede: `An LED doesn’t know when to stop: past its forward voltage, the current shoots up. The resistor is what holds it back. Take the resistor away and the LED gets several times its 20 mA, for about a second.`,
      features: [
        [`resistor`, `Smaller resistor, more current`],
        [`bolt`, `About 20 mA is plenty for an LED`],
        [`led`, `Without a resistor, it burns out`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, e.ohms ? `Resistor` : `Wire link`, e.ohms ? formatResistance(e.ohms) : `no resistance`],
        [`led`, `Red LED`, `up to 20 mA`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [
        {
          key: `ohms`,
          part: `r1`,
          label: `In place of the resistor`,
          type: `choice`,
          value: 220,
          options: [
            {
              value: 220,
              label: `220 Ω`,
              note: `About 4.5 mA: comfortable.`,
            },
            {
              value: 100,
              label: `100 Ω`,
              note: `About 10 mA: bright.`,
            },
            {
              value: 47,
              label: `47 Ω`,
              note: `About 21 mA: right at the limit.`,
            },
            {
              value: 0,
              label: `Wire link`,
              note: `No resistor at all: around 100 mA. Goodbye, LED.`,
            },
          ],
        },
      ],
      chart: true,
      solve(e, t) {
        let n = !!t?.burnt?.has(`led-red`);
        let r = n ? 0 : diodeBranchCurrent(3, e.ohms || 10);
        return {
          amps: r,
          burnt: n,
          chart: xyChart(
            `LED current against resistance`,
            {
              label: `resistance`,
              unit: `Ω`,
              max: 250,
            },
            {
              label: `LED current`,
              unit: `mA`,
              max: 110,
            },
            (e) => kr(diodeBranchCurrent(3, Math.max(e, 10))),
            [e.ohms, kr(r)],
            {
              marks: [
                {
                  y: 20,
                  label: `the LED’s limit`,
                },
              ],
              reading: n ? `burnt out` : formatCurrent(r),
            },
          ),
          leds: {
            "led-red": r,
          },
          burn: r > 0.04 ? [`led-red`] : [],
          flows: {
            main: r,
          },
          label: {
            part: `led-red`,
            text: n ? `burnt out` : formatCurrent(r),
          },
        };
      },
      maths: (e, t) =>
        e.ohms
          ? `
          <p>The LED keeps ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V, the resistor holds the current back:</p>
          <div class="eq">I = ${formatOneDecimal(RED_LED_HEADROOM)} V ÷ ${formatResistance(e.ohms)} = <b>${formatCurrent(t.amps)}</b></div>
          <p>${t.amps > 0.019 ? `That is right at the LED’s limit: it will be bright, and warm.` : `Well inside the LED’s 20 mA.`}</p>`
          : `
          <p>With a plain wire there is nothing left to hold the current back but the LED’s own few ohms and the supply’s:</p>
          <div class="eq">I ≈ ${formatOneDecimal(RED_LED_HEADROOM)} V ÷ 10 Ω = <b>${formatCurrent(RED_LED_HEADROOM / 10)}</b></div>
          <p>Five times what it can take. The heat in its tiny chip:</p>
          <div class="eq">P = V × I = ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V × ${formatCurrent(RED_LED_HEADROOM / 10)} = <b>${((RED_LED_FORWARD_VOLTAGE * RED_LED_HEADROOM) / 10).toFixed(2)} W</b></div>
          ${t.burnt ? `<p>It lasted about a second. Now it is an open circuit: nothing flows at all.</p>` : ``}
          <p class="note">Every LED needs something to limit its current, usually a resistor.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            e.ohms
              ? {
                  kind: `resistor`,
                  label: formatResistance(e.ohms),
                }
              : {
                  kind: `link`,
                  label: `wire link`,
                },
          ],
          led: {
            lit: n && !t.burnt,
            burnt: t.burnt,
          },
          current: n && !t.burnt && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `Resistor`,
          body: `Click it: try smaller<br />values, then none.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Happy with up to<br />about 20 mA.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `A steady 3 V.<br />Click it to switch on.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
      ],
    },
    {
      id: `diode`,
      title: `The plain diode`,
      cardTitle: `4. The plain<br />diode`,
      thumb: `diode`,
      heading: `The plain diode`,
      lede: `A plain diode is an LED without the light: a one-way valve for current. The black band marks the cathode, and current flows towards it. Getting through costs about 0.7 V — on a 3 V supply that is a big part of what the LED’s resistor had, so the LED gets much less current.`,
      features: [
        [`diode`, `Current flows towards the band`],
        [`flow`, `Turn it round and it blocks`],
        [`bolt`, `It keeps about 0.7 V for itself`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Resistor`, `100 Ω`],
        [`diode`, `1N4148 diode`, e.dir === `forward` ? `band towards the LED` : `band towards +`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [
        {
          key: `dir`,
          part: `d1`,
          label: `Which way round`,
          type: `choice`,
          value: `forward`,
          options: [
            {
              value: `forward`,
              label: `Band to the LED`,
              note: `Current flows towards the band: it goes through.`,
            },
            {
              value: `reverse`,
              label: `Band to +`,
              note: `Backwards: the diode blocks.`,
            },
          ],
        },
      ],
      solve(e) {
        let t = e.dir === `forward`;
        let n = t ? diodeCurrent(3, 100, ambientLightLevel + RED_LED_FORWARD_VOLTAGE) : 0;
        return {
          amps: n,
          forward: t,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
          },
          label: {
            part: `led-red`,
            text: formatCurrent(n),
          },
        };
      },
      maths: (e, t) =>
        t.forward
          ? `
          <p>The diode keeps ${formatOneDecimal(ambientLightLevel)} V, the LED ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V, and the resistor gets the rest:</p>
          <div class="eq">V = ${formatOneDecimal(3)} − ${formatOneDecimal(ambientLightLevel)} − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} = <b>${formatOneDecimal(3 - ambientLightLevel - RED_LED_FORWARD_VOLTAGE)} V</b></div>
          <div class="eq">I = ${formatOneDecimal(3 - ambientLightLevel - RED_LED_FORWARD_VOLTAGE)} V ÷ 100 Ω = <b>${formatCurrent(t.amps)}</b></div>
          <p>Without the diode it would be ${formatCurrent(RED_LED_HEADROOM / 100)}: those 0.7 V cost the LED most of its current.</p>`
          : `
          <p>Backwards, the diode blocks:</p>
          <div class="eq big">I = 0</div>
          <p>With no current, neither the resistor nor the LED drops anything, so the whole ${formatOneDecimal(3)} V sits across the diode.</p>
          <p class="note">That’s why diodes guard circuits against batteries put in the wrong way round.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: `100 Ω`,
            },
            {
              kind: `diode`,
              label: `1N4148`,
              reversed: !t.forward,
            },
          ],
          led: {
            lit: n && t.forward,
          },
          current: n && t.forward && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:d1`,
          icon: `diode`,
          wide: true,
          title: `Diode`,
          body: `The band is the cathode.<br />Click to turn it round.`,
          x: -170,
          y: -372,
          w: 272,
          side: `bottom`,
          at: 160,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Dimmer: the diode<br />took 0.7 V.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `100 Ω`,
          body: `Gets what the diode<br />and LED leave.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
      ],
    },
    {
      id: `zener`,
      title: `Zener diode`,
      cardTitle: `5. Zener<br />diode`,
      thumb: `zener`,
      heading: `The zener diode`,
      lede: `A zener diode is used the wrong way round, its band towards +. Backwards, a plain diode just blocks; a zener blocks until the voltage across it reaches its zener voltage — 4.7 V for this one — and then holds it there, however much higher the supply goes. The resistor takes the rest. Turn the supply up and watch the meter.`,
      features: [
        [`diode`, `Turned round, it holds 4.7 V`],
        [`battery`, `Click the supply to change its voltage`],
        [`meter`, `The meter reads the zener’s voltage`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `${e.volts} V`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`diode`, `4.7 V zener diode`, e.dir === `forward` ? `band towards −` : `band towards +`],
        [`meter`, `Multimeter`, `set to V, across the zener`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [
        {
          key: `volts`,
          part: `battery`,
          label: `Voltage`,
          type: `choice`,
          value: 6,
          options: xi.map((e) => ({
            value: e,
            label: `${e} V`,
            note:
              e < vi
                ? `Less than the zener’s ${vi} V: it blocks.`
                : `More than ${vi} V: the zener holds ${vi} V and the resistor takes the rest.`,
          })),
        },
        {
          key: `dir`,
          part: `d1`,
          label: `Which way round`,
          type: `choice`,
          value: `reverse`,
          options: [
            {
              value: `reverse`,
              label: `Band to +`,
              note: `Turned round, as a zener is used: it holds 4.7 V.`,
            },
            {
              value: `forward`,
              label: `Band to −`,
              note: `Forwards: just a diode, keeping about 0.7 V.`,
            },
          ],
        },
      ],
      chart: true,
      solve(e) {
        let t = Si(e.volts, e.dir);
        let n = xyChart(
          `Zener voltage against supply`,
          {
            label: `supply`,
            unit: `V`,
            max: 9,
          },
          {
            label: `zener voltage`,
            unit: `V`,
            max: 6,
          },
          (t) => Si(t, e.dir).vz,
          [e.volts, t.vz],
          {
            marks: [
              t.reverse
                ? {
                    y: vi,
                    label: `its zener voltage: ${vi} V`,
                  }
                : {
                    y: ambientLightLevel,
                    label: `a diode’s ${ambientLightLevel} V`,
                  },
            ],
            reading: `${e.volts} V → ${formatVoltage(t.vz)}`,
          },
        );
        return {
          ...t,
          chart: n,
          meter: {
            mode: `volts`,
            value: t.vz,
          },
          flows: {
            main: t.i,
          },
          label: {
            part: `d1`,
            text: formatCurrent(t.i),
          },
        };
      },
      maths: (e, t) => {
        let n = hi(
          [`Supply`, `Zener`, `Current`],
          xi.map((t) => {
            let n = Si(t, e.dir);
            return [`${t} V`, formatVoltage(n.vz), formatCurrent(n.i)];
          }),
          xi.indexOf(e.volts),
        );
        if (t.reverse) {
          return `
          ${
            e.volts < vi
              ? `<p>${e.volts} V is less than the zener’s ${vi} V, so it blocks like any diode turned round. Almost no current flows, the resistor drops almost nothing, and nearly the whole supply sits across the zener:</p>
          <div class="eq">V<sub>Z</sub> = <b>${formatVoltage(t.vz)}</b></div>`
              : `<p>${e.volts} V is more than the zener’s ${vi} V, so it conducts — just enough that the 220 Ω drops everything over ${vi} V:</p>
          <div class="eq">V<sub>Z</sub> = <b>${formatVoltage(t.vz)}</b></div>
          <div class="eq">I = (${e.volts} V − ${formatVoltage(t.vz)}) ÷ 220 Ω ≈ <b>${formatCurrent(t.i)}</b></div>`
          }
          <p>Above ${vi} V a higher supply only means more current and a bigger share for the resistor; the zener’s voltage hardly moves (it creeps up a little with the current):</p>
          ${n}
          <p class="note">That makes a zener the simplest voltage regulator: something that needs a steady ${vi} V can sit across it. The resistor is not optional — without it nothing would limit the current above ${vi} V, and the zener would burn out. Zeners come in the E24 series of voltages: 3.3 V, 3.6 V, 3.9 V, 4.3 V, 4.7 V, 5.1 V, 5.6 V, 6.2 V and on.</p>`;
        } else {
          return `
          <p>Forwards, a zener is an ordinary diode: it conducts once it has about ${formatOneDecimal(ambientLightLevel)} V, and the 220 Ω gets the rest:</p>
          <div class="eq">I = (${e.volts} V − ${formatOneDecimal(ambientLightLevel)} V) ÷ 220 Ω = <b>${formatCurrent(t.i)}</b></div>
          ${n}
          <p>Turn it round to see what makes it different.</p>`;
        }
      },
      schematic: (e, t, n) =>
        schematicRenderers.zener({
          on: n,
          volts: `${e.volts} V`,
          reverse: t.reverse,
          reading: n && formatVoltage(t.vz),
          current: n && t.i > 0.00001 && formatCurrent(t.i),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `Set it from 3 V<br />to 9 V.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:d1`,
          icon: `diode`,
          wide: true,
          title: `Zener Diode`,
          body: `Turned round, it<br />holds 4.7 V.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Multimeter`,
          body: `Reads the voltage<br />across the zener.`,
          x: 230,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `220 Ω`,
          body: `Takes whatever is<br />over 4.7 V.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
      ],
    },
    {
      id: `rectifier`,
      title: `Bridge rectifier`,
      cardTitle: `6. Bridge<br />rectifier`,
      thumb: `rectifier`,
      heading: `The bridge rectifier: AC in, DC out`,
      lede: `An AC supply pushes one way, then the other: its voltage swings to + and then to −, fifty times a second. An LED, like most electronics, wants DC: current one way only.

A diode is a one-way valve, so a single diode lets only the + half through, and the LED gets bumps of current with gaps between them. Four diodes in a diamond, a bridge, do better: whichever way the AC pushes, two of them steer it the same way through the LED, so both halves are used.

There are two ways to build it, listed below: switch between them under Build it in the Circuit tab. It runs 25 times slower, so you can watch the LED and the current; real speed is there too.`,
      features: [
        [`diode`, `One diode: only the + half gets through`],
        [`diode`, `Bridge, four diodes: both halves get through`],
        [`wave`, `The chart: the AC faint, what reaches the LED bold`],
      ],
      components: (e) => [
        [`battery`, `AC adapter`, `${sr} V peak, ${cr} Hz`],
        e.build === `one`
          ? [`diode`, `1N4001 diode`, `one, band towards the LED`]
          : [`diode`, `1N4001 diodes`, `four, in a diamond`],
        [`resistor`, `Resistor`, formatResistance(ur)],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, e.build === `one` ? `1` : `0`],
      ],
      params: [
        {
          key: `build`,
          part: `circuit`,
          label: `Rectifier`,
          type: `choice`,
          value: `bridge`,
          options: [
            {
              value: `bridge`,
              label: `Bridge: four diodes`,
              note: `Both halves of the wave get through: the LED gets a bump 100 times a second.`,
            },
            {
              value: `one`,
              label: `One diode`,
              note: `Only the + half gets through: the LED is dark for the whole − half.`,
            },
          ],
        },
        {
          key: `speed`,
          part: `circuit`,
          label: `Speed`,
          type: `choice`,
          value: `slow`,
          options: [
            {
              value: `slow`,
              label: `25 × slower`,
              note: `Two cycles a second, slow enough to watch the LED and the current.`,
            },
            {
              value: `real`,
              label: `Real speed`,
              note: `50 cycles a second: too fast for your eye, which sees the average.`,
            },
          ],
        },
      ],
      live: true,
      chart: true,
      watch: (e) => e.seen * 100,
      initial: () => ({
        t: 0,
        vs: 0,
        out: 0,
        il: 0,
        seen: 0,
        hist: [],
        raw: [],
        last: -1,
      }),
      step(e, t, n, { on: r }) {
        let i = t.build !== `one`;
        let a = n * (t.speed === `real` ? 1 : 1 / lr);
        let o = 0;
        for (let t = a; t > 1e-9; t -= 0.00005) {
          let n = Math.min(t, 0.00005);
          e.t += n;
          let a = r ? pr(e.t) : 0;
          let s = i ? Math.max(0, Math.abs(a) - ambientLightLevel * 2) : Math.max(0, a - ambientLightLevel);
          e.vs = a;
          e.out = s;
          e.il = diodeCurrent(s, ur, RED_LED_FORWARD_VOLTAGE);
          o += e.il * n;
          if (e.t - e.last >= 0.0002) {
            e.last = e.t;
            e.hist.push([e.t, s]);
            e.raw.push([e.t, a]);
          }
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - fr - 0.005) {
          e.hist.shift();
        }
        while (e.raw.length > 2 && e.raw[0][0] < e.t - fr - 0.005) {
          e.raw.shift();
        }
        let s = a > 0 ? o / a : e.il;
        e.seen += (s - e.seen) * (1 - Math.exp(-n / Do));
      },
      solve(e, t, n) {
        let r = !!t?.on;
        let i = e.build !== `one`;
        let a = e.speed === `real`;
        let o = RED_LED_FORWARD_VOLTAGE + (i ? 2 : 1) * ambientLightLevel;
        let s = 0.5 - Math.asin(Math.min(1, o / sr)) / Math.PI;
        let c = i ? s * 2 : s;
        let l = n?.il ?? 0;
        let u = (n?.vs ?? 0) > 0;
        return {
          bridge: i,
          share: c,
          out: n?.out ?? 0,
          leds: {
            "led-red": n?.seen ?? 0,
          },
          flows: a
            ? {
                pos: (n?.seen ?? 0) / (i ? 2 : 1),
                neg: i ? (n?.seen ?? 0) / 2 : 0,
              }
            : {
                pos: u ? l : 0,
                neg: u ? 0 : l,
              },
          label: {
            part: `led-red`,
            text: r ? `lit ${Math.round(c * 100)}% of the time` : `off`,
          },
          chart: {
            points: n?.hist ?? [],
            ghost: n?.raw ?? [],
            now: n?.t ?? 0,
            seconds: fr,
            min: -6,
            max: sr,
            unit: `V`,
            label: a ? `The AC and what reaches the LED` : `AC and output · 25 × slower`,
            marks: [
              {
                y: 0,
                label: `0 V`,
              },
            ],
          },
        };
      },
      maths: (e, t) => {
        let n = `${sr} V − ${formatOneDecimal(ambientLightLevel)} V = <b>${formatOneDecimal(sr - ambientLightLevel)} V</b>`;
        let r = `${sr} V − 2 × ${formatOneDecimal(ambientLightLevel)} V = <b>${formatOneDecimal(sr - ambientLightLevel * 2)} V</b>`;
        return `
          <p>The adapter swings to ${sr} V one way and ${sr} V the other, ${cr} times a second.</p>
          ${
            t.bridge
              ? `<p>Through the bridge the current always passes two diodes, each taking about ${formatOneDecimal(ambientLightLevel)} V, so at the top of each bump the LED and its resistor get</p>
          <div class="eq">${r}</div>
          <p>When the wave is +, two diodes on opposite sides of the diamond carry it (D1 and D4 in the diagram); when it is −, the other two. Either way it comes out of the + corner, through the LED, into the − corner: <b>100 bumps a second</b>, and the LED is lit about <b>${Math.round(t.share * 100)}%</b> of the time.</p>`
              : `<p>With one diode only the + half gets through, less the diode’s ${formatOneDecimal(ambientLightLevel)} V:</p>
          <div class="eq">${n}</div>
          <p>During the − half the diode blocks and nothing reaches the LED: <b>${cr} bumps a second</b>, with gaps, and the LED is lit only about <b>${Math.round(t.share * 100)}%</b> of the time.</p>`
          }
          <p class="note">The bridge costs one diode’s voltage more (${formatOneDecimal(sr - ambientLightLevel * 2)} V at the top instead of ${formatOneDecimal(sr - ambientLightLevel)} V), but it uses both halves of the wave. A capacitor across the output fills in the dips between bumps — the Capacitors tutorial’s Smoothing lesson — and with bumps twice as often it has only half as long to sag.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.rectifier({
          on: n,
          bridge: t.bridge,
          lit: n && t.leds[`led-red`] > 0.0002,
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `wave`,
          title: `AC Adapter`,
          body: `6 V peaks, one way<br />then the other.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:d1`,
          icon: `diode`,
          title: `Diodes`,
          body: `Steer the current<br />one way.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `Red LED`,
          body: `Lit by the bumps<br />that get through.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `led-series`,
      title: `LEDs in series`,
      cardTitle: `7. LEDs in<br />series`,
      thumb: `twoleds`,
      heading: `LEDs in series`,
      lede: `Two LEDs in a row share one current, but each needs its own voltage: about 2 V for a red one. Together that is 4 V, more than 3 V can give. Turn the supply up to 4.5 V and both light up.`,
      features: [
        [`led`, `Each red LED needs about 2 V`],
        [`series`, `In series their voltages add up`],
        [`battery`, `Click the supply for 4.5 V`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `${formatOneDecimal(e.cells * resistorToleranceStep)} V`],
        [`resistor`, `Resistor`, `47 Ω`],
        [`led`, `Red LED`, `needs ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`led`, `${capitalise(e.color2)} LED`, `needs ${formatOneDecimal(ledForwardVoltages[e.color2])} V`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        {
          key: `cells`,
          part: `battery`,
          label: `Voltage`,
          type: `choice`,
          value: 2,
          options: [
            {
              value: 2,
              label: `3 V`,
              note: `Not enough for two LEDs.`,
            },
            {
              value: 3,
              label: `4.5 V`,
              note: `Enough for both, with a little to spare.`,
            },
          ],
        },
        {
          key: `color2`,
          part: `led-red-2`,
          label: `Colour`,
          type: `swatch`,
          value: `red`,
          options: [`red`, `yellow`, `green`].map((e) => ({
            value: e,
            label: `${capitalise(e)} · ${formatOneDecimal(ledForwardVoltages[e])} V`,
            color: ledColours[e],
          })),
        },
      ],
      chart: true,
      solve(e) {
        let t = e.cells * resistorToleranceStep;
        let n = RED_LED_FORWARD_VOLTAGE + ledForwardVoltages[e.color2];
        let r = diodeCurrent(t, 47, n);
        return {
          volts: t,
          drop: n,
          amps: r,
          chart: xyChart(
            `LED current against supply voltage`,
            {
              label: `supply voltage`,
              unit: `V`,
              max: 6,
            },
            {
              label: `LED current`,
              unit: `mA`,
              max: 20,
            },
            (e) => kr(diodeCurrent(e, 47, n)),
            [t, kr(r)],
            {
              notes: [
                {
                  x: n - 0.15,
                  y: 16,
                  text: `needs ${formatOneDecimal(n)} V`,
                  anchor: `end`,
                },
              ],
              reading: `${formatOneDecimal(t)} V → ${formatCurrent(r)}`,
            },
          ),
          leds: {
            "led-red": r,
            "led-red-2": r,
          },
          flows: {
            main: r,
          },
          label: {
            part: `led-red-2`,
            text: formatCurrent(r),
          },
        };
      },
      maths: (e, t) => `
          <p>In series the LEDs’ voltages add up:</p>
          <div class="eq">V<sub>f</sub> = ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V + ${formatOneDecimal(ledForwardVoltages[e.color2])} V = <b>${formatOneDecimal(t.drop)} V</b></div>
          ${
            t.volts > t.drop
              ? `<p>Whatever the supply has beyond that pushes current through the 47 Ω:</p>
          <div class="eq">I = (${formatOneDecimal(t.volts)} V − ${formatOneDecimal(t.drop)} V) ÷ 47 Ω = <b>${formatCurrent(t.amps)}</b></div>
          <p>The same current lights both LEDs.</p>`
              : `<p>The supply’s ${formatOneDecimal(t.volts)} V is less than the ${formatOneDecimal(t.drop)} V the pair needs, so nothing is left to push current through the 47 Ω. An LED’s voltage isn’t a sharp edge, but ${formatOneDecimal(t.drop - t.volts)} V short is far too much: practically no current flows, and both stay dark.</p>`
          }
          <p class="note">That is why torches and fairy lights with several LEDs in a row run on higher voltages — or put the LEDs side by side instead, each with its own resistor.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          volts: `${formatOneDecimal(t.volts)} V`,
          parts: [
            {
              kind: `resistor`,
              label: `47 Ω`,
            },
          ],
          leds: 2,
          led: {
            lit: n && t.amps > 0.0002,
          },
          current: n && t.amps > 0.0002 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `3 V for now.<br />Turn it up to 4.5 V.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED 1`,
          body: `Needs about 2 V.`,
          x: -160,
          y: -372,
          w: 220,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red-2`,
          icon: `led`,
          title: `LED 2`,
          body: `Needs another 2 V.<br />Click to change colour.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `rgb`,
      title: `RGB colour mixing`,
      cardTitle: `8. RGB colour<br />mixing`,
      thumb: `rgb`,
      heading: `Mixing colours with light`,
      lede: `An RGB LED is three LEDs — red, green and blue — under one milky lens, sharing one leg to −. Each colour has its own resistor and a knob (a pot) to turn it up or down. Light mixes the opposite way to paint: red and green make yellow, and all three make white.`,
      features: [
        [`rgb`, `Three LEDs under one lens`],
        [`knob`, `Turn a knob to change one colour`],
        [`check`, `Try for yellow, cyan, magenta and white`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `4.5 V`],
        [`rgb`, `RGB LED`, `common cathode: one leg to −`],
        [`knob`, `Potentiometers`, `3 × 10 kΩ · now ${Ti.map((t) => formatResistance(Ei(e[t]))).join(`, `)}`],
        [`resistor`, `Resistors`, `150 Ω (red), 2 × 100 Ω`],
        [`wire`, `Jumper wires`, `4`],
      ],
      params: [
        {
          key: `goal`,
          part: `circuit`,
          label: `Challenge`,
          type: `choice`,
          value: 0,
          options: [
            {
              value: 0,
              label: `Free mixing`,
              note: `Turn the three knobs and see what you get.`,
            },
            {
              value: `yellow`,
              label: `Make yellow`,
              note: `Two colours, about equally bright.`,
            },
            {
              value: `cyan`,
              label: `Make cyan`,
              note: `The colour between green and blue.`,
            },
            {
              value: `magenta`,
              label: `Make magenta`,
              note: `Two colours that aren’t next to each other in the rainbow.`,
            },
            {
              value: `white`,
              label: `Make white`,
              note: `All of them.`,
            },
          ],
        },
        ...Ti.map((e) => ({
          key: e,
          part: `pot-${e}`,
          label: `${capitalise(wi[e].name)} knob`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: e === `g` ? 0 : 100,
          unit: `%`,
          tint: wi[e].color,
        })),
      ],
      solve(e) {
        let t = Di(e);
        let n = t.r.i + t.g.i + t.b.i;
        return {
          mix: t,
          name: Oi(t),
          leds: {
            rgb: n,
          },
          flows: {
            all: n,
            r: t.r.i,
            g: t.g.i,
            b: t.b.i,
            rg: t.r.i + t.g.i,
            gb: t.g.i + t.b.i,
          },
          label: {
            part: `rgb`,
            text: Oi(t),
          },
        };
      },
      maths: (e, t) => {
        let n = Math.max(t.mix.r.level, t.mix.g.level, t.mix.b.level);
        let r = ki[e.goal];
        let i = r && n > 0.5 && Ti.every((e, i) => Math.abs(t.mix[e].level / n - r[i]) < 0.25);
        return `
          <p>Each colour is its own little circuit: 4.5 V, through its pot and resistor, into its LED. The current, as in any LED circuit:</p>
          <div class="eq big">I = (4.5 V − V<sub>f</sub>) ÷ (R + R<sub>pot</sub>)</div>
          ${hi(
            [`Colour`, `Needs`, `Pot`, `Current`],
            Ti.map((e) => [
              `<span class="band-chip" style="--c:${wi[e].color}"></span> ${wi[e].name}`,
              `${formatOneDecimal(wi[e].vf)} V`,
              formatResistance(t.mix[e].rp),
              formatCurrent(t.mix[e].i),
            ]),
            -1,
          )}
          <p>Together they look <b>${t.name}</b>: <span class="band-chip" style="--c:${Ai(t.mix)}"></span></p>
          ${r ? `<p>${i ? `<b class="lit">✓ That’s ${e.goal}.</b>` : `The challenge: make <b>${e.goal}</b>.`}</p>` : ``}
          <p>Your eye has three kinds of colour sensor, for red, green and blue light. Light that sets off two of them about equally looks like the colour between: red and green make yellow, green and blue make cyan, red and blue make magenta. All three make white. Screens make every colour this way, from tiny red, green and blue dots.</p>
          <p class="note">Red needs about 2 V, but green and blue are made like a blue LED and need about 3 V — so the supply is 4.5 V, and red gets a bigger resistor to keep the three about equal. Even turned right down, a 10 kΩ pot lets a little current through, so each colour keeps a faint glow. Mixing by eye isn’t straight-line: the last part of each knob’s turn does the most, as in the Variable resistor lesson.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.rgb({
          on: n,
          mix: t.mix,
          pots: Ti.map((e) => formatResistance(t.mix[e].rp)),
          current: n && formatCurrent(t.mix.r.i + t.mix.g.i + t.mix.b.i),
        }),
      callouts: [
        {
          anchor: `part:rgb`,
          icon: `rgb`,
          title: `RGB LED`,
          body: `Three LEDs under<br />one lens.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:pot-r`,
          icon: `knob`,
          title: `Red Knob`,
          body: `Drag round it to<br />turn red up.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:pot-g`,
          icon: `knob`,
          title: `Green Knob`,
          body: `The same for<br />green.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:pot-b`,
          icon: `knob`,
          title: `Blue Knob`,
          body: `And for blue.`,
          x: -505,
          y: 0,
          w: 220,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
      ],
    },
  ],
};
