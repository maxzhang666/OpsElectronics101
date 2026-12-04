import { schematicRenderers } from "../../circuits/schematics/index.js";
import {
  capitalise,
  decodeResistorBands,
  diodeBranchCurrent,
  formatCurrent,
  formatResistance,
  formatVoltage,
  resistorBandColours,
  resistorBandFields,
  resistorBandNames,
  resistorMultipliers,
  resistorToleranceStep,
  resistorTolerances,
} from "../../electronics.js";
import {
  $a,
  Ba,
  Ga,
  Ia,
  Ja,
  Ka,
  La,
  Nr,
  Qa,
  RED_LED_FORWARD_VOLTAGE,
  RED_LED_HEADROOM,
  Ra,
  Ua,
  Vn,
  Wa,
  Xa,
  Ya,
  Yn,
  Za,
  _r,
  appendVoltageHistory,
  bandOptions,
  buildModeParameter,
  choiceParameter,
  extendedMultipliers,
  extendedTolerances,
  formatMultiplier,
  formatOneDecimal,
  formatSignedVoltage,
  hi,
  isBreadboardView,
  kr,
  no,
  potentiometerResistance,
  powerSupplyComponent,
  qa,
  ro,
  solveMotor,
  to,
  wireComponent,
  xyChart,
  za,
} from "../models.js";

