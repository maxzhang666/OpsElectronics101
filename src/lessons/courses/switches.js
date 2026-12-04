import { schematicRenderers } from "../../circuits/schematics/index.js";
import { diodeBranchCurrent, formatCurrent, ledForwardVoltages } from "../../electronics.js";
import { RED_LED_FORWARD_VOLTAGE, _i, formatOneDecimal, gi, hi } from "../models.js";

export const switchesCourse = {
  id: `switches`,
  title: `Switches & buttons`,
  icon: `switch`,
  blurb: `Open and close a circuit: push buttons, slide switches, switches that choose, AND and OR, and a light you can switch from two places.`,
  experiments: [
    {
      id: `push-button`,
      title: `Push to light`,
      cardTitle: `1. Push to<br />light`,
      thumb: `button`,
      heading: `A push button`,
      lede: `A push button joins two wires only while you hold it down. Let go and a spring pops it back up, opening a gap in the circuit. That makes it momentary: it is on for exactly as long as you press.`,
      features: [
        [`button`, `Hold the button down in the scene`],
        [`flow`, `Pressed, the loop is complete`],
        [`led`, `Let go, and the gap stops everything`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`button`, `Push button`, `momentary, normally open`],
        [`wire`, `Jumper wires`, `2`],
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
        let r = !!n?.pressed;
        let i = n?.on && r ? diodeBranchCurrent(3, 220) : 0;
        return {
          closed: r,
          amps: i,
          presses: n?.presses ?? 0,
          leds: {
            "led-red": i,
          },
          flows: {
            main: i,
          },
          label: {
            part: `button`,
            text: r ? `closed` : `open`,
          },
        };
      },
      maths: (e, t) =>
        t.closed
          ? `
          <p>Pressed, the button is just a piece of wire: the loop is complete, and Ohm’s law gives the current as before:</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V) ÷ 220 Ω = <b>${formatCurrent(diodeBranchCurrent(3, 220))}</b></div>
          <p>Let go and see what happens to it.</p>
          <p class="note">The current is the same all the way round the loop: the parts share out the voltage, but none of them uses up current.</p>`
          : `
          <p>With the button up there is a gap in the loop. Air doesn’t conduct, so no current flows anywhere:</p>
          <div class="eq big">I = 0</div>
          <p>With no current the resistor and the LED drop nothing, so the whole ${formatOneDecimal(3)} V sits across the button’s open contacts.</p>
          <p class="note">A current needs a complete loop. Break it anywhere — on the + side or the − side — and everything stops.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: `220 Ω`,
            },
            {
              kind: `button`,
              label: t.closed ? `pressed` : `button`,
              pressed: t.closed,
            },
          ],
          led: {
            lit: t.amps > 0,
          },
          current: t.amps > 0 && formatCurrent(t.amps),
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
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down<br />to light the LED.`,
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
          body: `Lit only while<br />the button is down.`,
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
          title: `220 Ω`,
          body: `Keeps the current<br />in check.`,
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
      id: `slide-switch`,
      title: `Slide switch`,
      cardTitle: `2. Slide<br />switch`,
      thumb: `slide`,
      heading: `A switch that chooses`,
      lede: `A slide switch stays where you put it. This one has three legs: the middle one (the common) is joined to the left leg or the right leg, depending on the slider — so it sends the current down one path or the other.`,
      features: [
        [`switch`, `Click the switch to slide it across`],
        [`flow`, `The middle leg joins one side or the other`],
        [`led`, `Red on the left, green on the right`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`switch`, `Slide switch`, `changeover · slider ${e.sw === `red` ? `left` : `right`}`],
        [`resistor`, `Resistors`, `2 × 220 Ω`],
        [`led`, `Red and green LEDs`, `2.0 V and 2.2 V`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        {
          key: `sw`,
          part: `s1`,
          label: `Slider`,
          type: `choice`,
          value: `red`,
          options: [
            {
              value: `red`,
              label: `Left`,
              note: `The middle leg joins the left leg: the red LED’s path.`,
            },
            {
              value: `green`,
              label: `Right`,
              note: `The middle leg joins the right leg: the green LED’s path.`,
            },
          ],
        },
      ],
      solve(e) {
        let t = e.sw === `red` ? diodeBranchCurrent(3, 220, `red`) : 0;
        let n = e.sw === `green` ? diodeBranchCurrent(3, 220, `green`) : 0;
        return {
          red: t,
          green: n,
          leds: {
            "led-red": t,
            "led-green": n,
          },
          flows: {
            main: t + n,
            red: t,
            green: n,
          },
          label: {
            part: `s1`,
            text: e.sw === `red` ? `left` : `right`,
          },
        };
      },
      maths: (e) => `
          <p>Only one path is ever complete. Through the ${e.sw === `red` ? `red` : `green`} LED:</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${formatOneDecimal(ledForwardVoltages[e.sw])} V) ÷ 220 Ω = <b>${formatCurrent(diodeBranchCurrent(3, 220, e.sw))}</b></div>
          <p>The other path has a gap at the switch, so it carries nothing.</p>
          <p class="note">Electricians call this a changeover switch; datasheets say SPDT — single pole, double throw: one common contact, two places to send it.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.selector({
          on: n,
          up: e.sw === `red`,
          red: n && e.sw === `red`,
          green: n && e.sw === `green`,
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
          anchor: `part:s1`,
          icon: `switch`,
          title: `Slide Switch`,
          body: `Click it to slide<br />it across.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-green`,
          icon: `led`,
          title: `Green LED`,
          body: `On the right-hand<br />path.`,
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
          title: `Red LED`,
          body: `On the left-hand<br />path.`,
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
      id: `and-or`,
      title: `AND & OR`,
      cardTitle: `3. AND<br />& OR`,
      thumb: `slides`,
      heading: `AND and OR`,
      lede: `Two switches in series must both be on for current to get through: that is AND. Side by side, in parallel, either one is enough: that is OR. The same two decisions sit inside every computer.`,
      features: [
        [`series`, `In series: S1 AND S2`],
        [`parallel`, `In parallel: S1 OR S2`],
        [`switch`, `Click the switches to flip them`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`switch`, `Slide switches`, `2 · in ${e.wiring}`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, e.wiring === `parallel` ? `4` : `3`],
      ],
      params: [
        {
          key: `s1`,
          part: `s1`,
          label: `S1 on`,
          type: `toggle`,
          value: false,
        },
        {
          key: `s2`,
          part: `s2`,
          label: `S2 on`,
          type: `toggle`,
          value: false,
        },
        ...[`s1`, `s2`].map((e) => ({
          key: `wiring`,
          part: e,
          label: `Wiring`,
          type: `choice`,
          value: `series`,
          options: [
            {
              value: `series`,
              label: `Series`,
              note: `One after the other: both must be on (AND).`,
            },
            {
              value: `parallel`,
              label: `Parallel`,
              note: `Side by side: either one will do (OR).`,
            },
          ],
        })),
      ],
      solve(e) {
        let t = e.wiring === `series`;
        let n = t ? e.s1 && e.s2 : e.s1 || e.s2;
        let r = n ? diodeBranchCurrent(3, 220) : 0;
        let i = (e, t) => (e ? (t ? r / 2 : r) : 0);
        return {
          series: t,
          closed: n,
          amps: r,
          leds: {
            "led-red": r,
          },
          flows: t
            ? {
                main: r,
              }
            : {
                main: r,
                a: i(e.s1, e.s2),
                b: i(e.s2, e.s1),
              },
          label: {
            part: `led-red`,
            text: n ? formatCurrent(r) : `off`,
          },
        };
      },
      maths: (e, t) => {
        let n = [
          [false, false],
          [true, false],
          [false, true],
          [true, true],
        ];
        let r = n.findIndex(([t, n]) => t === !!e.s1 && n === !!e.s2);
        return `
          <p>Every way the two switches can be, and what the LED does:</p>
          ${hi(
            [`S1`, `S2`, `Series · AND`, `Parallel · OR`],
            n.map(([e, t]) => [gi(e), gi(t), _i(e && t), _i(e || t)]),
            r,
          )}
          <p>${t.series ? `In series the current must pass through S1 <i>and then</i> S2: one gap anywhere stops it.` : `In parallel the current has two ways round: if either switch is closed, it gets through.`}</p>
          <p class="note">Swap the switches for transistors and these are the AND and OR gates that computers are built from.</p>`;
      },
      schematic: (e, t, n) => {
        let r = (t) => ({
          kind: `switch`,
          label: `S${t} · ${gi(e[`s${t}`])}`,
          closed: !!e[`s${t}`],
        });
        if (t.series) {
          return schematicRenderers.loop({
            on: n,
            parts: [
              r(1),
              r(2),
              {
                kind: `resistor`,
                label: `220 Ω`,
              },
            ],
            led: {
              lit: n && t.closed,
            },
            current: n && t.closed && formatCurrent(t.amps),
          });
        } else {
          return schematicRenderers.loop({
            on: n,
            parallel: [r(1), r(2)],
            parts: [
              {
                kind: `resistor`,
                label: `220 Ω`,
              },
            ],
            led: {
              lit: n && t.closed,
            },
            current: n && t.closed && formatCurrent(t.amps),
          });
        }
      },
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
          anchor: `part:s2`,
          icon: `switch`,
          title: `S2`,
          body: `Click it to flip it.<br />Right is on.`,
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
          body: `Lights when the<br />current gets through.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:s1`,
          icon: `switch`,
          title: `S1`,
          body: `Click it to flip it.<br />Right is on.`,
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
      id: `two-way`,
      title: `Two-way switch`,
      cardTitle: `4. Two-way<br />switch`,
      thumb: `twoway`,
      heading: `The landing light`,
      lede: `A light on the stairs can be switched from the top and from the bottom. Two changeover switches are joined by two wires, the travellers: the light is on when both switches point the same way, so flipping either one changes it.`,
      features: [
        [`switch`, `Two changeover switches`],
        [`flow`, `Two travellers between them`],
        [`bulb`, `Either switch turns the light on or off`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`switch`, `Slide switches`, `2 · ${e.s1} and ${e.s2}`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `the landing light`],
        [`wire`, `Jumper wires`, `4 · two of them travellers`],
      ],
      params: [`s1`, `s2`].map((e, t) => ({
        key: e,
        part: e,
        label: `Switch ${t + 1}`,
        type: `choice`,
        value: t ? `right` : `left`,
        options: [
          {
            value: `left`,
            label: `Left`,
          },
          {
            value: `right`,
            label: `Right`,
          },
        ],
      })),
      solve(e) {
        let t = e.s1 === e.s2;
        let n = t ? diodeBranchCurrent(3, 220) : 0;
        return {
          lit: t,
          amps: n,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
            left: t && e.s1 === `left` ? n : 0,
            right: t && e.s1 === `right` ? n : 0,
          },
          label: {
            part: `led-red`,
            text: t ? `on` : `off`,
          },
        };
      },
      maths: (e) => {
        let t = [
          [`left`, `left`],
          [`left`, `right`],
          [`right`, `left`],
          [`right`, `right`],
        ];
        let n = t.findIndex(([t, n]) => t === e.s1 && n === e.s2);
        return `
          <p>The light is on when both switches pick the same traveller:</p>
          ${hi(
            [`Switch 1`, `Switch 2`, `Light`],
            t.map(([e, t]) => [e, t, _i(e === t)]),
            n,
          )}
          <p>Flipping either switch moves the current to the other traveller — and away from the one the other switch is waiting on — so every flip changes the light.</p>
          <p class="note">Mathematicians call this “equals” (or XNOR). Real stair lights work exactly this way, with mains switches. (In Britain they are called two-way switches; in North America, confusingly, three-way.)</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.twoWay({
          on: n,
          s1up: e.s1 === `left`,
          s2up: e.s2 === `left`,
          lit: n && t.lit,
          current: n && t.lit && formatCurrent(t.amps),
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
          anchor: `part:s2`,
          icon: `switch`,
          title: `Switch 2`,
          body: `Upstairs. Click<br />it to flip it.`,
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
          title: `Landing Light`,
          body: `On when both switches<br />point the same way.`,
          x: 210,
          y: -372,
          w: 260,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:s1`,
          icon: `switch`,
          title: `Switch 1`,
          body: `Downstairs. Click<br />it to flip it.`,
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
  ],
};
