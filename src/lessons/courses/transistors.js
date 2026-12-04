import { schematicRenderers } from "../../circuits/schematics/index.js";
import { diodeCurrent, formatCurrent, formatResistance, resistorToleranceStep } from "../../electronics.js";
import {
  Er,
  RED_LED_FORWARD_VOLTAGE,
  Tr,
  _i,
  br,
  choiceParameter,
  formatOneDecimal,
  hi,
  solveTransistor,
  vr,
  xr,
  yr,
} from "../models.js";

export const transistorsCourse = {
  id: `transistors`,
  title: `Transistors`,
  icon: `npn`,
  blurb: `A small current controlling a big one: control, switching, gain, NPN and PNP, a touch switch that works through your finger, and turning a signal round.`,
  experiments: [
    {
      id: `transistor-control`,
      title: `Current control`,
      cardTitle: `1. Current<br />control`,
      thumb: `npnpot`,
      heading: `A small current controls a big one`,
      lede: `A transistor has three legs: collector, base and emitter. The small current into its base controls the much bigger one that can flow from its collector to its emitter. Turn the knob to change the base current and watch the LED’s current follow it on the chart — about 200 times as big — until the transistor is fully on.`,
      features: [
        [`knob`, `Drag around the knob to set the base current`],
        [`npn`, `Collector current ≈ 200 × base current`],
        [`wave`, `The chart: one current following the other`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`npn`, `BC547 transistor`, `NPN · collector, base, emitter`],
        [`knob`, `Potentiometer`, `1 MΩ log · now ${formatResistance(Tr(e).rp)}`],
        [`resistor`, `Resistors`, `100 kΩ · for the base, 220 Ω · for the LED`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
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
      solve(e, t) {
        let n = Tr(e);
        return {
          ...n,
          leds: {
            "led-red": n.ic,
          },
          flows: {
            main: n.ic,
            base: n.ib,
          },
          chart: Er(n, t?.on ?? true, 0.000025),
          label: {
            part: `t1`,
            text: n.saturated ? `saturated` : `× ${vr}`,
          },
        };
      },
      maths: (e, t) => `
          <p>The pot is at ${formatResistance(t.rp)}; with the 100 kΩ, the base current is</p>
          <div class="eq">I<sub>B</sub> = (${formatOneDecimal(3)} V − ${formatOneDecimal(yr)} V) ÷ (${formatResistance(t.rp)} + 100 kΩ) = <b>${formatCurrent(t.ib)}</b></div>
          <p>The transistor lets through about ${vr} times that — its gain, β:</p>
          <div class="eq big">I<sub>C</sub> = β × I<sub>B</sub></div>
          <div class="eq">${vr} × ${formatCurrent(t.ib)} = <b>${formatCurrent(vr * t.ib)}</b></div>
          ${t.saturated ? `<p>But the LED and its 220 Ω only allow ${formatCurrent(t.sat)}, so that is all it gets: the transistor is <i>saturated</i>, fully on, and turning the knob further changes nothing. On the chart, the line has gone flat.</p>` : `<p>That is below what the LED and its 220 Ω allow, so the transistor sets the current: double the base current and the LED’s doubles too. On the chart, the dot is on the sloping line.</p>`}
          <p class="note">Why the 100 kΩ? Turned right up, the pot is 0 Ω — without it the base would take far too much current. And the pot is a “log” one, like a volume knob: each bit of turn changes its resistance by about the same factor, so the current climbs steadily as you turn it.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.transistorSwitch({
          on: n,
          base: `pot`,
          pot: `pot ${formatResistance(t.rp)}`,
          rb: `100 kΩ`,
          ib: t.ib,
          ic: t.ic,
          lit: n && t.ic > 0.0002,
        }),
      callouts: [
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
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `Transistor`,
          body: `Collector, base, emitter:<br />C · B · E.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `Potentiometer`,
          body: `Drag around the knob<br />to set the base current.`,
          x: 210,
          y: -372,
          w: 260,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `On the collector side:<br />the big current.`,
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
      id: `transistor-switch`,
      title: `A current switch`,
      cardTitle: `2. Current<br />switch`,
      thumb: `npn`,
      heading: `A switch worked by current`,
      lede: `Give the base more current than the LED could ever use and the transistor is simply on: a switch, worked by current. Here the button sends about 50 µA into the base — and the LED gets about 80 times that.`,
      features: [
        [`npn`, `Base current switches the collector current`],
        [`button`, `Hold the button down in the scene`],
        [`bolt`, `A tiny current controls a bigger one`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`npn`, `BC547 transistor`, `NPN · collector, base, emitter`],
        [`resistor`, `Resistor`, `220 Ω · for the LED`],
        [`resistor`, `Resistor`, `47 kΩ · for the base`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`button`, `Push button`, `feeds the base`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [],
      live: true,
      initial: () => ({
        on: false,
        pressed: false,
        presses: 0,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        if (r && i && !e.pressed) {
          e.presses++;
        }
        e.on = r;
        e.pressed = i;
      },
      solve(e, t, n) {
        let r = solveTransistor(3, 47000, {
          on: !!n?.on && !!n?.pressed,
        });
        return {
          ...r,
          pressed: !!n?.pressed,
          presses: n?.presses ?? 0,
          leds: {
            "led-red": r.ic,
          },
          flows: {
            main: r.ic,
            base: r.ib,
          },
          label: {
            part: `t1`,
            text: r.ib ? `on` : `off`,
          },
        };
      },
      maths: (e, t) => {
        let n = solveTransistor(3, 47000);
        return `
          <p>The base drops about ${formatOneDecimal(yr)} V, so the 47 kΩ lets this much into it:</p>
          <div class="eq">I<sub>B</sub> = (${formatOneDecimal(3)} V − ${formatOneDecimal(yr)} V) ÷ 47 kΩ = <b>${formatCurrent(n.ib)}</b></div>
          <p>A BC547 can pass about ${vr} times its base current:</p>
          <div class="eq">${vr} × ${formatCurrent(n.ib)} = ${formatCurrent(vr * n.ib)}</div>
          <p>But the LED and its 220 Ω only allow</p>
          <div class="eq">I<sub>C</sub> = (${formatOneDecimal(3)} − ${formatOneDecimal(br)} − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)}) V ÷ 220 Ω = <b>${formatCurrent(n.sat)}</b></div>
          <p>So the transistor is fully on — <i>saturated</i> — and works as a switch: ${formatCurrent(n.ib)} in, ${formatCurrent(n.ic)} out, about ${Math.round(n.ic / n.ib)} times as much.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.transistorSwitch({
          on: n,
          base: `button`,
          pressed: t.pressed,
          rb: `47 kΩ`,
          ib: t.ib,
          ic: t.ic,
          lit: t.ic > 0.0002,
        }),
      callouts: [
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
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `Transistor`,
          body: `Collector, base, emitter:<br />C · B · E.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down to send<br />current into the base.`,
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
          body: `On the collector side:<br />the big current.`,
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
      id: `transistor-gain`,
      title: `Current gain`,
      cardTitle: `3. Current<br />gain`,
      thumb: `gain`,
      heading: `Current gain`,
      lede: `Between off and fully on, a transistor amplifies: the collector current is about 200 times the base current, so halving one halves the other. Push in enough base current, though, and it can’t go any higher — it is saturated.`,
      features: [
        [`npn`, `Collector current ≈ 200 × base current`],
        [`resistor`, `Click the base resistor to change it`],
        [`bolt`, `Too much base current: saturated`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`npn`, `BC547 transistor`, `gain about ${vr}`],
        [`resistor`, `Resistor`, `220 Ω · for the LED`],
        [`resistor`, `Base resistor`, formatResistance(e.rb)],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        choiceParameter(`rb`, `rb`, `Base resistor`, [1000000, 470000, 220000, 47000], 220000, (e) => {
          let t = solveTransistor(3, e);
          return `About ${formatCurrent(t.ib)} into the base: the LED gets ${formatCurrent(t.ic)}${t.saturated ? ` (saturated)` : ``}.`;
        }),
      ],
      chart: true,
      solve(e, t) {
        let n = solveTransistor(3, e.rb);
        return {
          ...n,
          leds: {
            "led-red": n.ic,
          },
          flows: {
            main: n.ic,
            base: n.ib,
          },
          chart: Er(n, t?.on ?? true),
          label: {
            part: `t1`,
            text: n.saturated ? `saturated` : `× ${vr}`,
          },
        };
      },
      maths: (e, t) => `
          <p>Into the base:</p>
          <div class="eq">I<sub>B</sub> = (${formatOneDecimal(3)} V − ${formatOneDecimal(yr)} V) ÷ ${formatResistance(e.rb)} = <b>${formatCurrent(t.ib)}</b></div>
          <p>The transistor multiplies it by its gain, β:</p>
          <div class="eq big">I<sub>C</sub> = β × I<sub>B</sub></div>
          <div class="eq">${vr} × ${formatCurrent(t.ib)} = <b>${formatCurrent(vr * t.ib)}</b></div>
          ${t.saturated ? `<p>More than the LED’s 220 Ω allows (${formatCurrent(t.sat)}), so it gets ${formatCurrent(t.sat)}: the transistor is saturated, fully on, and more base current changes nothing.</p>` : `<p>That is below the LED’s limit, so the transistor sets the current: it is amplifying.</p>`}
          <p class="note">This is how a transistor amplifies: a small, changing current at the base becomes a big copy of it at the collector. Real gains vary a lot, though: two BC547s off the same reel can differ by two or three times (anywhere from about 110 to 800), which is why good circuits are designed not to depend on the exact number.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.transistorSwitch({
          on: n,
          base: `wire`,
          rb: formatResistance(e.rb),
          ib: t.ib,
          ic: t.ic,
          lit: n && t.ic > 0.0002,
        }),
      callouts: [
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
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `Transistor`,
          body: `Multiplies the base<br />current by about 200.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:rb`,
          icon: `resistor`,
          wide: true,
          title: `Base Resistor`,
          body: `Click it to change<br />the base current.`,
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
          body: `Its current follows<br />the base current.`,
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
      id: `npn-pnp`,
      title: `NPN and PNP`,
      cardTitle: `4. NPN and<br />PNP`,
      thumb: `pnp`,
      heading: `NPN and PNP`,
      lede: `Transistors come in two kinds. An NPN, like the BC547, sits between the LED and −, and switches on when current flows into its base. A PNP, like the BC557, is its mirror image: it sits between + and the LED, and switches on when current flows out of its base, down towards −.`,
      features: [
        [`npn`, `Click the transistor to swap NPN and PNP`],
        [`button`, `Hold the button down in the scene`],
        [`flow`, `Watch which way the base current flows`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        e.kind === `pnp`
          ? [`npn`, `BC557 transistor`, `PNP · collector, base, emitter`]
          : [`npn`, `BC547 transistor`, `NPN · collector, base, emitter`],
        [`resistor`, `Resistors`, `220 Ω · 47 kΩ`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`button`, `Push button`, e.kind === `pnp` ? `pulls the base down` : `feeds the base`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        {
          key: `kind`,
          part: `t1`,
          label: `Transistor`,
          type: `choice`,
          value: `npn`,
          options: [
            {
              value: `npn`,
              label: `NPN · BC547`,
              note: `Between the LED and −. Current flows into its base, from +.`,
            },
            {
              value: `pnp`,
              label: `PNP · BC557`,
              note: `Between + and the LED. Current flows out of its base, to −.`,
            },
          ],
        },
      ],
      live: true,
      initial: () => ({
        on: false,
        pressed: false,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        e.on = r;
        e.pressed = i;
      },
      solve(e, t, n) {
        let r = solveTransistor(3, 47000, {
          on: !!n?.on && !!n?.pressed,
        });
        return {
          ...r,
          pnp: e.kind === `pnp`,
          pressed: !!n?.pressed,
          leds: {
            "led-red": r.ic,
          },
          flows: {
            main: r.ic,
            base: r.ib,
          },
          label: {
            part: `t1`,
            text: r.ib ? `on` : `off`,
          },
        };
      },
      maths: (e, t) => {
        let n = solveTransistor(3, 47000);
        let r = e.kind === `pnp`;
        return `
          <p>The two kinds, side by side:</p>
          ${hi(
            [``, `NPN · BC547`, `PNP · BC557`],
            [
              [`Its emitter goes to`, `−`, `+`],
              [`It sits`, `between the LED and −`, `between + and the LED`],
              [`Its base current`, `flows in`, `flows out`],
              [`Switched on by`, `pulling the base up, towards +`, `pulling the base down, towards −`],
              [`Its main current`, `collector → emitter`, `emitter → collector`],
            ],
            -1,
          )}
          <p>Either way the sums are the same. ${r ? `The base sits about 0.7 V below the emitter (+)` : `The base sits about 0.7 V above the emitter (−)`}, so the 47 kΩ carries</p>
          <div class="eq">I<sub>B</sub> = (${formatOneDecimal(3)} V − ${formatOneDecimal(yr)} V) ÷ 47 kΩ = <b>${formatCurrent(n.ib)}</b></div>
          <p>${vr} times that is more than the LED and its 220 Ω allow, so the transistor is fully on and the LED gets <b>${formatCurrent(n.sat)}</b>.</p>
          <p class="note">The arrow on the emitter in the symbol shows which way the current flows: out of an NPN, into a PNP. A way to remember it: NPN — “Not Pointing iN”.</p>`;
      },
      schematic: (e, t, n) =>
        e.kind === `pnp`
          ? schematicRenderers.pnpSwitch({
              on: n,
              pressed: t.pressed,
              rb: `47 kΩ`,
              ib: t.ib,
              ic: t.ic,
              lit: t.ic > 0.0002,
            })
          : schematicRenderers.transistorSwitch({
              on: n,
              base: `button`,
              pressed: t.pressed,
              rb: `47 kΩ`,
              ib: t.ib,
              ic: t.ic,
              lit: t.ic > 0.0002,
            }),
      callouts: [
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
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `Transistor`,
          body: `Click it to swap<br />NPN and PNP.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down to<br />switch it on.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Lit by either kind,<br />wired its own way.`,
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
      id: `darlington`,
      title: `Touch switch`,
      cardTitle: `5. Touch<br />switch`,
      thumb: `touch`,
      heading: `A touch switch`,
      lede: `Your skin conducts, just badly: across a touch pad, a few microamps get through your finger. One transistor turns that into a faint glow. Two in a row — a Darlington pair — multiply their gains, and the same touch lights the LED fully.`,
      features: [
        [`button`, `Hold your finger on the pad`],
        [`npn`, `One transistor: 200 × the current`],
        [`series`, `Two: 200 × 200 = 40,000 ×`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `4.5 V`],
        [
          `npn`,
          e.pair === `two` ? `BC547 transistors` : `BC547 transistor`,
          e.pair === `two` ? `2 · a Darlington pair` : `1`,
        ],
        [`button`, `Touch pad`, `about 1 MΩ through a finger`],
        [`resistor`, `Resistors`, `220 Ω · 1 kΩ`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, e.pair === `two` ? `5` : `4`],
      ],
      params: [
        {
          key: `pair`,
          part: `t1`,
          label: `Transistors`,
          type: `choice`,
          value: `one`,
          options: [
            {
              value: `one`,
              label: `One`,
              note: `A gain of about 200.`,
            },
            {
              value: `two`,
              label: `Two (Darlington)`,
              note: `The first feeds the second: about 200 × 200 = 40,000.`,
            },
          ],
        },
      ],
      live: true,
      initial: () => ({
        on: false,
        pressed: false,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        e.on = r;
        e.pressed = i;
      },
      solve(e, t, n) {
        let r = e.pair === `two`;
        let i = !!n?.pressed;
        let a = solveTransistor(resistorToleranceStep * 3, 1001000, {
          on: !!n?.on && !!i,
          darlington: r,
        });
        let o = r ? Math.min(a.ic, a.ib * 201) : 0;
        return {
          ...a,
          two: r,
          touching: i,
          leds: {
            "led-red": a.ic,
          },
          flows: r
            ? {
                main: a.ic - o,
                mid: o,
                base: a.ib,
              }
            : {
                main: a.ic,
                base: a.ib,
              },
          label: {
            part: `touch`,
            text: i ? `touching` : `touch me`,
          },
        };
      },
      maths: (e, t) => {
        let n = solveTransistor(resistorToleranceStep * 3, 1001000);
        let r = solveTransistor(resistorToleranceStep * 3, 1001000, {
          darlington: true,
        });
        return `
          <p>Through about 1 MΩ of finger, on 4.5 V:</p>
          <div class="eq">I<sub>B</sub> = (4.5 V − ${formatOneDecimal(yr)} V) ÷ 1 MΩ ≈ <b>${formatCurrent(n.ib)}</b></div>
          <p>One transistor multiplies that by ${vr}:</p>
          <div class="eq">${vr} × ${formatCurrent(n.ib)} = <b>${formatCurrent(n.ic)}</b> — a faint glow</div>
          <p>In a Darlington pair the first transistor’s output is the second one’s input, so the gains multiply. Its base drops twice as much (1.4 V):</p>
          <div class="eq">${vr} × ${vr} × ${formatCurrent(r.ib)} ≈ ${formatCurrent(r.ib * 40000)}</div>
          <p>Far more than the LED needs: the pair is fully on and the LED gets <b>${formatCurrent(r.sat)}</b>. (A little less than one transistor would give it: a Darlington can’t pull its collector right down, but keeps about ${formatOneDecimal(xr)} V for itself — the second one’s base-emitter drop plus the first’s own.)</p>
          <p class="note">The 1 kΩ keeps the base safe if the pad is ever shorted by a wire instead of a finger.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.transistorSwitch({
          on: n,
          base: `finger`,
          pressed: t.touching,
          rb: `1 kΩ`,
          volts: `4.5 V`,
          darlington: t.two,
          ib: t.ib,
          ic: t.ic,
          lit: t.ic > 0.0002,
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `A steady 4.5 V.<br />Click it to switch on.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `Transistor`,
          body: `Click it to add<br />a second one.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:touch`,
          icon: `button`,
          title: `Touch Pad`,
          body: `Hold your finger<br />down on it.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Faint with one transistor,<br />bright with two.`,
          x: -505,
          y: 0,
          w: 260,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
      ],
    },
    {
      id: `transistor-not`,
      title: `Turn it round: NOT`,
      cardTitle: `6. Turn it<br />round: NOT`,
      thumb: `not`,
      heading: `NOT: press to switch off`,
      lede: `Put the transistor beside the LED instead of in line with it, and it works the other way round. When the base gets current, the transistor opens an easy path past the LED and takes the current for itself: press the button and the LED goes out.`,
      features: [
        [`npn`, `The transistor takes the LED’s current`],
        [`button`, `Hold the button down in the scene`],
        [`logic`, `Button on, LED off: NOT`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`npn`, `BC547 transistor`, `beside the LED`],
        [`resistor`, `Resistors`, `220 Ω · 47 kΩ`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`button`, `Push button`, `feeds the base`],
        [`wire`, `Jumper wires`, `4`],
      ],
      params: [],
      live: true,
      initial: () => ({
        on: false,
        pressed: false,
        presses: 0,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        if (r && i && !e.pressed) {
          e.presses++;
        }
        e.on = r;
        e.pressed = i;
      },
      solve(e, t, n) {
        let r = !!n?.on;
        let i = r && n?.pressed ? diodeCurrent(3, 47000, yr) : 0;
        let a = Math.min(vr * i, (3 - br) / 220);
        let o = r ? diodeCurrent(3 - a * 220, 220, RED_LED_FORWARD_VOLTAGE) : 0;
        return {
          ib: i,
          ic: a,
          led: o,
          pressed: !!n?.pressed,
          presses: n?.presses ?? 0,
          leds: {
            "led-red": o,
          },
          flows: {
            in: o + a,
            led: o,
            tr: a,
            base: i,
          },
          label: {
            part: `t1`,
            text: i ? `on` : `off`,
          },
        };
      },
      maths: (e, t) => `
          <p>The button and the LED, every way round:</p>
          ${hi(
            [`Button`, `Transistor`, `LED`],
            [
              [`up`, `off`, _i(true)],
              [`pressed`, `on`, _i(false)],
            ],
            +!!t.pressed,
          )}
          <p>Pressed, the base gets ${formatCurrent(diodeCurrent(3, 47000, yr))} and the transistor draws ${formatCurrent(Math.min(vr * diodeCurrent(3, 47000, yr), (3 - br) / 220))} through the 220 Ω. That drops</p>
          <div class="eq">220 Ω × ${formatCurrent(Math.min(vr * diodeCurrent(3, 47000, yr), (3 - br) / 220))} ≈ ${formatOneDecimal(Math.min(vr * diodeCurrent(3, 47000, yr), (3 - br) / 220) * 220)} V</div>
          <p>leaving less than the 2 V the LED needs, so it goes out.</p>
          <p class="note">The output is the opposite of the input: a NOT gate, or inverter. With the AND and OR from the switches lesson, that is enough to build any logic. Put a NOT after an AND and you have a NAND gate: copied enough times, NANDs alone can build a whole computer.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.notCircuit({
          on: n,
          pressed: t.pressed,
          ib: t.ib,
          ic: t.ic,
          iled: t.led,
          lit: t.led > 0.0002,
        }),
      callouts: [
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
        {
          anchor: `part:t1`,
          icon: `npn`,
          title: `Transistor`,
          body: `Beside the LED, not<br />in line with it.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down: the<br />LED goes out.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Lit until the transistor<br />takes its current.`,
          x: -505,
          y: 0,
          w: 260,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
      ],
    },
  ],
};