export const resistorsCourse = {
  id: `resistors`,
  title: `Resistors`,
  icon: `resistor`,
  blurb: `Control how much current flows: ten experiments with a handful of resistors, built with big picture-book parts or on a breadboard.`,
  experiments: [
    {
      id: `resistor`,
      title: `How a resistor works`,
      cardTitle: `1. How it<br />works`,
      thumb: `resistor`,
      heading: `What a resistor does`,
      lede: `A resistor makes it harder for current to flow. Put one in line with a motor and it decides how much current the motor gets — and so how fast its fan spins. Too much resistance and the motor can’t even start.`,
      features: [
        [`battery`, `A steady 3 volts to work with`],
        [`resistor`, `Click the resistor to swap its value`],
        [`motor`, `Less resistance, more current, a faster fan`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`resistor`, `Resistor`, `${formatResistance(e.ohms)}, 1 W`],
        [`motor`, `DC motor with a fan`, `3 V hobby motor`],
        wireComponent(e, `1, and the motor’s leads`, 3),
      ],
      params: [
        buildModeParameter,
        choiceParameter(`ohms`, `r1`, `Resistance`, [1, 2.2, 4.7, 10, 22], 2.2, (e) => {
          let t = solveMotor(3, e);
          return `About ${formatCurrent(t.amps)}: ${t.stalled ? `not enough to start the motor` : `the fan turns at ${_r(t)}`}.`;
        }),
      ],
      chart: true,
      solve(e) {
        let t = solveMotor(3, e.ohms);
        let n = xyChart(
          `Fan speed against resistance`,
          {
            label: `resistance`,
            unit: `Ω`,
            max: 25,
          },
          {
            label: `fan speed`,
            unit: `rpm`,
            max: 9000,
          },
          (e) => solveMotor(3, e).rpm,
          [e.ohms, t.rpm],
          {
            notes: [
              {
                x: 25,
                y: 2300,
                text: `the motor stalls`,
                anchor: `end`,
              },
            ],
            reading: t.stalled ? `stalled` : `${formatResistance(e.ohms)} → ${_r(t)}`,
          },
        );
        return {
          ...t,
          chart: n,
          vr: t.amps * e.ohms,
          pr: t.amps * t.amps * e.ohms,
          motor: {
            rpm: t.rpm,
          },
          flows: {
            main: t.amps,
          },
          label: {
            part: `motor`,
            text: _r(t),
          },
        };
      },
      maths: (e, t) => `
          <p>The resistor and the motor share the supply’s ${formatOneDecimal(3)} V. With ${formatResistance(e.ohms)} in line, the current is</p>
          <div class="eq">I = <b>${formatCurrent(t.amps)}</b></div>
          <p>Ohm’s law gives the resistor’s share of the voltage; the motor gets the rest:</p>
          <div class="eq">V<sub>R</sub> = I × R = ${formatCurrent(t.amps)} × ${formatResistance(e.ohms)} = <b>${formatVoltage(t.vr)}</b></div>
          <div class="eq">V<sub>motor</sub> = ${formatOneDecimal(3)} V − ${formatVoltage(t.vr)} = <b>${formatVoltage(3 - t.vr)}</b></div>
          <p>Less voltage and current for the motor, and its fan turns more slowly:</p>
          ${hi(
            [`Resistor`, `Current`, `Fan`],
            [1, 2.2, 4.7, 10, 22].map((e) => {
              let t = solveMotor(3, e);
              return [formatResistance(e), formatCurrent(t.amps), _r(t)];
            }),
            [1, 2.2, 4.7, 10, 22].indexOf(e.ohms),
          )}
          <p>${t.stalled ? `With ${formatResistance(e.ohms)} the motor can’t start: ${formatCurrent(t.amps)} still flows through its coil, but that is too little to overcome the friction.` : `The current isn’t just 3 V ÷ (R + the coil’s 2.5 Ω): a spinning motor also works as a generator and pushes back against the battery. The faster it spins, the harder it pushes back — which is why a stalled motor draws the most current.`}</p>
          <p class="note">A motor takes hundreds of milliamps, far more than an LED, so these resistors are small — and they get warm: this one turns P = I² × R = ${t.pr.toFixed(2)} W into heat. ${t.pr > 0.25 ? `That is more than a small ¼-watt resistor can take` : `A small ¼-watt resistor is rated for at most 0.25 W and is best kept well under that, and with the bigger values here it would have to take up to 0.33 W`}, so the circuit uses 1-watt ones.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: formatResistance(e.ohms),
            },
          ],
          motor: {
            label: n ? _r(t) : `motor`,
          },
          current: n && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `3 V Supply`,
          body: `A steady 3 V.<br />Click it to switch on.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `Resistor`,
          body: `Click it to try<br />another value.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:motor`,
          icon: `motor`,
          title: `Motor & Fan`,
          body: `Spins faster with<br />more current.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `hole:5:+F`,
          icon: `rail`,
          title: `Power Rails`,
          body: `Each long rail is one<br />connection: + and −.`,
          x: -505,
          y: 0,
          w: 250,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
      ],
    },
    {
      id: `colour-code`,
      title: `Read the colour code`,
      cardTitle: `2. Colour<br />code`,
      thumb: `bands`,
      heading: `Read the colour code`,
      lede: `Resistors are too small for printed numbers, so their value is painted on in coloured bands. On the usual four-band kind: two digits, then the multiplier — how many zeros follow — then the tolerance, how far the real value may be from it. Click a band to pick it up, then dip it in a paint pot.`,
      features: [
        [`bands`, `Click a band, then a paint pot`],
        [`ruler`, `Read from the end the bands crowd towards`],
        [`check`, `Set yourself a value to make`],
      ],
      components: (e) => [
        [
          `resistor`,
          `Resistor`,
          `${formatResistance(decodeResistorBands(e))} ±${resistorTolerances[e.tol] * 100}%`,
        ],
        [
          `bands`,
          `Bands`,
          e.bands === 5 ? `5: three digits, multiplier, tolerance` : `4: two digits, multiplier, tolerance`,
        ],
      ],
      params: [
        {
          key: `bands`,
          part: `circuit`,
          label: `Bands`,
          type: `choice`,
          value: 4,
          options: [
            {
              value: 4,
              label: `4 bands`,
              note: `The usual kind: two digits, then the multiplier and tolerance.`,
            },
            {
              value: 5,
              label: `5 bands`,
              note: `Precision resistors: three digits, then the multiplier and tolerance.`,
            },
          ],
        },
        {
          key: `goal`,
          part: `circuit`,
          label: `Challenge`,
          type: `choice`,
          value: 0,
          options: [
            {
              value: 0,
              label: `Free painting`,
              note: `Paint any value you like.`,
            },
            {
              value: 220,
              label: `Make 220 Ω`,
              note: `The resistor that keeps an LED safe on 3 V.`,
            },
            {
              value: 4700,
              label: `Make 4.7 kΩ`,
              note: `Two digits, 4 and 7, then two zeros.`,
            },
            {
              value: 47000,
              label: `Make 47 kΩ`,
              note: `The same digits, one more zero.`,
            },
            {
              value: 1000000,
              label: `Make 1 MΩ`,
              note: `One million ohms: 1, 0 and five zeros.`,
            },
          ],
        },
        {
          key: `brush`,
          part: `r1`,
          label: `Painting`,
          type: `choice`,
          value: `band1`,
          options: Object.entries(Vn).map(([e, t]) => ({
            value: e,
            label: t,
          })),
        },
        {
          key: `band1`,
          part: `band1`,
          label: `1st band · digit`,
          type: `swatch`,
          value: `brown`,
          options: bandOptions(
            resistorBandNames.slice(1),
            (e) => `${capitalise(e)} · ${resistorBandNames.indexOf(e)}`,
          ),
        },
        {
          key: `band2`,
          part: `band2`,
          label: `2nd band · digit`,
          type: `swatch`,
          value: `black`,
          options: bandOptions(
            resistorBandNames,
            (e) => `${capitalise(e)} · ${resistorBandNames.indexOf(e)}`,
          ),
        },
        {
          key: `band3`,
          part: `band3`,
          label: `3rd band · digit`,
          type: `swatch`,
          value: `black`,
          options: bandOptions(
            resistorBandNames,
            (e) => `${capitalise(e)} · ${resistorBandNames.indexOf(e)}`,
          ),
        },
        {
          key: `mult`,
          part: `mult`,
          label: `Multiplier · ×`,
          type: `swatch`,
          value: `red`,
          options: bandOptions(
            Object.keys(resistorMultipliers),
            (e) => `${capitalise(e)} · × ${formatMultiplier(resistorMultipliers[e])}`,
          ),
        },
        {
          key: `tol`,
          part: `tol`,
          label: `Tolerance · ±`,
          type: `swatch`,
          value: `gold`,
          options: bandOptions(
            Object.keys(resistorTolerances),
            (e) => `${capitalise(e)} · ±${resistorTolerances[e] * 100}%`,
          ),
        },
      ],
      constrain(e) {
        if (e.bands !== 5 && e.brush === `band3`) {
          e.brush = `band1`;
        }
      },
      power: `none`,
      solve(e) {
        return {
          ohms: decodeResistorBands(e),
          flows: {},
          label: null,
        };
      },
      maths: (e, t) => {
        let n = e.bands === 5;
        let r = resistorBandFields(n ? 5 : 4);
        let i = resistorMultipliers[e.mult];
        let a = resistorTolerances[e.tol];
        let o = (e) => `<span class="band-chip" style="--c:${resistorBandColours[e]}"></span>`;
        let s = r.filter((e) => e.startsWith(`band`)).map((t) => resistorBandNames.indexOf(e[t]));
        let c = (t) =>
          t === `mult`
            ? `<b>× ${formatMultiplier(i)}</b><small>multiplier</small>`
            : t === `tol`
              ? `<b>±${a * 100}%</b><small>tolerance</small>`
              : `<b>${resistorBandNames.indexOf(e[t])}</b><small>${Vn[t].toLowerCase()}</small>`;
        let l = e.goal && Math.abs(t.ohms - e.goal) < e.goal * 0.000001;
        return `
          <p>Read the bands from the end they crowd towards (the tolerance band stands apart at the other end):</p>
          <div class="band-row">${r.map((t) => `<span>${o(e[t])}${c(t)}</span>`).join(``)}</div>
          <div class="eq">${s.join(``)} × ${formatMultiplier(i)} = <b>${formatResistance(t.ohms)}</b></div>
          <p>Within ±${a * 100}%, anything from ${formatResistance(t.ohms * (1 - a))} to ${formatResistance(t.ohms * (1 + a))} is a good resistor.</p>
          ${e.goal ? `<p>${l ? `<b class="lit">✓ That’s ${formatResistance(e.goal)}.</b>` : `The challenge: make <b>${formatResistance(e.goal)}</b>. ${n ? `With five bands that is three digits, then the multiplier.` : `Two digits, then the multiplier: how many zeros follow them.`}`}</p>` : ``}
          ${hi(
            [`Colour`, `Digit`, `Multiplier`, `Tolerance`],
            [...resistorBandNames, `gold`, `silver`].map((e) => [
              `${o(e)} ${capitalise(e)}`,
              resistorBandNames.includes(e) ? resistorBandNames.indexOf(e) : ``,
              extendedMultipliers[e] === undefined ? `` : `× ${formatMultiplier(extendedMultipliers[e])}`,
              extendedTolerances[e] === undefined ? `` : `±${extendedTolerances[e] * 100}%`,
            ]),
            -1,
          )}
          <p>The paint pots hold the bands you will meet most; the rest of the table (violet, grey and white as multipliers, the finest tolerances) turns up on precision parts.</p>
          <p class="note">A way to remember the digits: black, brown, red, orange, yellow, green, blue, violet, grey, white — the rainbow, with dark colours below it and pale ones above. No tolerance band at all means ±20%. Some resistors add a sixth band after the tolerance: how much the value drifts with temperature.</p>`;
      },
      schematic: (e, t) =>
        schematicRenderers.colourCode({
          bands: resistorBandFields(e.bands === 5 ? 5 : 4).map((t) => ({
            id: t,
            color: resistorBandColours[e[t]],
            text:
              t === `mult`
                ? `×${formatMultiplier(resistorMultipliers[e.mult])}`
                : t === `tol`
                  ? `±${resistorTolerances[e.tol] * 100}%`
                  : String(resistorBandNames.indexOf(e[t])),
          })),
          picked: e.brush,
          value: `${formatResistance(t.ohms)} ±${resistorTolerances[e.tol] * 100}%`,
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `bands`,
          wide: true,
          title: `Bands`,
          body: `Click one to pick<br />it up.`,
          x: -170,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 190,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:sign`,
          icon: `resistor`,
          wide: true,
          title: `Its Value`,
          body: `Digits × multiplier,<br />± its tolerance.`,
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
      id: `series`,
      title: `Resistors in series`,
      cardTitle: `3. Series<br />circuit`,
      thumb: `series`,
      heading: `Resistors in series`,
      lede: `One after another, resistors make the current push through each of them in turn. Their resistances simply add up — so the LED gets less current.`,
      features: [
        [`series`, `Total resistance = R1 + R2`],
        [`flow`, `The same current flows through both`],
        [`resistor`, `Click either resistor to change it`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`resistor`, `Resistor R1`, formatResistance(e.r1)],
        [`resistor`, `Resistor R2`, formatResistance(e.r2)],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        wireComponent(e, 2, 4),
      ],
      params: [
        buildModeParameter,
        choiceParameter(`r1`, `r1`, `R1`, [100, 220, 470, 1000], 220),
        choiceParameter(`r2`, `r2`, `R2`, [100, 220, 470, 1000], 220),
      ],
      chart: true,
      solve(e) {
        let t = e.r1 + e.r2;
        let n = diodeBranchCurrent(3, t);
        let r = xyChart(
          `LED current against total resistance`,
          {
            label: `total resistance`,
            unit: `Ω`,
            max: 2000,
            from: 20,
          },
          {
            label: `LED current`,
            unit: `mA`,
            max: 12,
          },
          (e) => kr(diodeBranchCurrent(3, e)),
          [t, kr(n)],
          {
            reading: `${formatResistance(t)} → ${formatCurrent(n)}`,
          },
        );
        return {
          total: t,
          amps: n,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
          },
          label: {
            part: `r2`,
            text: formatCurrent(n),
          },
          chart: r,
        };
      },
      maths: (e, t) => `
          <p>In series the resistances add up:</p>
          <div class="eq big">R = R1 + R2</div>
          <div class="eq">R = ${formatResistance(e.r1)} + ${formatResistance(e.r2)} = <b>${formatResistance(t.total)}</b></div>
          <p>The LED still keeps ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V, leaving ${formatOneDecimal(RED_LED_HEADROOM)} V for the pair:</p>
          <div class="eq">I = ${formatOneDecimal(RED_LED_HEADROOM)} V ÷ ${formatResistance(t.total)} = <b>${formatCurrent(t.amps)}</b></div>
          <p>Every bit of that current goes through both resistors. Each takes a share of the voltage in proportion to its size: R1 ${formatVoltage(t.amps * e.r1)}, R2 ${formatVoltage(t.amps * e.r2)}.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: `R1 ${formatResistance(e.r1)}`,
            },
            {
              kind: `resistor`,
              label: `R2 ${formatResistance(e.r2)}`,
            },
          ],
          led: {
            lit: n && t.amps > 0,
          },
          current: n && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `R1`,
          body: `First in line.<br />Click to change it.`,
          x: -170,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 140,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r2`,
          icon: `resistor`,
          wide: true,
          title: `R2`,
          body: `The same current<br />flows through it.`,
          x: 160,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Dimmer: the total<br />resistance went up.`,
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
      id: `parallel`,
      title: `Resistors in parallel`,
      cardTitle: `4. Parallel<br />circuit`,
      thumb: `parallel`,
      heading: `Resistors in parallel`,
      lede: `Side by side, resistors give the current more than one path. The current splits between them, and the total resistance drops below even the smallest one.`,
      features: [
        [`parallel`, `Two paths: the current splits`],
        [`flow`, `Most of it takes the easier path`],
        [`resistor`, `Click either resistor to change it`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`resistor`, `Resistor R1`, formatResistance(e.r1)],
        [`resistor`, `Resistor R2`, formatResistance(e.r2)],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        wireComponent(e, 2, 7),
      ],
      params: [
        buildModeParameter,
        choiceParameter(`r1`, `r1`, `R1`, [220, 470, 1000, 10000], 1000),
        choiceParameter(`r2`, `r2`, `R2`, [220, 470, 1000, 10000], 1000),
      ],
      chart: true,
      solve(e) {
        let t = (e.r1 * e.r2) / (e.r1 + e.r2);
        let n = diodeBranchCurrent(3, t);
        let r = n * t;
        return {
          total: t,
          amps: n,
          chart: xyChart(
            `LED current against total resistance`,
            {
              label: `total resistance`,
              unit: `Ω`,
              max: t > 1000 ? 5000 : 1000,
              from: 20,
            },
            {
              label: `LED current`,
              unit: `mA`,
              max: 12,
            },
            (e) => kr(diodeBranchCurrent(3, e)),
            [t, kr(n)],
            {
              reading: `${formatResistance(t)} → ${formatCurrent(n)}`,
            },
          ),
          i1: r / e.r1,
          i2: r / e.r2,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
            a: r / e.r1,
            b: r / e.r2,
          },
          label: {
            part: `led-red`,
            text: formatCurrent(n),
          },
        };
      },
      maths: (e, t) => `
          <p>In parallel the paths share the work. Two resistors together make:</p>
          <div class="eq big">R = R1 × R2 ÷ (R1 + R2)</div>
          <div class="eq">R = ${formatResistance(e.r1)} × ${formatResistance(e.r2)} ÷ ${formatResistance(e.r1 + e.r2)} = <b>${formatResistance(t.total)}</b></div>
          <p>Both get the same ${formatOneDecimal(RED_LED_HEADROOM)} V, so each passes its own current (Ohm’s law again):</p>
          <div class="eq">I1 = ${formatOneDecimal(RED_LED_HEADROOM)} V ÷ ${formatResistance(e.r1)} = <b>${formatCurrent(t.i1)}</b></div>
          <div class="eq">I2 = ${formatOneDecimal(RED_LED_HEADROOM)} V ÷ ${formatResistance(e.r2)} = <b>${formatCurrent(t.i2)}</b></div>
          <p>They meet again before the LED: ${formatCurrent(t.i1)} + ${formatCurrent(t.i2)} = ${formatCurrent(t.amps)}.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parallel: [
            {
              kind: `resistor`,
              label: `R1 ${formatResistance(e.r1)}`,
              current: n && formatCurrent(t.i1),
            },
            {
              kind: `resistor`,
              label: `R2 ${formatResistance(e.r2)}`,
              current: n && formatCurrent(t.i2),
            },
          ],
          led: {
            lit: n && t.amps > 0,
          },
          current: n && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `R1`,
          body: `One path for<br />the current.`,
          x: -170,
          y: -372,
          w: 220,
          side: `bottom`,
          at: 140,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r2`,
          icon: `resistor`,
          wide: true,
          title: `R2`,
          body: `A second path,<br />side by side.`,
          x: -505,
          y: 0,
          w: 230,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Brighter: two paths<br />let more through.`,
          x: 240,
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
      id: `e12`,
      title: `Standard values (E12)`,
      cardTitle: `5. Standard<br />values`,
      thumb: `e12`,
      heading: `Standard values`,
      lede: `Work out the resistor a circuit needs and you may get 5 kΩ — a value you won’t find in a resistor kit. Resistors are made in standard values: the E12 series has twelve in every power of ten, each about a fifth bigger than the last. Use the nearest one, or make the value you need from two: in series they add up, side by side they make less than either.`,
      features: [
        [`resistor`, `Twelve values in every power of ten`],
        [`series`, `Join two in series or side by side`],
        [`meter`, `The meter, set to Ω, reads the pair`],
      ],
      components: (e) => [
        [`resistor`, `Resistor R1`, formatResistance(e.r1)],
        [`resistor`, `Resistor R2`, formatResistance(e.r2)],
        [`meter`, `Multimeter`, `set to Ω`],
        [`probe`, `Test probes`, `across the pair`],
        ...(isBreadboardView(e) ? [] : [[`wire`, `Wires`, e.join === `parallel` ? `2` : `1`]]),
      ],
      params: [
        buildModeParameter,
        {
          key: `goal`,
          part: `circuit`,
          label: `Challenge`,
          type: `choice`,
          value: 5000,
          options: [
            {
              value: 0,
              label: `Free choice`,
              note: `Pick any two and see what they make.`,
            },
            {
              value: 5000,
              label: `Make 5 kΩ`,
              note: `5 kΩ isn’t one of the standard values. Two equal resistors side by side make half of one.`,
            },
            {
              value: 3000,
              label: `Make 3 kΩ`,
              note: `In series, two resistors add up.`,
            },
            {
              value: 9000,
              label: `Make 9 kΩ`,
              note: `Two different values in series.`,
            },
            {
              value: 600,
              label: `Make 600 Ω`,
              note: `Less than any resistor here: side by side.`,
            },
          ],
        },
        {
          key: `join`,
          part: `circuit`,
          label: `Joined`,
          type: `choice`,
          value: `parallel`,
          options: [
            {
              value: `series`,
              label: `In series`,
              note: `One after the other: R = R1 + R2.`,
            },
            {
              value: `parallel`,
              label: `Side by side`,
              note: `In parallel: R = R1 × R2 ÷ (R1 + R2).`,
            },
          ],
        },
        choiceParameter(`r1`, `r1`, `R1`, La, 4700),
        choiceParameter(`r2`, `r2`, `R2`, La, 4700),
      ],
      power: `meter`,
      chart: true,
      solve(e) {
        let t = Ra(e.join, e.r1, e.r2);
        let n = e.join !== `parallel`;
        return {
          total: t,
          chart: xyChart(
            `Total against R2`,
            {
              label: `R2`,
              unit: `kΩ`,
              max: 10,
              from: 1,
            },
            {
              label: `total`,
              unit: `kΩ`,
              max: n ? 20 : 6,
            },
            (t) => Ra(e.join, e.r1, t * 1000) / 1000,
            [e.r2 / 1000, t / 1000],
            {
              reading: `${formatResistance(e.r2)} → ${formatResistance(t)}`,
              ...(e.goal &&
                (n || e.goal < 6000) && {
                  marks: [
                    {
                      y: e.goal / 1000,
                      label: `the challenge: ${formatResistance(e.goal)}`,
                    },
                  ],
                }),
            },
          ),
          meter: {
            mode: `ohms`,
            value: t,
          },
          flows: {},
          label: null,
        };
      },
      maths: (e, t) => {
        let n = za(t.total);
        let r = Math.abs(t.total / n - 1);
        let i = e.goal ? Math.abs(t.total / e.goal - 1) : 1;
        let a = e.goal
          ? i < 0.000001
            ? `<b class="lit">✓ That’s ${formatResistance(e.goal)}</b>, from two standard resistors.`
            : i < 0.05
              ? `Close: ${formatResistance(t.total)} is within 5% of ${formatResistance(e.goal)} — near enough for most circuits, but you can make it exactly.`
              : `The challenge: make <b>${formatResistance(e.goal)}</b> from two of them.`
          : ``;
        let o = Ia.findIndex((e) => Math.abs(Math.log(e / (n / 10 ** Math.floor(Math.log10(n))))) < 0.000001);
        return `
          <p>${e.join === `parallel` ? `Side by side, the pair make less than either one:` : `In series, the two add up:`}</p>
          <div class="eq">${e.join === `parallel` ? `R = ${formatResistance(e.r1)} × ${formatResistance(e.r2)} ÷ (${formatResistance(e.r1)} + ${formatResistance(e.r2)})` : `R = ${formatResistance(e.r1)} + ${formatResistance(e.r2)}`} = <b>${formatResistance(t.total)}</b></div>
          ${a ? `<p>${a}</p>` : ``}
          <p>${r < 0.000001 ? `${formatResistance(t.total)} is itself a standard value.` : `The nearest single standard value is ${formatResistance(n)}, ${(r * 100).toFixed(+(r < 0.1))}% away.`} The E12 series, each value ten times bigger in the next power of ten, and the spread each one may have at ±10%:</p>
          ${hi(
            [`E12`, `At ±10%`],
            Ia.map((e) => [`${e.toFixed(1)}`, `${(e * 0.9).toFixed(2)} – ${(e * 1.1).toFixed(2)}`]),
            o,
          )}
          <p>Each step is about 1.21 times the last — the twelfth root of 10 — so twelve steps make exactly ten times as much. Each value’s ±10% spread roughly meets the next one’s, so between them they cover every value there is.</p>
          <p class="note">E12 dates from when resistors were made to ±10%. Today’s are usually ±5% or ±1%, and come in finer series too: E24 adds 1.1, 1.3, 1.6, 2.0, 2.4, 3.0, 3.6, 4.3, 5.1, 6.2, 7.5 and 9.1 — but even it has no 5 kΩ (it has 5.1 kΩ), and E96 has 96 values for ±1% parts. Capacitors and zener diodes come in the same series.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.pair({
          on: n,
          join: e.join,
          r1: `R1 ${formatResistance(e.r1)}`,
          r2: `R2 ${formatResistance(e.r2)}`,
          reading: n && formatResistance(t.total),
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `R1`,
          body: `Click it to pick<br />another value.`,
          x: -170,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 140,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r2`,
          icon: `resistor`,
          wide: true,
          title: `R2`,
          body: `Another standard<br />value.`,
          x: -505,
          y: 0,
          w: 230,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Multimeter`,
          body: `Set to Ω, it reads<br />the pair.`,
          x: 220,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `divider`,
      title: `Voltage divider`,
      cardTitle: `6. Voltage<br />divider`,
      thumb: `meter`,
      heading: `Voltage divider`,
      lede: `Two resistors in series share the supply’s voltage between them, in proportion to their resistance. A meter across each one shows its share — and the two shares always add up to the 3 V the supply gives. The point in the middle sits at a voltage set by the ratio: a trick used all over electronics.`,
      features: [
        [`meter`, `A meter across each resistor`],
        [`divider`, `V1 + V2 = the supply’s 3 V`],
        [`resistor`, `Change R1 or R2: the split follows the ratio`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`resistor`, `Resistor R1`, formatResistance(e.r1)],
        [`resistor`, `Resistor R2`, formatResistance(e.r2)],
        [`meter`, `Two multimeters`, `set to V, one across each resistor`],
        wireComponent(e, 2, 3),
      ],
      params: [
        buildModeParameter,
        choiceParameter(`r1`, `r1`, `R1 (top)`, [1000, 2200, 4700, 10000], 10000),
        choiceParameter(`r2`, `r2`, `R2 (bottom)`, [1000, 2200, 4700, 10000], 10000),
      ],
      chart: true,
      solve(e) {
        let t = 3 / (e.r1 + e.r2);
        let n = t * e.r1;
        let r = t * e.r2;
        return {
          amps: t,
          v1: n,
          vout: r,
          chart: xyChart(
            `Middle voltage against R2`,
            {
              label: `R2`,
              unit: `kΩ`,
              max: 10,
            },
            {
              label: `middle voltage`,
              unit: `V`,
              max: 3,
            },
            (t) => (t * 3 * 1000) / (e.r1 + t * 1000),
            [e.r2 / 1000, r],
            {
              reading: `${formatResistance(e.r2)} → ${formatVoltage(r)}`,
            },
          ),
          meter: {
            mode: `volts`,
            value: n,
          },
          meter2: {
            mode: `volts`,
            value: r,
          },
          flows: {
            main: t,
          },
          label: null,
        };
      },
      maths: (e, t) => `
          <p>The same current flows through both resistors:</p>
          <div class="eq">I = ${formatOneDecimal(3)} V ÷ (${formatResistance(e.r1)} + ${formatResistance(e.r2)}) = <b>${formatCurrent(t.amps)}</b></div>
          <p>Each one’s share of the voltage is that current times its resistance (Ohm’s law), so the bigger resistor takes the bigger share:</p>
          <div class="eq">V1 = ${formatCurrent(t.amps)} × ${formatResistance(e.r1)} = <b>${formatVoltage(t.v1)}</b></div>
          <div class="eq">V2 = ${formatCurrent(t.amps)} × ${formatResistance(e.r2)} = <b>${formatVoltage(t.vout)}</b></div>
          <p>Together they make the whole supply: ${formatVoltage(t.v1)} + ${formatVoltage(t.vout)} = ${formatOneDecimal(3)} V. The middle point sits at V2, which in one line is</p>
          <div class="eq big">V2 = V<sub>in</sub> × R2 ÷ (R1 + R2)</div>
          <p>Only the ratio matters: 1 kΩ and 1 kΩ split it the same way as 10 kΩ and 10 kΩ.</p>
          <p class="note">That is true as long as nothing else draws current from the middle. Connect something there (a meter on V barely counts: about 10 MΩ) and it sits in parallel with R2, pulling the middle down. Keep whatever you connect at least ten times bigger than the divider’s resistors, or use smaller ones.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.divider({
          on: n,
          r1: `R1 ${formatResistance(e.r1)}`,
          r2: `R2 ${formatResistance(e.r2)}`,
          readings: [n && formatVoltage(t.v1), n && formatVoltage(t.vout)],
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `R1 (top)`,
          body: `From + to the<br />middle point.`,
          x: -170,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 140,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r2`,
          icon: `resistor`,
          wide: true,
          title: `R2 (bottom)`,
          body: `From the middle<br />point to −.`,
          x: -505,
          y: 0,
          w: 230,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Meter · V1`,
          body: `Reads the voltage<br />across R1.`,
          x: 250,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 120,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:meter2`,
          icon: `meter`,
          title: `Meter · V2`,
          body: `Reads the voltage<br />across R2.`,
          x: 250,
          y: 0,
          w: 238,
          side: `left`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `pot`,
      title: `Variable resistor`,
      cardTitle: `7. Variable<br />resistor`,
      thumb: `pot`,
      heading: `Variable resistor`,
      lede: `A potentiometer is a resistor with a slider inside. Turn the knob and the resistance between its middle leg and an end changes smoothly — like turning a volume knob, or an old-fashioned dimmer.`,
      features: [
        [`knob`, `Drag around the knob to turn it`],
        [`resistor`, `0 to 10 kΩ, plus 220 Ω to be safe`],
        [`bulb`, `The LED follows the knob`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`knob`, `Potentiometer`, `10 kΩ · now ${formatResistance(potentiometerResistance(e))}`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        wireComponent(e, 2, 4),
      ],
      params: [
        buildModeParameter,
        {
          key: `pot`,
          part: `pot`,
          label: `Knob`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 50,
          unit: `%`,
        },
      ],
      chart: true,
      solve(e) {
        let t = potentiometerResistance(e);
        let n = 220 + t;
        let r = diodeBranchCurrent(3, n);
        return {
          rp: t,
          total: n,
          amps: r,
          chart: xyChart(
            `LED current against the knob`,
            {
              label: `knob`,
              unit: `%`,
              max: 100,
            },
            {
              label: `LED current`,
              unit: `mA`,
              max: 5,
            },
            (t) =>
              kr(
                diodeBranchCurrent(
                  3,
                  220 +
                    potentiometerResistance({
                      ...e,
                      pot: t,
                    }),
                ),
              ),
            [e.pot, kr(r)],
            {
              reading: `${Math.round(e.pot)}% → ${formatCurrent(r)}`,
            },
          ),
          leds: {
            "led-red": r,
          },
          flows: {
            main: r,
          },
          label: {
            part: `pot`,
            text: formatResistance(t),
          },
        };
      },
      maths: (e, t) => `
          <p>Between its middle leg (the wiper) and one end, the pot gives anything from 0 to 10 kΩ:</p>
          <div class="eq">R<sub>pot</sub> = ${formatResistance(t.rp)}</div>
          <p>The fixed 220 Ω is in series with it:</p>
          <div class="eq">R = 220 Ω + ${formatResistance(t.rp)} = <b>${formatResistance(t.total)}</b></div>
          <div class="eq">I = ${formatOneDecimal(RED_LED_HEADROOM)} V ÷ ${formatResistance(t.total)} = <b>${formatCurrent(t.amps)}</b></div>
          <p class="note">Why the 220 Ω? Turned all the way up, the pot is 0 Ω — without it nothing would hold the current back.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `pot`,
              label: `Pot ${formatResistance(t.rp)}`,
            },
            {
              kind: `resistor`,
              label: `220 Ω`,
            },
          ],
          led: {
            lit: n && t.amps > 0,
          },
          current: n && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `Potentiometer`,
          body: `Drag around the<br />knob to turn it.`,
          x: -170,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 170,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `220 Ω`,
          body: `Keeps the LED safe<br />at full turn.`,
          x: -505,
          y: 0,
          w: 230,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Dims and brightens<br />with the knob.`,
          x: 240,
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
      id: `pullup`,
      title: `Pull-up and pull-down`,
      cardTitle: `8. Pull-up &<br />pull-down`,
      thumb: `pullup`,
      heading: `Pull-up and pull-down resistors`,
      lede: `A button wired to an input only connects it while you press. Let go and the input is joined to nothing: it “floats”, and may read high, low or anything in between. A resistor from the input to − (a pull-down) or to + (a pull-up) holds it steady until the button overrides it. The input here is a MOSFET, a transistor worked by voltage alone, switching an LED.`,
      features: [
        [`button`, `Hold the button down, then let go`],
        [`resistor`, `The 10 kΩ holds the input when you let go`],
        [`flow`, `Without it, the input floats`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`button`, `Push button`, e.pull === `up` ? `joins the input to −` : `joins the input to +`],
        ...(e.pull === `none`
          ? []
          : [
              [
                `resistor`,
                e.pull === `up` ? `Pull-up resistor` : `Pull-down resistor`,
                `10 kΩ, to ${e.pull === `up` ? `+` : `−`}`,
              ],
            ]),
        [`npn`, `2N7000 MOSFET`, `the input: its gate`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        wireComponent(e, e.pull === `none` ? 3 : 4, e.pull === `none` ? 6 : 8),
      ],
      params: [
        buildModeParameter,
        {
          key: `pull`,
          part: `rp`,
          also: [`circuit`, `button`],
          label: `Input resistor`,
          type: `choice`,
          value: `down`,
          options: [
            {
              value: `down`,
              label: `Pull-down`,
              note: `10 kΩ to −: the input reads low until the button joins it to +.`,
            },
            {
              value: `up`,
              label: `Pull-up`,
              note: `10 kΩ to +: the input reads high until the button joins it to −.`,
            },
            {
              value: `none`,
              label: `None`,
              note: `Only the button, to +: let go and the input floats.`,
            },
          ],
        },
      ],
      live: true,
      chart: true,
      initial: () => ({
        vc: 1.3,
        t: 0,
        hist: [[0, 1.3]],
        on: false,
        pressed: false,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        e.on = r;
        e.pressed = i;
        let a = null;
        if (t.pull === `down`) {
          a = r && i ? 3 : 0;
        } else if (t.pull === `up`) {
          a = r && !i ? 3 : 0;
        } else if (i) {
          a = r ? 3 : 0;
        }
        if (a !== null) {
          e.vc = a + (e.vc - a) * Math.exp(-n / 0.02);
        } else {
          let t = Math.sqrt(Math.log(Math.random() || 1e-9) * -2) * Math.cos(Math.PI * 2 * Math.random());
          e.vc += (1.5 - e.vc) * 0.12 * n + Math.sqrt(n) * 0.35 * t;
          if (Math.random() < n * 0.35) {
            e.vc += (Math.random() - 0.5) * 1.6;
          }
          e.vc = Math.min(3, Math.max(0, e.vc));
        }
        appendVoltageHistory(e, n);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = !!n?.on;
        let a = !!n?.pressed;
        let o = e.pull === `none` && !a;
        let s = i ? Ua(r) : 0;
        let c = i && a && e.pull !== `none` ? 3 / Ba : 0;
        return {
          vg: r,
          iled: s,
          ipull: c,
          pressed: a,
          floating: o,
          leds: {
            "led-red": s,
          },
          flows: {
            main: s,
            pull: c,
          },
          label: {
            part: `t1`,
            text: o ? `floating · ${formatVoltage(r)}` : `${Wa(r)} · ${formatVoltage(r)}`,
          },
          chart: {
            points: n?.hist ?? [],
            now: n?.t ?? 0,
            seconds: Yn,
            max: 3,
            unit: `V`,
            label: `Input voltage`,
            marks: [
              {
                y: 2,
                label: `high above 2 V`,
              },
              {
                y: 0.8,
                label: `low below 0.8 V`,
              },
            ],
          },
        };
      },
      maths: (e, t) => {
        let n = t.pressed;
        return `
          ${
            {
              down: `<p><b>Pull-down.</b> Let go, and the 10 kΩ joins the input to −. The input takes no current, so none flows through the resistor and it drops nothing: the input sits at 0 V and reads low. Press, and the button joins the input straight to +. The resistor is now across the whole supply, but it lets only</p>
              <div class="eq">I = 3 V ÷ 10 kΩ = <b>0.3 mA</b></div>
              <p>through, while the input reads high. Pressed means high: the LED lights while you hold the button.</p>`,
              up: `<p><b>Pull-up.</b> Let go, and the 10 kΩ holds the input at + (no current, so no drop across it): it reads high. Press, and the button joins the input to −, overriding the resistor, which passes 0.3 mA meanwhile. Pressed means low here — “active low” — so the LED goes <i>out</i> while you hold the button.</p>`,
              none: `<p><b>No resistor.</b> Press, and the button joins the input to +: high. Let go, and the input is joined to nothing at all. It keeps whatever charge it had — so the LED may stay on — and stray charge from the wires, your hand or the air nudges it about. It is <i>floating</i>: neither high nor low, and it can change at any time.</p>`,
            }[e.pull]
          }
          <p>Now: the input is at <b>${formatVoltage(t.vg)}</b>, ${t.floating ? `floating` : `held by the ${n ? `button` : `resistor`}`}, so it reads <b>${Wa(t.vg)}</b>${t.iled > 0.00002 ? ` and the LED gets ${formatCurrent(t.iled)}` : ` and the LED is dark`}.</p>
          ${hi(
            [`Resistor`, `Released`, `Pressed`],
            [
              [`Pull-down`, `low`, `high`],
              [`Pull-up`, `high`, `low`],
              [`None`, `floating`, `high`],
            ],
            [`down`, `up`, `none`].indexOf(e.pull),
          )}
          <p>Why 10 kΩ? Small enough to beat the stray charge easily, big enough that holding the button wastes only a fraction of a milliamp. Anything from about 1 kΩ to 100 kΩ works.</p>
          <p class="note">The 2N7000 is a MOSFET: its gate is insulated from the rest, so it needs a voltage, not a current — about 2 V turns it on. Every logic chip and microcontroller input works the same way, which is why a button on one always needs a pull-up or pull-down. Most microcontrollers have pull-ups built in, of about 20–50 kΩ, that the program can switch on.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.pullup({
          on: n,
          pull: e.pull,
          pressed: t.pressed,
          vg: formatVoltage(t.vg),
          floating: t.floating,
          lit: n && t.iled > 0.0002,
          current: n && t.iled > 0.000001 && formatCurrent(t.iled),
        }),
      callouts: [
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down,<br />then let go.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:rp`,
          icon: `resistor`,
          wide: true,
          title: `10 kΩ`,
          body: `Holds the input<br />when you let go.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `MOSFET`,
          body: `Its gate is the input:<br />it takes no current.`,
          x: 210,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Lights while the<br />input reads high.`,
          x: 250,
          y: 0,
          w: 238,
          side: `left`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `power`,
      title: `Power and heat`,
      cardTitle: `9. Power<br />and heat`,
      thumb: `power`,
      heading: `Power and heat`,
      lede: `Every resistor turns the energy flowing through it into heat. How much each second is its power: the voltage across it times the current through it, P = V × I, in watts. A resistor is rated for how much it can take — a small one a quarter of a watt. Past its rating it overheats, and far past it, it burns out. Switch on and watch it warm up.`,
      features: [
        [`bolt`, `Power: P = V × I, in watts`],
        [`resistor`, `Less resistance: more current, more heat`],
        [`wave`, `The chart shows it warming up`],
      ],
      components: (e) => [
        [
          `battery`,
          isBreadboardView(e) ? `Power supply` : `Battery`,
          `${formatOneDecimal(e.cells * resistorToleranceStep)} V`,
        ],
        [`resistor`, `Resistor`, `${formatResistance(e.ohms)}, rated ${Ga[e.watts].label}`],
        wireComponent(e, 2, 2),
      ],
      params: [
        buildModeParameter,
        {
          key: `cells`,
          part: `battery`,
          label: `Supply`,
          type: `choice`,
          value: 2,
          options: [
            {
              value: 1,
              label: `1.5 V`,
              note: `A quarter of the power 3 V gives.`,
            },
            {
              value: 2,
              label: `3 V`,
              note: `The usual supply.`,
            },
            {
              value: 3,
              label: `4.5 V`,
              note: `Half as much voltage again: 2.25 times the power.`,
            },
          ],
        },
        choiceParameter(
          `ohms`,
          `r1`,
          `Resistance`,
          Ja,
          47,
          (e) => `At 3 V: ${formatCurrent(3 / e)}, ${Xa(9 / e)}.`,
        ),
        {
          key: `watts`,
          part: `r1`,
          label: `Rating`,
          type: `choice`,
          value: 0.25,
          options: [
            {
              value: 0.25,
              label: `¼ W`,
              note: `A small resistor, the usual kind: a quarter of a watt.`,
            },
            {
              value: 1,
              label: `1 W`,
              note: `A bigger body, so its heat gets away faster: it takes four times the power.`,
            },
          ],
        },
      ],
      live: true,
      chart: true,
      initial: () => ({
        temp: Nr,
        t: 0,
        hist: [[0, Nr]],
        on: false,
        key: null,
        dead: false,
        vc: 0,
      }),
      step(e, t, n, { on: r }) {
        e.on = r;
        if (e.key !== Ya(t)) {
          e.key = Ya(t);
          e.temp = Nr;
          e.dead = false;
        }
        let i = t.cells * resistorToleranceStep;
        let a = Ga[t.watts];
        let o = Nr + (r && !e.dead ? (i * i) / t.ohms : 0) * a.theta;
        e.temp = o + (e.temp - o) * Math.exp(-n / a.tau);
        e.vc = e.temp / 250;
        e.t += n;
        if (e.t - e.hist[e.hist.length - 1][0] >= 0.05) {
          e.hist.push([e.t, e.temp]);
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - qa - 1) {
          e.hist.shift();
        }
      },
      solve(e, t, n) {
        let r = e.cells * resistorToleranceStep;
        let i = Ga[e.watts];
        let a = !!t?.burnt?.has(`r1`);
        if (n) {
          n.dead = a;
        }
        let o = !!n?.on;
        let s = o && !a ? r / e.ohms : 0;
        let c = s * r;
        let l = (r * r) / e.ohms;
        let u = n?.temp ?? Nr;
        let [d, f] = Za(l, e.watts);
        let p = a ? `burnt out` : o ? `${Xa(c)} · ${Math.round(u)} °C` : `${Math.round(u)} °C`;
        return {
          volts: r,
          amps: s,
          p: c,
          pAt: l,
          temp: u,
          steady: f,
          verdict: d,
          dead: a,
          resHeat: Qa(u),
          burn: o && !a && u >= Ka ? [`r1`] : [],
          flows: {
            main: s,
          },
          label: {
            part: `r1`,
            text: p,
          },
          chart: {
            points: n?.hist ?? [],
            now: n?.t ?? 0,
            seconds: qa,
            min: 0,
            max: 350,
            unit: `°C`,
            label: `Resistor temperature`,
            marks: [
              {
                y: Nr + e.watts * i.theta,
                label: `at its rating`,
              },
              {
                y: Ka,
                label: `it burns`,
              },
            ],
          },
        };
      },
      maths: (e, t) => {
        let n = Ga[e.watts];
        let r = t.volts / e.ohms;
        return `
          <p>All the energy the supply gives the resistor becomes heat. How much each second is its power, in watts:</p>
          <div class="eq big">P = V × I</div>
          <p>Ohm’s law gives the current, I = ${formatOneDecimal(t.volts)} V ÷ ${formatResistance(e.ohms)} = <b>${formatCurrent(r)}</b>, so</p>
          <div class="eq">P = ${formatOneDecimal(t.volts)} V × ${formatCurrent(r)} = <b>${Xa(t.pAt)}</b></div>
          <p>The two together make P = V² ÷ R: half the resistance gives twice the power, and twice the voltage four times as much.</p>
          ${hi(
            [`Resistor`, `Current`, `Power`, `A ${n.label} one`],
            Ja.map((n) => [
              formatResistance(n),
              formatCurrent(t.volts / n),
              Xa((t.volts * t.volts) / n),
              Za((t.volts * t.volts) / n, e.watts)[0],
            ]),
            Ja.indexOf(e.ohms),
          )}
          <p>The heat has to get out into the air. A ${n.label} resistor warms about ${n.theta} °C for every watt, so this one settles near <b>${Math.round(t.steady)} °C</b>: ${t.verdict}.${t.dead ? ` It has burnt out: open inside, it lets no current through at all. Choose another resistor for a new one.` : ``}</p>
          <p class="note">At its rating a resistor runs hot enough to burn a finger, so designers keep it at half its rating or less. Big resistors are rated for more because their bigger body loses heat faster. Heat is also why a phone charger, or a light bulb, warms up: some of the power they use always ends up as heat.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          volts: `${formatOneDecimal(t.volts)} V`,
          leds: 0,
          parts: [
            {
              kind: `resistor`,
              label: `${formatResistance(e.ohms)} · ${Ga[e.watts].label}`,
            },
          ],
          current: n && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `Click it to switch<br />on or off.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `Resistor`,
          body: `Warms as the power<br />flows through it.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `bridge`,
      title: `Wheatstone bridge`,
      cardTitle: `10. Wheatstone<br />bridge`,
      thumb: `bridge`,
      heading: `Measure a resistor: the Wheatstone bridge`,
      lede: `Two voltage dividers side by side, and a meter between their middles. On the left, two equal resistors hold their middle at exactly half the supply. On the right, a pot sits over a mystery resistor. Turn the knob until the meter reads zero: then the pot’s resistance equals the mystery one’s, whatever the battery gives.`,
      features: [
        [`divider`, `Two dividers, a meter between their middles`],
        [`knob`, `Turn the knob until the meter reads 0`],
        [`resistor`, `Then the pot equals the mystery resistor`],
      ],
      components: (e) => [
        powerSupplyComponent(e),
        [`resistor`, `Resistors R1 and R2`, `1 kΩ each`],
        [`knob`, `Potentiometer R3`, `10 kΩ · now ${formatResistance(no(e))}`],
        [`resistor`, `Mystery resistor ${to[e.rx]}`, `to be measured`],
        [`meter`, `Multimeter`, `set to V, between the two middles`],
        wireComponent(e, 5, 7),
      ],
      params: [
        buildModeParameter,
        {
          key: `pot`,
          part: `pot`,
          label: `Knob (R3)`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 50,
          unit: `%`,
        },
        {
          key: `rx`,
          part: `rx`,
          label: `Mystery resistor`,
          type: `choice`,
          value: 3300,
          options: Object.entries(to).map(([e, t]) => ({
            value: Number(e),
            label: `Mystery ${t}`,
            note: `Find its value: turn the knob until the meter reads 0.`,
          })),
        },
      ],
      chart: true,
      solve(e, t) {
        let n = !!t?.on;
        let r = no(e);
        let i = 3 / 2;
        let a = (e.rx * 3) / (r + e.rx);
        let o = a - i;
        let s = Math.abs(o) < 0.005;
        let c = 3 / ($a * 2);
        let l = 3 / (r + e.rx);
        return {
          r3: r,
          va: i,
          vb: a,
          reading: o,
          balanced: s,
          left: c,
          right: l,
          chart: xyChart(
            `Meter against the knob`,
            {
              label: `knob`,
              unit: `%`,
              max: 100,
            },
            {
              label: `meter`,
              unit: `V`,
              min: -1.5,
              max: 1.5,
            },
            (t) => ro(t, e.rx),
            [e.pot, o],
            {
              marks: [
                {
                  y: 0,
                  label: `balanced`,
                },
              ],
              reading: `${Math.round(e.pot)}% → ${formatSignedVoltage(o)}`,
            },
          ),
          meter: {
            mode: `volts`,
            value: o,
          },
          flows: {
            left: c,
            right: l,
          },
          label: n
            ? {
                part: `pot`,
                text: s ? `balanced · ${formatResistance(r)}` : formatResistance(r),
              }
            : null,
        };
      },
      maths: (e, t) => `
          <p>Each side is a voltage divider. On the left, two equal resistors put their middle, A, at half the supply:</p>
          <div class="eq">V<sub>A</sub> = 3 V × R2 ÷ (R1 + R2) = <b>${formatVoltage(t.va)}</b></div>
          <p>On the right, the pot (R3, now ${formatResistance(t.r3)}) sits over the mystery resistor Rx, so B is at</p>
          <div class="eq">V<sub>B</sub> = 3 V × Rx ÷ (R3 + Rx) = <b>${formatVoltage(t.vb)}</b></div>
          <p>The meter, black probe on A and red on B, reads the difference, V<sub>B</sub> − V<sub>A</sub> = <b>${formatSignedVoltage(t.reading)}</b>. It is zero — the bridge is <i>balanced</i> — when both sides divide the same way:</p>
          <div class="eq big">R3 ÷ Rx = R1 ÷ R2</div>
          <p>With R1 = R2 that means R3 = Rx. ${t.balanced ? `<b class="lit">Balanced: the mystery resistor is ${formatResistance(t.r3)}.</b>` : `Not yet: turn the knob ${t.reading > 0 ? `up` : `down`} — ${t.reading > 0 ? `B is above A, so R3 needs to be bigger` : `B is below A, so R3 needs to be smaller`}.`}</p>
          <p class="note">The trick is that the zero doesn’t depend on the battery’s voltage, or on how accurate the meter is: it only has to show when nothing is there. That makes bridges very precise, and they still measure tiny changes in resistance: strain gauges in scales, and sensors for temperature and pressure.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.bridge({
          on: n,
          r3: `R3 ${formatResistance(t.r3)}`,
          rx: `Rx ${to[e.rx]}`,
          reading: n && formatSignedVoltage(t.reading),
          balanced: n && t.balanced,
        }),
      callouts: [
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `R3 · Pot`,
          body: `Turn it until the<br />meter reads 0.`,
          x: -170,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 170,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:rx`,
          icon: `resistor`,
          wide: true,
          title: `Mystery`,
          body: `The resistor to<br />be measured.`,
          x: 240,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
          tagAt: 3,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `R1`,
          body: `Half of the left<br />divider.`,
          x: -505,
          y: 0,
          w: 230,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
          tagAt: 4,
        },
        {
          anchor: `part:r2`,
          icon: `resistor`,
          wide: true,
          title: `R2`,
          body: `The other half:<br />equal to R1.`,
          x: -505,
          y: 100,
          w: 230,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
          tagAt: 5,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Meter`,
          body: `Between the two<br />middles.`,
          x: 250,
          y: 0,
          w: 238,
          side: `left`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:node-a`,
          icon: `wire`,
          title: `A`,
          body: `Where R1 meets R2.`,
          x: -505,
          y: 200,
          w: 200,
          side: `right`,
          at: 50,
          leg: 30,
          tagAt: 1,
        },
        {
          anchor: `part:node-b`,
          icon: `wire`,
          title: `B`,
          body: `Where R3 meets Rx.`,
          x: 250,
          y: 200,
          w: 200,
          side: `left`,
          at: 50,
          leg: 30,
        },
      ],
    },
  ],
};
