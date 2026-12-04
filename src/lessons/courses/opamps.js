import { schematicRenderers } from "../../circuits/schematics/index.js";
import { diodeCurrent, formatCurrent, formatResistance, formatVoltage } from "../../electronics.js";
import {
  Aa,
  Ca,
  Da,
  Ea,
  Fa,
  Ma,
  Oa,
  Pa,
  RED_LED_FORWARD_VOLTAGE,
  Sa,
  Ta,
  Yn,
  ba,
  choiceParameter,
  hi,
  isBreadboardView,
  ka,
  kr,
  ldrResistance,
  oa,
  ri,
  sampleCurve,
  xa,
  xyChart,
} from "../models.js";

export const opampsCourse = {
  id: `opamps`,
  title: `Op-amps & comparators`,
  icon: `opamp`,
  blurb: `A chip that compares two voltages — and what that makes: which input is higher, a follower that holds a voltage steady, an amplifier that multiplies one, a night light that switches cleanly, and how to stop it flickering at dusk.`,
  experiments: [
    {
      id: `opamp-compare`,
      title: `An op-amp compares`,
      cardTitle: `1. An op-amp<br />compares`,
      thumb: `opamp`,
      heading: `The op-amp: which voltage is higher?`,
      lede: `An op-amp is a chip with two inputs, marked + and −, and one output. It compares the voltages on its two inputs. When the + input is higher, its output goes high — all the way up to 3 V. When the − input is higher, its output goes low, to 0 V. Two knobs set the two inputs, and the LED shows the output. Turn either knob and watch the LED switch the moment one voltage passes the other.`,
      features: [
        [`knob`, `Two knobs: the + and − inputs`],
        [`opamp`, `+ higher: the output goes high`],
        [`led`, `The LED shows the output`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `MCP6002 chip`, `two op-amps (one used)`],
        [`knob`, `Potentiometers`, `2 × 10 kΩ`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `on the output`],
        [`wire`, `Jumper wires`, `10`],
      ],
      params: [
        {
          key: `va`,
          part: `pot-a`,
          label: `+ input knob`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 60,
          unit: `%`,
        },
        {
          key: `vb`,
          part: `pot-b`,
          label: `− input knob`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 40,
          unit: `%`,
        },
      ],
      chart: true,
      solve(e, t) {
        let n = !!t?.on;
        let r = (e.va * 3) / 100;
        let i = (e.vb * 3) / 100;
        let a = r > i;
        let o = a ? 3 : 0;
        let s = a ? oa : 0;
        return {
          vp: r,
          vm: i,
          high: a,
          vout: o,
          iled: s,
          chart: xyChart(
            `Output against the + input`,
            {
              label: `+ input`,
              unit: `V`,
              max: 3,
            },
            {
              label: `output`,
              unit: `V`,
              max: 3,
            },
            (e) => (e > i ? 3 : 0),
            [r, o],
            {
              ghost: [
                [i, 0],
                [i, 3],
              ],
              notes: [
                {
                  x: Math.min(2.2, i + 0.08),
                  y: 1.5,
                  text: `− input: ${formatVoltage(i)}`,
                  anchor: `start`,
                },
              ],
              reading: `+ ${formatVoltage(r)}, − ${formatVoltage(i)} → output ${a ? `high` : `low`}`,
            },
          ),
          leds: {
            "led-red": s,
          },
          plates: {
            u1: a,
          },
          flows: {
            main: s,
            pa: n ? 3 / 10000 : 0,
            pb: n ? 3 / 10000 : 0,
          },
          labels: [
            {
              part: `pot-a`,
              text: `+ ${formatVoltage(r)}`,
            },
            {
              part: `pot-b`,
              text: `− ${formatVoltage(i)}`,
            },
            {
              part: `u1`,
              text: a ? `output high` : `output low`,
            },
          ],
        };
      },
      maths: (e, t) => `
          <p>Each knob is a pot across the 3 V supply, so its middle leg gives anything from 0 V to 3 V:</p>
          <div class="eq">+ input: ${Math.round(e.va)}% × 3 V = <b>${formatVoltage(t.vp)}</b></div>
          <div class="eq">− input: ${Math.round(e.vb)}% × 3 V = <b>${formatVoltage(t.vm)}</b></div>
          ${hi(
            [`Inputs`, `Output`, `LED`],
            [
              [`+ higher than −`, `high, 3 V`, `lit`],
              [`− higher than +`, `low, 0 V`, `dark`],
            ],
            +!t.high,
          )}
          <p>Inside, the op-amp multiplies the difference between its inputs by about 100 000 (its gain). So a difference of just a thousandth of a volt already asks for 100 V — far more than its 3 V supply can give. The output simply goes as far as it can, to the top or the bottom.</p>
          <div class="eq">out = 100 000 × (${formatVoltage(t.vp)} − ${formatVoltage(t.vm)}) → <b>${t.high ? `as high as it can: 3 V` : `as low as it can: 0 V`}</b></div>
          <p class="note">Used like this — open loop, nothing fed back — an op-amp is a comparator. The next lessons feed some of the output back to the − input, and it starts to behave very differently.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.opampCompare({
          on: n,
          vp: n && formatVoltage(t.vp),
          vm: n && formatVoltage(t.vm),
          high: t.high,
        }),
      callouts: [
        {
          anchor: `part:pot-a`,
          icon: `knob`,
          title: `+ Input Knob`,
          body: `Sets the<br />+ input.`,
          x: -505,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:u1`,
          icon: `opamp`,
          title: `Op-amp`,
          body: `Compares<br />+ and −.`,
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
          title: `Output`,
          body: `Lit while + is<br />the higher.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:pot-b`,
          icon: `knob`,
          title: `− Input Knob`,
          body: `Sets the<br />− input.`,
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
      id: `follower`,
      title: `Voltage follower`,
      cardTitle: `2. Voltage<br />follower`,
      thumb: `follower`,
      heading: `The voltage follower`,
      lede: `Wire an op-amp’s output straight back to its own − input and it pushes its output until its two inputs match, so its output simply copies, or follows, its + input.

Why bother? Two 10 kΩ resistors make a neat 1.5 V, but connect a load to them and it sags. Put the follower in between and the load gets the full 1.5 V, because the op-amp supplies the load’s current, not the resistors.

There are two ways to build it, listed below: switch between them under Build it in the Circuit tab, and click the load to try a heavier or lighter one.`,
      features: [
        [`chip`, `Through the op-amp: the load gets 1.5 V`],
        [`resistor`, `Straight from the divider: the load drags it down`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Divider`, `2 × 10 kΩ`],
        [`resistor`, `Load`, formatResistance(e.rl)],
        ...(e.buffer === `without` ? [] : [[`chip`, `MCP6002 op-amp`, `as a voltage follower`]]),
        [`meter`, `Multimeter`, `set to V, across the load`],
        [`wire`, `Jumper wires`, e.buffer === `without` ? `4` : `6`],
      ],
      params: [
        {
          key: `buffer`,
          part: `circuit`,
          label: `The load is fed`,
          type: `choice`,
          value: `with`,
          options: [
            {
              value: `with`,
              label: `Through the op-amp`,
              note: `The op-amp between the divider and the load: the load gets 1.5 V.`,
            },
            {
              value: `without`,
              label: `Straight from the divider`,
              note: `No op-amp: the load on the divider’s middle drags it down.`,
            },
          ],
        },
        choiceParameter(
          `rl`,
          `rl`,
          `Load`,
          Aa,
          1000,
          (e) => `Straight on the divider: ${formatVoltage(ka(e))}. Through the op-amp: 1.50 V.`,
        ),
      ],
      chart: true,
      solve(e) {
        let t = e.buffer !== `without`;
        let n = ka(e.rl);
        let r = t ? 3 / 2 : n;
        let i = r / e.rl;
        let a = t ? 3 / (xa * 2) : (3 - r) / xa;
        return {
          buffered: t,
          vl: r,
          il: i,
          top: a,
          bare: n,
          chart: xyChart(
            `Voltage on the load`,
            {
              label: `load`,
              unit: `kΩ`,
              max: 10,
              from: 0.5,
            },
            {
              label: `load voltage`,
              unit: `V`,
              max: 2,
            },
            (e) => (t ? 3 / 2 : ka(e * 1000)),
            [e.rl / 1000, r],
            {
              ghost: sampleCurve((e) => (t ? ka(e * 1000) : 3 / 2), 0.5, 10),
              notes: [
                {
                  x: 9.8,
                  y: t ? 0.75 : 1.32,
                  text: t ? `faint: straight on the divider` : `faint: through the op-amp`,
                  anchor: `end`,
                },
              ],
              reading: `${formatResistance(e.rl)} → ${formatVoltage(r)}`,
            },
          ),
          meter: {
            mode: `volts`,
            value: r,
          },
          flows: {
            top: a,
            bottom: r / xa,
            load: i,
          },
          label: {
            part: `rl`,
            text: isBreadboardView(e) ? formatCurrent(i) : `${formatVoltage(r)} · ${formatCurrent(i)}`,
          },
        };
      },
      maths: (e, t) => {
        let n = (xa * e.rl) / (xa + e.rl);
        return `
          ${
            t.buffered
              ? `<p>The op-amp’s output is wired to its − input, so it drives its output until the − input matches the + input — that is, until the output equals the divider’s middle:</p>
          <div class="eq big">V<sub>out</sub> = V<sub>in</sub></div>
          <p>Its inputs take no current, so the divider is left as it was, at 1.5 V. The load’s current comes from the op-amp’s own supply:</p>
          <div class="eq">I = 1.5 V ÷ ${formatResistance(e.rl)} = <b>${formatCurrent(t.il)}</b></div>`
              : `<p>Straight on the divider’s middle, the load sits side by side with the bottom 10 kΩ, and together they make less than 10 kΩ:</p>
          <div class="eq">${formatResistance(e.rl)} side by side with 10 kΩ = ${formatResistance(n)}</div>
          <div class="eq">V = 3 V × ${formatResistance(n)} ÷ (10 kΩ + ${formatResistance(n)}) = <b>${formatVoltage(t.vl)}</b></div>
          <p>Not 1.5 V any more: the load’s current has to come through the top 10 kΩ, which then takes a bigger share of the voltage. Put the op-amp back in and it gets 1.5 V again.</p>`
          }
          ${hi(
            [`Load`, `On the divider`, `Through the op-amp`],
            Aa.map((e) => [formatResistance(e), formatVoltage(ka(e)), formatVoltage(3 / 2)]),
            Aa.indexOf(e.rl),
          )}
          <p class="note">A follower’s gain is 1: it doesn’t make a voltage bigger, it makes it stronger, so a weak source (a sensor, a divider of big resistors) can drive a heavy load. Its other name, a buffer, says what it does: it keeps the load from disturbing whatever feeds it. The other op-amp in the chip isn’t used; in a real build, its inputs should be tied to something, not left to float.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.follower({
          on: n,
          buffered: t.buffered,
          rl: formatResistance(e.rl),
          reading: n && formatVoltage(t.vl),
        }),
      callouts: [
        {
          anchor: `part:r1`,
          icon: `divider`,
          title: `Divider`,
          body: `Two 10 kΩ make<br />1.5 V from 3 V.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:rl`,
          icon: `resistor`,
          wide: true,
          title: `Load`,
          body: `Click it to try a<br />heavier or lighter one.`,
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
          body: `Reads the voltage<br />the load gets.`,
          x: 230,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:u1`,
          icon: `opamp`,
          title: `Op-amp`,
          body: `Output wired back<br />to its − input.`,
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
      id: `amplifier`,
      title: `Amplifier with gain`,
      cardTitle: `3. Amplifier<br />with gain`,
      thumb: `amplifier`,
      heading: `An amplifier`,
      lede: `Feed back only part of the output, through two resistors, and the op-amp has to push its output higher to make its inputs match: it amplifies. The output is the input times 1 + Rf ÷ Rg — here from 2 to 11 times. Turn the input knob and watch the output climb, until it reaches the top of the supply, 3 V, and can go no higher.`,
      features: [
        [`knob`, `The knob sets the input: 0 to 0.94 V`],
        [`resistor`, `Rf and Rg set the gain`],
        [`opamp`, `Watch the output climb, then stop at 3 V`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `MCP6002 op-amp`, `as an amplifier`],
        [`knob`, `Potentiometer`, `10 kΩ, with 22 kΩ above it`],
        [`resistor`, `Rf and Rg`, `${formatResistance(e.rf)} and 10 kΩ: gain ${(1 + e.rf / Ma).toFixed(1)}`],
        [`meter`, `Multimeter`, `set to V, on the output`],
        [`wire`, `Jumper wires`, `6`],
      ],
      params: [
        {
          key: `vin`,
          part: `pot`,
          label: `Input knob`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 30,
          unit: `%`,
        },
        choiceParameter(
          `rf`,
          `rf`,
          `Rf (feedback)`,
          Fa,
          22000,
          (e) => `Gain 1 + ${formatResistance(e)} ÷ 10 kΩ = ${(1 + e / Ma).toFixed(1)}.`,
        ),
      ],
      chart: true,
      solve(e) {
        let t = Pa(e.vin);
        let n = 1 + e.rf / Ma;
        let r = Math.min(3, n * t);
        let i = xyChart(
          `Output against input`,
          {
            label: `input`,
            unit: `V`,
            max: 1,
          },
          {
            label: `output`,
            unit: `V`,
            max: 3.5,
          },
          (e) => Math.min(3, n * e),
          [t, r],
          {
            marks: [
              {
                y: 3,
                label: `the top of the supply`,
              },
            ],
            reading: `${formatVoltage(t)} → ${formatVoltage(r)}`,
          },
        );
        return {
          vin: t,
          gain: n,
          vout: r,
          clipped: n * t > 3,
          chart: i,
          meter: {
            mode: `volts`,
            value: r,
          },
          flows: {
            pot: 3 / 32000,
            fb: r / (e.rf + Ma),
          },
          ...(isBreadboardView(e)
            ? {
                label: {
                  part: `pot`,
                  text: `in ${formatVoltage(t)}`,
                },
              }
            : {
                labels: [
                  {
                    part: `pot`,
                    text: `in ${formatVoltage(t)}`,
                  },
                  {
                    part: `u1`,
                    text: `out ${formatVoltage(r)}`,
                  },
                ],
              }),
        };
      },
      maths: (e, t) => `
          <p>The pot hands the + input <b>${formatVoltage(t.vin)}</b>. The output comes back to the − input through Rf, with Rg (10 kΩ) down to 0 V: a divider that gives the − input a fraction of the output. The op-amp drives its output until its − input matches its + input:</p>
          <div class="eq">V<sub>out</sub> × Rg ÷ (Rf + Rg) = V<sub>in</sub></div>
          <div class="eq big">V<sub>out</sub> = V<sub>in</sub> × (1 + Rf ÷ Rg)</div>
          <div class="eq">gain = 1 + ${formatResistance(e.rf)} ÷ 10 kΩ = <b>${t.gain.toFixed(1)}</b></div>
          ${
            t.clipped
              ? `<div class="eq">${formatVoltage(t.vin)} × ${t.gain.toFixed(1)} = ${formatVoltage(t.vin * t.gain)}?</div>
          <p>More than the 3 V the op-amp has to give: its output stops at the top, <b>${formatVoltage(t.vout)}</b>. That is clipping — turn the input down, or choose a smaller gain.</p>`
              : `<div class="eq">V<sub>out</sub> = ${formatVoltage(t.vin)} × ${t.gain.toFixed(1)} = <b>${formatVoltage(t.vout)}</b></div>`
          }
          ${hi(
            [`Rf`, `Gain`, `Output now`],
            Fa.map((e) => [
              formatResistance(e),
              (1 + e / Ma).toFixed(1),
              formatVoltage(Math.min(3, (1 + e / Ma) * t.vin)),
            ]),
            Fa.indexOf(e.rf),
          )}
          <p class="note">This is the non-inverting amplifier: the output rises with the input. Microphones, sensors and guitar pickups give voltages far too small to use, and circuits like this make them bigger. Make Rf a plain wire and take Rg away, and the gain is 1: the voltage follower again.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.amplifier({
          on: n,
          vin: formatVoltage(t.vin),
          rf: formatResistance(e.rf),
          reading: n && formatVoltage(t.vout),
          gain: t.gain.toFixed(1),
        }),
      callouts: [
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `Input Knob`,
          body: `Drag round it to set<br />the input voltage.`,
          x: 210,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:rf`,
          icon: `resistor`,
          wide: true,
          title: `Rf`,
          body: `Click it for more or<br />less gain.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:u1`,
          icon: `opamp`,
          title: `Op-amp`,
          body: `Balances its inputs<br />with its output.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Multimeter`,
          body: `Reads the output.`,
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
      id: `comparator`,
      title: `Comparator night light`,
      cardTitle: `4. Comparator<br />night light`,
      thumb: `opamp`,
      heading: `A comparator night light`,
      lede: `Back to comparing, now with a light sensor. Two equal resistors give the + input a steady 1.5 V. The − input gets its voltage from the light sensor’s divider, which falls as it gets darker. Dim the lamp: the moment the sensor’s voltage drops below 1.5 V, the + input is the higher, and the output — and the night light — switches fully on. No slow fade, unlike the transistor night light.`,
      features: [
        [`chip`, `The op-amp compares its two inputs`],
        [`sun`, `The light sensor’s divider falls in the dark`],
        [`lamp`, `Click the lamp to dim it`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `MCP6002 op-amp`, `two in one chip; one is used`],
        [`sun`, `Light sensor (LDR)`, `top of a divider`],
        [`resistor`, `Resistors`, `100 kΩ, 2 × 10 kΩ, 220 Ω`],
        [`led`, `Red LED`, `on the output`],
        [`lamp`, `Desk lamp`, `the daylight`],
        [`wire`, `Jumper wires`, `7`],
      ],
      params: [
        {
          key: `light`,
          part: `lamp`,
          label: `Lamp brightness`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 60,
          unit: `%`,
        },
      ],
      chart: true,
      solve(e) {
        let t = Ta(e.light);
        let n = xyChart(
          `LED current against lamp brightness`,
          {
            label: `lamp brightness`,
            unit: `%`,
            max: 100,
          },
          {
            label: `LED current`,
            unit: `mA`,
            max: 6,
          },
          (e) => kr(Ta(e).iled),
          [e.light, kr(t.iled)],
          {
            ghost: sampleCurve((e) => kr(ri(e).ic), 0, 100),
            notes: [
              {
                x: 98,
                y: 5.4,
                text: `faint: the transistor night light`,
                anchor: `end`,
              },
            ],
            reading: `${Math.round(e.light)}% → ${formatCurrent(t.iled)}`,
          },
        );
        return {
          ...t,
          chart: n,
          leds: {
            "led-red": t.iled,
          },
          plates: {
            u1: t.vout > 3 / 2,
          },
          flows: {
            main: t.iled,
            ldr: 3 / (t.rl + ba),
            ref: 3 / (xa * 2),
          },
          label: {
            part: `u1`,
            text: t.vout > 3 / 2 ? `output high` : `output low`,
          },
        };
      },
      maths: (e, t) => `
          <p>The − input gets the light sensor’s divider. At ${e.light}% the LDR is ${formatResistance(t.rl)}, so</p>
          <div class="eq">V<sub>−</sub> = 3 V × 100 kΩ ÷ (${formatResistance(t.rl)} + 100 kΩ) = <b>${formatVoltage(t.vm)}</b></div>
          <p>The + input sits at 1.5 V, between two equal resistors. The op-amp multiplies the difference between its inputs about 100 000 times — even 1 mV of difference would ask for 100 V, far more than it has — so its output is always as high or as low as it can go:</p>
          <div class="eq">V<sub>+</sub> ${t.vp > t.vm ? `>` : `<`} V<sub>−</sub> → output <b>${t.vout > 3 / 2 ? `3 V: the LED lights` : `0 V: the LED is off`}</b></div>
          <p>It switches when the LDR reaches 100 kΩ, at about ${Math.round(Oa(3 / 2))}% lamp brightness, and it is either fully on or fully off. The faint curve on the chart is the transistor night light from the Sensors lessons, which fades in over a wide range of brightness instead.</p>
          <p class="note">An op-amp used like this is a comparator. Chips made just for comparing (an LM393, say) switch faster, but most op-amps can do it. The MCP6002 has two op-amps inside; this circuit uses one. Its output swings from rail to rail, all the way to 0 V and to 3 V — not every op-amp can: the classic LM358’s output stops about 1.5 V short of the top, too little on 3 V to light an LED.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.comparator({
          on: n,
          rl: `LDR`,
          vm: formatVoltage(t.vm),
          vp: formatVoltage(t.vp),
          high: n && t.vout > 3 / 2,
          current: n && t.iled > 0.00001 && formatCurrent(t.iled),
        }),
      callouts: [
        {
          anchor: `part:lamp`,
          icon: `lamp`,
          title: `Desk Lamp`,
          body: `The daylight. Click<br />it to dim it.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:ldr`,
          icon: `sun`,
          title: `Light Sensor`,
          body: `Top of a divider<br />into the − input.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:u1`,
          icon: `opamp`,
          title: `Op-amp`,
          body: `Compares its inputs:<br />output high or low.`,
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
          title: `Night Light`,
          body: `Fully on or<br />fully off.`,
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
      id: `schmitt`,
      title: `Hysteresis (Schmitt trigger)`,
      cardTitle: `5. Schmitt<br />trigger`,
      thumb: `schmitt`,
      heading: `Hysteresis: no flicker at dusk`,
      lede: `At dusk the light changes slowly, and it never holds quite still: a cloud, a moving leaf. A comparator set right at its switching point flickers on and off with every wobble. A resistor from the output back to the + input stops it: once the light comes on, the switching point moves out of the way, so it takes clearly more light to switch it off again. That gap is hysteresis, and a comparator with it is a Schmitt trigger.`,
      features: [
        [`lamp`, `The lamp is set at dusk, and wobbles`],
        [`resistor`, `Add the feedback resistor`],
        [`flow`, `Two switching points, not one`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `MCP6002 op-amp`, `two in one chip; one is used`],
        [`sun`, `Light sensor (LDR)`, `top of a divider`],
        [
          `resistor`,
          `Resistors`,
          `100 kΩ, 2 × 10 kΩ, 220 Ω${e.rf ? `, ${formatResistance(e.rf)} feedback` : ``}`,
        ],
        [`led`, `Red LED`, `on the output`],
        [`lamp`, `Desk lamp`, `dusk, flickering a little`],
        [`wire`, `Jumper wires`, `7`],
      ],
      params: [
        {
          key: `light`,
          part: `lamp`,
          label: `Lamp brightness`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 33,
          unit: `%`,
          hint: `It wobbles a little either side of this, as daylight does.`,
        },
        {
          key: `rf`,
          part: `rf`,
          also: [`circuit`, `u1`],
          label: `Feedback resistor`,
          type: `choice`,
          value: 0,
          options: Ea.map((e) => {
            let t = Oa(Ca(0, e));
            let n = Oa(Ca(3, e));
            if (e) {
              return {
                value: e,
                label: formatResistance(e),
                note: `On below ${Math.round(t)}%, off again above ${Math.round(n)}%: a gap of ${(n - t).toFixed(1)}%.`,
              };
            } else {
              return {
                value: e,
                label: `None`,
                note: `One switching point, at ${Math.round(t)}%: no gap at all.`,
              };
            }
          }),
        },
      ],
      live: true,
      chart: true,
      initial: (e) => ({
        t: 0,
        vc: Sa(e?.light ?? 33),
        vp: 3 / 2,
        hist: [],
        ghost: [],
        high: false,
        noise: 0,
        flips: [],
        on: false,
      }),
      step(e, t, n, { on: r }) {
        e.on = r;
        let i = Math.sqrt(Math.log(Math.random() || 1e-9) * -2) * Math.cos(Math.PI * 2 * Math.random());
        let a = Math.exp(-n / 0.4);
        e.noise = e.noise * a + Da * Math.sqrt(1 - a * a) * i;
        e.light = Math.min(100, Math.max(0, t.light + e.noise));
        let o = Sa(e.light);
        let s = e.high;
        e.high = r && Ca(s ? 3 : 0, t.rf) > o;
        if (r && e.high !== s) {
          e.flips.push(e.t);
        }
        e.vp = Ca(e.high ? 3 : 0, t.rf);
        e.vc = o;
        e.t += n;
        if (e.t - (e.hist[e.hist.length - 1]?.[0] ?? -1) >= 0.04) {
          e.hist.push([e.t, o]);
          e.ghost.push([e.t, e.vp]);
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - Yn - 1) {
          e.hist.shift();
          e.ghost.shift();
        }
        while (e.flips.length && e.flips[0] < e.t - 10) {
          e.flips.shift();
        }
      },
      solve(e, t, n) {
        let r = !!n?.high;
        let i = r ? 3 : 0;
        let a = diodeCurrent(i, 220, RED_LED_FORWARD_VOLTAGE);
        let o = n?.vc ?? Sa(e.light);
        let s = n?.vp ?? Ca(0, e.rf);
        let c = n?.flips.length ?? 0;
        return {
          high: r,
          vout: i,
          iled: a,
          vm: o,
          vp: s,
          flips: c,
          light: n?.light ?? e.light,
          rl: ldrResistance(n?.light ?? e.light),
          leds: {
            "led-red": a,
          },
          plates: {
            u1: r,
          },
          flows: {
            main: a,
            ldr: 3 / (ldrResistance(n?.light ?? e.light) + ba),
            ref: 3 / (xa * 2),
            fb: e.rf ? Math.abs(i - s) / e.rf : 0,
          },
          label: {
            part: `u1`,
            text: `${c} switch${c === 1 ? `` : `es`} in 10 s`,
          },
          chart: {
            points: n?.hist ?? [],
            ghost: n?.ghost ?? [],
            now: n?.t ?? 0,
            seconds: Yn,
            max: 3,
            unit: `V`,
            label: `Light sensor’s voltage`,
            marks: [],
          },
        };
      },
      maths: (e, t) => {
        let n = Ca(0, e.rf);
        let r = Ca(3, e.rf);
        let i = Oa(n);
        let a = Oa(r);
        return `
          ${
            e.rf
              ? `<p>With ${formatResistance(e.rf)} from the output back to the + input, the + input isn’t held at 1.5 V any more: the output pulls it up a little while it is high, and down a little while it is low.</p>
          <div class="eq">output high: V<sub>+</sub> = <b>${formatVoltage(r)}</b></div>
          <div class="eq">output low: V<sub>+</sub> = <b>${formatVoltage(n)}</b></div>
          <p>So the light comes on when the sensor’s voltage falls below ${formatVoltage(n)}, darker than about ${i.toFixed(1)}%, and goes off only once it climbs back above ${formatVoltage(r)}, brighter than ${a.toFixed(1)}%. In between, it stays as it is: a wobble smaller than that gap can’t flip it.</p>`
              : `<p>With just the two 10 kΩ, the + input sits at 1.5 V, and the light switches at one point, about ${i.toFixed(1)}% lamp brightness. Set the lamp close to it and every wobble carries the − input back and forth across 1.5 V: the output flips each time.</p>`
          }
          <p>The lamp is at ${Math.round(t.light)}% just now; the sensor’s voltage is ${formatVoltage(t.vm)} (the chart’s line, with the + input’s voltage faint behind it). Switches in the last 10 seconds: <b>${t.flips}</b>.</p>
          ${hi(
            [`Feedback`, `On below`, `Off above`],
            Ea.map((e) => [
              e ? formatResistance(e) : `none`,
              `${Oa(Ca(0, e)).toFixed(1)}%`,
              `${Oa(Ca(3, e)).toFixed(1)}%`,
            ]),
            Ea.indexOf(e.rf),
          )}
          <p class="note">Feeding the output back to the + input (positive feedback) pushes the op-amp further the way it is already going, so once it starts to switch it snaps all the way over. Otto Schmitt invented the circuit in 1934, as a student studying how nerves fire. Thermostats use the same idea, so the heating doesn’t click on and off every few seconds.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.comparator({
          on: n,
          rf: e.rf && formatResistance(e.rf),
          rl: `LDR`,
          vm: formatVoltage(t.vm),
          vp: formatVoltage(t.vp),
          high: n && t.high,
          current: n && t.iled > 0.00001 && formatCurrent(t.iled),
        }),
      callouts: [
        {
          anchor: `part:lamp`,
          icon: `lamp`,
          title: `Desk Lamp`,
          body: `At dusk, and never<br />quite steady.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:u1`,
          icon: `opamp`,
          title: `Op-amp`,
          body: `Its output feeds back<br />to its + input.`,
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
          title: `Night Light`,
          body: `Flickers, until the<br />feedback is added.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:ldr`,
          icon: `sun`,
          title: `Light Sensor`,
          body: `Top of a divider<br />into the − input.`,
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
  ],
};
