import { schematicRenderers } from "../../circuits/schematics/index.js";
import { formatCurrent, formatVoltage } from "../../electronics.js";
import {
  N,
  RED_LED_FORWARD_VOLTAGE,
  _a,
  aa,
  createLogicGatesLesson,
  da,
  formatOneDecimal,
  ga,
  hi,
  ia,
  oa,
  ra,
  sa,
  ua,
  xyChart,
} from "../models.js";

export const logicCourse = {
  id: `logic`,
  title: `Logic & digital`,
  icon: `logic`,
  blurb: `Where electronics starts to compute: the gates that decide (NOT, AND, OR, XOR), each with its truth table; how one kind of gate builds all the others; what counts as a 1; a latch that remembers; a counter that counts in binary; and a display that shows the number.`,
  experiments: [
    createLogicGatesLesson(),
    {
      id: `nand`,
      title: `NAND builds everything`,
      cardTitle: `2. NAND builds<br />everything`,
      thumb: `nand`,
      heading: `NAND builds everything`,
      lede: `A NAND gate is an AND gate with its answer turned round — the little circle on its symbol means NOT. So its output is 0 only when both inputs are 1.

That one kind of gate can be wired up into every other kind. There are four builds to try, listed below: switch between them under Build it in the Circuit tab.

Check each build’s table with the switches: every one is made of NAND gates only.`,
      features: [
        [`logic`, `NAND: a 0 only when both inputs are 1`],
        [`chip`, `NOT: one NAND, its inputs joined`],
        [`chip`, `AND: a NAND, then a NAND as a NOT`],
        [`chip`, `OR: both inputs turned round, then a NAND`],
        [`switch`, `Check every case with the switches`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [
          `chip`,
          `74HC00 chip`,
          `four NAND gates (${
            {
              nand: `one`,
              not: `one`,
              and: `two`,
              or: `three`,
            }[e.build]
          } used)`,
        ],
        [`switch`, `Slide switches`, e.build === `not` ? `1 · A` : `2 · A and B`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `on the output`],
        [
          `wire`,
          `Jumper wires`,
          String(
            {
              nand: 10,
              not: 7,
              and: 11,
              or: 14,
            }[e.build],
          ),
        ],
      ],
      params: [
        {
          key: `a`,
          part: `s1`,
          label: `A is 1`,
          type: `toggle`,
          value: true,
        },
        {
          key: `b`,
          part: `s2`,
          label: `B is 1`,
          type: `toggle`,
          value: false,
        },
        {
          key: `build`,
          part: `u1`,
          also: [`circuit`],
          label: `NAND build`,
          type: `choice`,
          value: `nand`,
          circuitTab: true,
          options: [
            {
              value: `nand`,
              label: `NAND`,
              note: `Just one NAND gate: a 0 only when A and B are both 1.`,
            },
            {
              value: `not`,
              label: `NOT`,
              note: `One NAND, its inputs joined: it turns A round.`,
            },
            {
              value: `and`,
              label: `AND`,
              note: `A NAND, then a NAND as a NOT: it turns the answer back.`,
            },
            {
              value: `or`,
              label: `OR`,
              note: `Turn A and B round, then NAND them.`,
            },
          ],
        },
      ],
      chart: true,
      solve(e) {
        let t = !!e.a;
        let n = e.build !== `not` && !!e.b;
        let r;
        let i = false;
        let a;
        if (e.build === `nand`) {
          a = !t || !n;
          r = a;
        } else if (e.build === `not`) {
          a = !t;
          r = a;
        } else if (e.build === `and`) {
          r = !t || !n;
          a = !r;
        } else {
          r = !t;
          i = !n;
          a = !r || !i;
        }
        let o = a ? oa : 0;
        return {
          a: t,
          b: n,
          n1: r,
          n2: i,
          y: a,
          iled: o,
          leds: {
            "led-red": o,
          },
          plates:
            e.build === `nand` || e.build === `not`
              ? {
                  u1: a,
                }
              : e.build === `and`
                ? {
                    u1: r,
                    u2: a,
                  }
                : {
                    u1: r,
                    u2: i,
                    u3: a,
                  },
          flows: {
            led: o,
          },
          chart:
            e.build === `not`
              ? da(
                  `NAND as a NOT · every case`,
                  [`A`, `Y`],
                  [
                    [0, 1],
                    [1, 0],
                  ],
                  N(t),
                  `A = ${N(t)} → Y = ${N(a)}`,
                )
              : da(
                  `NAND${e.build === `nand` ? `` : ` as ${e.build === `and` ? `an AND` : `an OR`}`} · every case`,
                  [`A`, `B`, `Y`],
                  ua.map(([t, n]) => [
                    N(t),
                    N(n),
                    N(
                      {
                        nand: !t || !n,
                        and: t && n,
                        or: t || n,
                      }[e.build],
                    ),
                  ]),
                  ua.findIndex(([e, r]) => e === t && r === n),
                  `A = ${N(t)}, B = ${N(n)} → Y = ${N(a)}`,
                ),
          labels: [
            {
              part: `s1`,
              text: `A = ${N(t)}`,
            },
            ...(e.build === `not`
              ? []
              : [
                  {
                    part: `s2`,
                    text: `B = ${N(n)}`,
                  },
                ]),
            {
              part: `led-red`,
              text: `Y = ${N(a)}`,
            },
          ],
        };
      },
      maths: (e, t) => {
        if (e.build === `nand`) {
          return `
          <p>NAND means NOT AND: work out A AND B, then turn it round.</p>
          <div class="eq big">Y = NOT (A AND B)</div>
          ${hi(
            [`A`, `B`, `A AND B`, `Y = NAND`],
            ua.map(([e, t]) => [N(e), N(t), N(e && t), `<b>${N(!e || !t)}</b>`]),
            ua.findIndex(([e, n]) => e === t.a && n === t.b),
          )}
          <p>Now A = ${N(t.a)} and B = ${N(t.b)}, so Y = <b>${N(t.y)}</b>. Pick a build to see what else one kind of gate can be.</p>
          <p class="note">A NAND takes fewer transistors than an AND (an AND is really a NAND followed by a NOT), which is why chips are built mostly from NANDs.</p>`;
        }
        if (e.build === `not`) {
          return `
          <p>With both inputs joined, a NAND sees A and A: it gives 0 only when A is 1.</p>
          <div class="eq big">Y = NAND(A, A) = NOT A</div>
          ${hi(
            [`A`, `Y = NOT A`],
            [
              [0, 1],
              [1, 0],
            ],
            N(t.a),
          )}
          <p class="note">One NAND gate is all a NOT takes — and with a NOT, any gate’s answer can be turned round.</p>`;
        }
        let n = [
          [false, false],
          [false, true],
          [true, false],
          [true, true],
        ];
        let r = n.findIndex(([e, n]) => e === t.a && n === t.b);
        if (e.build === `and`) {
          return `
          <p>The first NAND gives the opposite of AND; the second, its inputs joined, turns that round again.</p>
          <div class="eq big">Y = NOT (NAND(A, B)) = A AND B</div>
          ${hi(
            [`A`, `B`, `NAND`, `Y`],
            n.map(([e, t]) => [N(e), N(t), N(!e || !t), `<b>${N(e && t)}</b>`]),
            r,
          )}
          <p class="note">Two gates for an AND: a NAND is the simpler gate to make with transistors, which is why chips are built mostly from NANDs (and NORs).</p>`;
        } else {
          return `
          <p>Turn both inputs round, then NAND them: the result is a 1 unless both turned-round inputs are 1 — that is, unless A and B are both 0.</p>
          <div class="eq big">Y = NAND(NOT A, NOT B) = A OR B</div>
          ${hi(
            [`A`, `B`, `NOT A`, `NOT B`, `Y`],
            n.map(([e, t]) => [N(e), N(t), N(!e), N(!t), `<b>${N(e || t)}</b>`]),
            r,
          )}
          <p class="note">This is De Morgan’s law: NOT (NOT A AND NOT B) is the same as A OR B. Four NANDs make an XOR, and enough of them make a whole computer: every gate in it can be built from this one.</p>`;
        }
      },
      schematic: (e, t, n) =>
        schematicRenderers.logicNand({
          on: n,
          build: e.build,
          a: t.a,
          b: t.b,
          y: t.y,
          n1: t.n1,
          n2: t.n2,
        }),
      callouts: [
        {
          anchor: `part:s1`,
          icon: `switch`,
          title: `Switch A`,
          body: `Click it to flip<br />it: 1 or 0.`,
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
          icon: `logic`,
          title: `NAND Gates`,
          body: `Click for<br />another build.`,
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
          title: `Output Y`,
          body: `Lit for a 1,<br />dark for a 0.`,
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
      id: `logic-levels`,
      title: `What counts as a 1`,
      cardTitle: `3. What counts<br />as a 1`,
      thumb: `levels`,
      heading: `What counts as a 0 and a 1`,
      lede: `So far a 1 has been the wire at +3 V and a 0 the wire at 0 V. But what does a gate make of 1.5 V? A 74HC chip on 3 V counts anything below 0.9 V as a 0 and anything above 2.1 V as a 1; in between, it can’t be sure. Here a knob slides the input from 0 V to 3 V, into one AND gate with its two inputs joined — so its output simply copies what it reads. Turn the knob and watch where it makes up its mind.`,
      features: [
        [`knob`, `The knob sets the input voltage`],
        [`logic`, `Below 0.9 V a 0, above 2.1 V a 1`],
        [`led`, `The LED shows what the gate read`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `74HC08 chip`, `four AND gates (one used)`],
        [`knob`, `Potentiometer`, `10 kΩ`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `on the output`],
        [`wire`, `Jumper wires`, `8`],
      ],
      params: [
        {
          key: `vin`,
          part: `pot`,
          label: `Knob`,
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
        let r = (e.vin * 3) / 100;
        let i = r <= ra ? 0 : r >= ia ? 1 : null;
        let a = r > aa;
        let o = a ? oa : 0;
        let s = i === null ? `not sure` : `reads ${i}`;
        return {
          vin: r,
          reads: i,
          said: s,
          out: a,
          iled: o,
          chart: xyChart(
            `What the gate makes of its input`,
            {
              label: `input`,
              unit: `V`,
              max: 3,
            },
            {
              label: `output`,
              unit: `V`,
              max: 3,
            },
            sa,
            [r, sa(r)],
            {
              ghost: [
                [ra, 0],
                [ra, 3],
                [ia, 3],
                [ia, 0],
              ],
              notes: [
                {
                  x: 0.45,
                  y: 1.6,
                  text: `0`,
                  anchor: `middle`,
                },
                {
                  x: 2.55,
                  y: 1.6,
                  text: `1`,
                  anchor: `middle`,
                },
                {
                  x: 1.2,
                  y: 2.4,
                  text: `?`,
                  anchor: `middle`,
                },
              ],
              reading: `${formatVoltage(r)} → ${s}`,
            },
          ),
          leds: {
            "led-red": o,
          },
          plates: {
            u1: a,
          },
          flows: {
            pot: n ? 3 / 10000 : 0,
            led: o,
          },
          labels: [
            {
              part: `pot`,
              text: formatVoltage(r),
            },
            {
              part: `u1`,
              text: s,
            },
          ],
        };
      },
      maths: (e, t) => `
          <p>A 74HC chip on a 3 V supply promises to read its inputs like this:</p>
          ${hi(
            [`Input`, `Read as`],
            [
              [`below 0.9 V`, `0 (LOW)`],
              [`0.9 – 2.1 V`, `not sure`],
              [`above 2.1 V`, `1 (HIGH)`],
            ],
            t.reads === 0 ? 0 : t.reads === null ? 1 : 2,
          )}
          <div class="eq">LOW: below 30% × 3 V = <b>0.9 V</b></div>
          <div class="eq">HIGH: above 70% × 3 V = <b>2.1 V</b></div>
          <p>Now the input is <b>${formatVoltage(t.vin)}</b>: ${t.reads === null ? `in no man’s land. This chip happens to change its mind near 1.5 V, half its supply — another one might not.` : `a ${t.reads}, for sure.`}</p>
          <p>Its outputs do better than they need to: within a few tenths of a volt of 0 V or 3 V. So a 1 can lose most of a volt on its way to the next chip — along a long wire, or to noise — and still be read as a 1. That margin is why digital signals are so dependable.</p>
          <p class="note">Never leave an input in between, or unconnected (floating): it can flicker between 0 and 1 and waste current. The other three gates’ inputs should be tied to − as well; they are left off here to keep the board clear.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.logicLevels({
          on: n,
          vin: n && formatVoltage(t.vin),
          reads: n && t.said,
          out: t.out,
        }),
      callouts: [
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `Knob`,
          body: `Sets the input:<br />0 V to 3 V.`,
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
          icon: `chip`,
          title: `74HC08`,
          body: `Reads it as<br />a 0 or a 1.`,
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
          body: `On for a 1,<br />off for a 0.`,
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
      id: `latch`,
      title: `A latch that remembers`,
      cardTitle: `4. A latch that<br />remembers`,
      thumb: `latch`,
      heading: `The latch: a circuit that remembers`,
      lede: `Gates can remember. Join two NAND gates in a loop — each one’s output into the other’s input — and they hold each other steady. Press set: the LED comes on, and stays on when you let go. Press reset: it goes off, and stays off. The circuit remembers which button you pressed last. That is one bit of memory; a computer’s fastest memory is built from loops like this one.`,
      features: [
        [`button`, `Set turns it on, reset turns it off`],
        [`logic`, `Two gates holding each other`],
        [`lock`, `It remembers: one bit of memory`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `74HC00 chip`, `four NAND gates (two used)`],
        [`button`, `Push buttons`, `set and reset`],
        [`resistor`, `Resistors`, `10 kΩ × 2, 220 Ω`],
        [`led`, `Red LED`, `on the output, Q`],
        [`wire`, `Jumper wires`, `10`],
      ],
      params: [],
      live: true,
      chart: true,
      initial: () => ({
        q: false,
        nq: true,
        on: false,
        set: false,
        reset: false,
      }),
      step(e, t, n, { on: r, inputs: i }) {
        e.set = !!i?.set;
        e.reset = !!i?.reset;
        let a = (t) => {
          let n = i?.taps?.[t] ?? 0;
          let r = n > (e[`${t}Taps`] ?? n);
          e[`${t}Taps`] = n;
          return r;
        };
        let o = e.set || a(`set`);
        let s = e.reset || a(`reset`);
        if (!r) {
          e.on = false;
          e.q = false;
          e.nq = false;
          return;
        }
        if (!e.on) {
          e.q = false;
          e.nq = true;
        }
        e.on = true;
        let c = !o;
        let l = !s;
        for (let t = 0; t < 4; t++) {
          e.q = !c || !e.nq;
          e.nq = !e.q || !l;
        }
      },
      solve(e, t, n) {
        let r = !!n?.on;
        let i = r && !!n.q;
        let a = r && !!n.nq;
        let o = i ? oa : 0;
        let s = 3 / 10000;
        return {
          q: i,
          nq: a,
          set: !!n?.set,
          reset: !!n?.reset,
          iled: o,
          leds: {
            "led-red": o,
          },
          plates: {
            u1: i,
            u2: a,
          },
          flows: {
            led: o,
            set: r && n.set ? s : 0,
            reset: r && n.reset ? s : 0,
          },
          chart: da(
            `The latch · every case`,
            [`Set`, `Reset`, `Q (LED)`],
            [
              [`up`, `up`, `stays`],
              [`held`, `up`, `1`],
              [`up`, `held`, `0`],
              [`held`, `held`, `(not used)`],
            ],
            n?.set && n?.reset ? 3 : n?.set ? 1 : n?.reset ? 2 : 0,
            r ? `Q = ${N(i)}${!n.set && !n.reset ? `, remembered` : ``}` : `power off`,
          ),
          label: {
            part: `led-red`,
            text: i && a ? `Q = 1 and Q̄ = 1!` : `Q = ${N(i)}`,
          },
        };
      },
      maths: (e, t) => `
          <p>A NAND gives a 1 if either input is 0. Each button pulls its gate’s input to 0 while it is held; let go, and 10 kΩ holds it at 1.</p>
          ${hi(
            [`Set`, `Reset`, `Q (the LED)`],
            [
              [`up`, `up`, `stays as it was`],
              [`held`, `up`, `1`],
              [`up`, `held`, `0`],
              [`held`, `held`, `both outputs 1 — not allowed`],
            ],
            t.set && t.reset ? 3 : t.set ? 1 : t.reset ? 2 : 0,
          )}
          <p>Why it stays: with both buttons up, both gates have a 1 on their button inputs, so each just turns the other’s output round. If Q is 1, the lower gate sees 1 and 1 and gives Q̄ = 0, which keeps the upper gate’s answer at 1. If Q is 0, the same loop holds it at 0. Either way round is stable.</p>
          <p>Now Q = <b>${N(t.q)}</b>.</p>
          <p class="note">This is a set–reset (SR) latch. Computer memory holds each bit in a loop like this one (static RAM), and flip-flops — latches that change only on a clock’s tick — are what counters and processors are made of. Switch the power off and it forgets.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.logicLatch({
          on: n,
          q: t.q,
          set: t.set,
          reset: t.reset,
        }),
      callouts: [
        {
          anchor: `part:set`,
          icon: `button`,
          title: `Set`,
          body: `Hold it down:<br />the LED comes on.`,
          x: -505,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:reset`,
          icon: `button`,
          title: `Reset`,
          body: `Hold it down:<br />the LED goes off.`,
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
          title: `LED (Q)`,
          body: `Stays as it was<br />when you let go.`,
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
      id: `counter`,
      title: `Binary counter`,
      cardTitle: `5. Binary<br />counter`,
      thumb: `counter`,
      heading: `A binary counter`,
      lede: `Press the button and the 74HC393 counts — in binary. Each of its four outputs is worth twice the one to its right: 8, 4, 2 and 1. Add up the lit LEDs to read the number: 4 and 1 lit is 5. After 15, all four lit, the next press starts again from 0.`,
      features: [
        [`button`, `Press the button to count`],
        [`led`, `Four LEDs worth 8, 4, 2 and 1`],
        [`logic`, `0 to 15, then round again`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `74HC393 chip`, `two 4-bit counters (one used)`],
        [`button`, `Push button`, `the clock`],
        [`resistor`, `Resistors`, `10 kΩ, 220 Ω × 4`],
        [`cap`, `Capacitor`, `100 nF ceramic`],
        [`led`, `Red LEDs`, `3 mm × 4`],
        [`wire`, `Jumper wires`, `12`],
      ],
      params: [],
      live: true,
      chart: true,
      initial: () => ({
        count: 0,
        on: false,
        pressed: false,
      }),
      step(e, t, n, { on: r, pressed: i, inputs: a }) {
        e.pressed = !!i;
        let o = a?.taps?.button ?? 0;
        let s = Math.max(0, o - (e.taps ?? o));
        e.taps = o;
        if (r) {
          if (!e.on) {
            e.count = 0;
          }
          e.on = true;
          e.count = (e.count + s) % 16;
        } else {
          e.on = false;
          e.count = 0;
        }
      },
      solve(e, t, n) {
        let r = !!n?.on;
        let i = r ? n.count : 0;
        let a = i.toString(2).padStart(4, `0`);
        let o = {};
        let s = {
          clock: r && n.pressed ? 3 / 10000 : 0,
        };
        for (let e = 0; e < 4; e++) {
          let t = a[3 - e] === `1`;
          o[`led-q${e}`] = t ? oa : 0;
          s[`q${e}`] = t ? oa : 0;
        }
        let c = (e) => [...((e + 16) % 16).toString(2).padStart(4, `0`)].concat(String((e + 16) % 16));
        let l = da(
          `Counting in binary`,
          [`8`, `4`, `2`, `1`, `Count`],
          [c(i - 1), c(i), c(i + 1)],
          1,
          `${a} = ${i}`,
        );
        return {
          count: i,
          bits: a,
          pressed: !!n?.pressed,
          leds: o,
          flows: s,
          chart: l,
          label: {
            part: `u1`,
            text: `${a} = ${i}`,
          },
        };
      },
      maths: (e, t) => `
          <p>In binary each place is worth twice the one to its right — 1, 2, 4, 8 — just as in ordinary numbers each is worth ten times. Add up the places with a 1:</p>
          ${hi([`8`, `4`, `2`, `1`, `Count`], [[...t.bits].map(Number).concat([`<b>${t.count}</b>`])], 0)}
          <div class="eq">${[...t.bits].map((e, t) => `${e} × ${8 >> t}`).join(` + `)} = <b>${t.count}</b></div>
          <p>The 1s output (Q0) changes on every press; the 2s (Q1) every second press, the 4s every fourth and the 8s every eighth. Each stage divides by two. Four of them count to 1111, fifteen; the sixteenth press rolls them all back to 0000.</p>
          <p class="note">A button’s contacts bounce, making and breaking a few times in the first millisecond or so: the counter would count every bounce. The 100 nF capacitor, held up through 10 kΩ, smooths them into one clean fall. The chip’s second counter is held at 0 by its reset pin, out of the way.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.logicCounter({
          on: n,
          count: t.count,
          pressed: t.pressed,
        }),
      callouts: [
        {
          anchor: `part:led-q3`,
          icon: `led`,
          title: `Eights`,
          body: `Worth 8:<br />the left LED.`,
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
          icon: `chip`,
          title: `74HC393`,
          body: `Adds one<br />each press.`,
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
          title: `Button`,
          body: `Press it<br />to count.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-q0`,
          icon: `led`,
          title: `Ones`,
          body: `Worth 1: on for<br />every odd count.`,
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
      id: `display`,
      title: `7-segment display`,
      cardTitle: `6. 7-segment<br />display`,
      thumb: `display`,
      heading: `The 7-segment display`,
      lede: `A 7-segment display is seven LEDs — bars named a to g — arranged as an 8, their negative legs joined. Each segment is a 1 or a 0: its resistor to the + rail and it lights, to the − rail and it stays dark. Pick a number and the board is wired with the pattern that draws it. Turning a number into those seven bits is a decoder’s job — a chip such as the 74HC4511 does it from four binary inputs.`,
      features: [
        [`led`, `Seven LEDs, a to g`],
        [`logic`, `Each segment a 1 or a 0`],
        [`chip`, `What a decoder chip does`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`led`, `7-segment display`, `red, common cathode`],
        [`resistor`, `Resistors`, `220 Ω × 7 (${ga[e.digit].length} to +)`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        {
          key: `digit`,
          part: `u1`,
          also: [`circuit`],
          label: `Number`,
          type: `range`,
          min: 0,
          max: 9,
          step: 1,
          value: 5,
          unit: ``,
        },
      ],
      chart: true,
      solve(e) {
        let t = ga[e.digit] ?? ``;
        let n = Object.fromEntries([..._a].map((e) => [e, t.includes(e) ? oa : 0]));
        let r = (e) => [String(e), ...[..._a].map((t) => N(ga[e].includes(t)))];
        let i = [(e.digit + 9) % 10, e.digit, (e.digit + 1) % 10];
        return {
          segs: t,
          flows: n,
          chart: da(
            `Which segments light`,
            [`No.`, ..._a],
            i.map(r),
            1,
            `${e.digit}: ${t.length} segments lit`,
          ),
          iseg: oa,
          label: {
            part: `r-b`,
            text: `${t.length} segments · ${formatCurrent(t.length * oa)}`,
          },
        };
      },
      maths: (e, t) => `
          <p>The pattern for each number — the table inside a decoder chip. The four inputs take the number in binary; the seven outputs light the segments:</p>
          ${hi(
            [`Number`, `Binary`, `a b c d e f g`],
            ga.map((e, t) => [
              t,
              t.toString(2).padStart(4, `0`),
              [..._a].map((t) => +!!e.includes(t)).join(` `),
            ]),
            e.digit,
          )}
          <p>Each lit segment takes the current of one LED:</p>
          <div class="eq">I = (3 V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V) ÷ 220 Ω = <b>${formatCurrent(oa)}</b></div>
          <div class="eq">${t.segs.length} segments × ${formatCurrent(oa)} = <b>${formatCurrent(t.segs.length * oa)}</b></div>
          <p class="note">Each segment needs its own resistor: share one between them and the segments dim as more of them light. A 74HC4511 decoder between the last lesson’s counter and this display would make it count in digits; with several displays, a chip lights them one at a time, faster than the eye can see (multiplexing).</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.logicDisplay({
          on: n,
          digit: e.digit,
          segs: t.segs,
        }),
      callouts: [
        {
          anchor: `part:r-e`,
          icon: `resistor`,
          wide: true,
          title: `To + or −`,
          body: `To + lights it (1),<br />to − leaves it dark (0).`,
          x: -505,
          y: -372,
          w: 270,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:r-a`,
          icon: `led`,
          title: `Display`,
          body: `Click it for<br />another number.`,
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
