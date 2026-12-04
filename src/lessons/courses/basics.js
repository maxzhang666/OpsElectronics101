import { schematicRenderers } from "../../circuits/schematics/index.js";
import {
  diodeBranchCurrent,
  formatCurrent,
  formatResistance,
  formatVoltage,
  ledForwardVoltages,
  resistorToleranceStep,
} from "../../electronics.js";
import {
  Ao,
  Do,
  Mo,
  No,
  Oo,
  Po,
  RED_LED_FORWARD_VOLTAGE,
  So,
  To,
  _o,
  ao,
  bo,
  choiceParameter,
  co,
  fo,
  formatOneDecimal,
  go,
  hi,
  io,
  jo,
  ko,
  kr,
  lo,
  mo,
  oo,
  po,
  uo,
  vo,
  wo,
  xo,
  xyChart,
  yo,
} from "../models.js";

export const basicsCourse = {
  id: `basics`,
  title: `Basics`,
  icon: `bolt`,
  blurb: `Where to begin: what makes a circuit, what conducts, how volts, amps and ohms fit together, the kinds of circuit, DC and AC — then how to use a breadboard and a multimeter, and the two rules every circuit keeps.`,
  experiments: [
    {
      id: `closed-loop`,
      title: `Open and closed circuits`,
      cardTitle: `1. Open &<br />closed`,
      thumb: `loop`,
      heading: `Current needs a loop`,
      lede: `Electricity only flows round a complete loop: out of the battery’s +, through the bulb and back into its −. Open the switch and the loop is broken — everything stops, wherever the gap is.`,
      features: [
        [`flow`, `Out of +, round the loop, back into −`],
        [`switch`, `Click the switch to open or close it`],
        [`bulb`, `A gap anywhere stops the current everywhere`],
      ],
      components: (e) => [
        [`battery`, `Battery`, `3 V`],
        [`bulb`, `Light bulb`, `${io} Ω`],
        [`switch`, `Knife switch`, e.closed ? `closed` : `open`],
        [`wire`, `Wires`, `3`],
      ],
      params: [
        {
          key: `closed`,
          part: `switch`,
          label: `Switch closed`,
          type: `toggle`,
          value: true,
        },
      ],
      power: `none`,
      live: true,
      initial: uo,
      step: fo,
      solve(e) {
        let t = e.closed ? ao : 0;
        return {
          amps: t,
          leds: {
            bulb: co(t),
          },
          flows: {
            main: lo(t),
          },
          label: {
            part: `bulb`,
            text: e.closed ? formatCurrent(t) : `off`,
          },
        };
      },
      maths: (e) => `
        <p>Round a closed loop the battery’s 3 V pushes a current through the bulb:</p>
        <div class="eq">I = V ÷ R = ${formatOneDecimal(3)} V ÷ ${io} Ω = <b>${formatCurrent(ao)}</b></div>
        <p>${e.closed ? `The switch is closed, so that current flows — the same current in every part of the loop.` : `With the switch open, the gap is an <i>open circuit</i>: its resistance is, as near as makes no difference, infinite, so I = V ÷ ∞ = 0. Nothing flows anywhere in the loop, not just at the gap.`}</p>
        <p>By convention current is drawn flowing out of + and back into −. The electrons that actually carry it through the wire drift the other way, from − to +; the convention is older than the discovery of the electron.</p>
        <p class="note">Every light switch in your home is a gap like this one, opened and closed.</p>`,
      schematic: (e, t) =>
        schematicRenderers.loop({
          on: true,
          bulb: true,
          parts: [
            {
              kind: `switch`,
              id: `switch`,
              label: e.closed ? `closed` : `open`,
              closed: e.closed,
            },
          ],
          led: {
            lit: oo(t.amps) > 0,
          },
          current: t.amps > 0 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Battery`,
          body: `Current leaves its +<br />and comes back to −.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:switch`,
          icon: `switch`,
          title: `Switch`,
          body: `Click it to open<br />or close the gap.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:bulb`,
          icon: `bulb`,
          title: `Bulb`,
          body: `Lights only while<br />the loop is closed.`,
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
      id: `conductors`,
      title: `Conductors & insulators`,
      cardTitle: `2. Conductors &<br />insulators`,
      thumb: `materials`,
      heading: `What lets current through?`,
      lede: `Some materials let current flow easily — conductors, like metals. Others hardly let any through at all — insulators, like dry wood, plastic and rubber. Lay each across the gap and the bulb tells you which is which.`,
      features: [
        [`plug`, `Metals conduct: that’s why wires are copper`],
        [`lock`, `Dry wood and rubber insulate: no light`],
        [`ruler`, `Graphite conducts, but resists a little`],
      ],
      components: (e) => [
        [`battery`, `Battery`, `3 V`],
        [`bulb`, `Light bulb`, `${io} Ω`],
        [`pin`, `Contacts`, `two bare posts on a stand`],
        [`ruler`, `Across them`, po[e.material].label],
        [`wire`, `Wires`, `3`],
      ],
      params: [
        {
          key: `material`,
          part: `sample`,
          label: `Across the contacts`,
          type: `choice`,
          value: `copper`,
          options: Object.entries(po).map(([e, t]) => ({
            value: e,
            label: t.label,
            note: t.note,
          })),
        },
      ],
      power: `none`,
      live: true,
      initial: uo,
      step: fo,
      solve(e) {
        let t = po[e.material].ohms;
        let n = 3 / (io + t);
        return {
          r: t,
          amps: n,
          conductor: t < 1000000,
          leds: {
            bulb: co(n),
          },
          flows: {
            main: lo(n),
          },
          label: {
            part: `sample`,
            text: n > 0.000001 ? formatCurrent(n) : `no current`,
          },
        };
      },
      maths: (e, t) => `
        <p>The material is one more resistance in the loop, after the bulb’s ${io} Ω:</p>
        <div class="eq">I = ${formatOneDecimal(3)} V ÷ (${io} Ω + R)</div>
        <div class="eq">I = ${formatOneDecimal(3)} V ÷ (${io} Ω + ${mo(t.r)}) = <b>${t.amps > 1e-9 ? formatCurrent(t.amps) : `practically 0`}</b></div>
        ${t.amps > 1e-9 ? `` : `<p>Less than three billionths of an amp: millions of times too little for the bulb to glow, and too little for most meters to show.</p>`}
        ${hi(
          [`Across the gap`, `Resistance`, `Current`],
          Object.values(po).map((e) => [
            e.label,
            mo(e.ohms),
            e.ohms < 1000000 ? formatCurrent(3 / (io + e.ohms)) : `practically 0`,
          ]),
          Object.keys(po).indexOf(e.material),
        )}
        <p>The values are for a piece a few centimetres long. The pencil lead is a thin 0.5 mm one; its resistance depends on the lead, but it is always far more than a metal’s.</p>
        <p class="note">Metals conduct because some of their electrons are free to move from atom to atom. In an insulator the electrons are held tightly to their atoms, so almost none can move.</p>`,
      schematic: (e, t) =>
        schematicRenderers.loop({
          on: true,
          bulb: true,
          parts: [
            {
              kind: `sample`,
              label: po[e.material].label,
              insulator: !t.conductor,
            },
          ],
          led: {
            lit: oo(t.amps) > 0,
          },
          current: t.amps > 0.000001 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:sample`,
          icon: `ruler`,
          title: `Across the Gap`,
          body: `Click it to try<br />another material.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:stand`,
          icon: `pin`,
          title: `Contacts`,
          body: `Two bare posts:<br />the gap to bridge.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:bulb`,
          icon: `bulb`,
          title: `Bulb`,
          body: `Lights when the<br />material conducts.`,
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
      id: `ohms-law`,
      title: `Volts, amps & ohms`,
      cardTitle: `3. Volts, amps<br />& ohms`,
      thumb: `ohm`,
      heading: `Volt, Amp and Ohm`,
      lede: `Think of a wire as a pipe. Volt pushes: the voltage. Amp is what gets through: the current. Ohm squeezes the pipe: the resistance. Push harder and more gets through; squeeze tighter and less does — that is Ohm’s law.`,
      features: [
        [`battery`, `Volt (V): the push`],
        [`flow`, `Amp (A): how much gets through`],
        [`resistor`, `Ohm (Ω): the squeeze that holds it back`],
      ],
      components: (e) => [
        [`battery`, `Volt`, `pushing ${formatOneDecimal(e.cells * resistorToleranceStep)} V`],
        [`resistor`, `Ohm`, `squeezing ${formatResistance(e.ohms)}`],
        [`flow`, `Amp`, formatCurrent((e.cells * resistorToleranceStep) / e.ohms)],
      ],
      firstPart: `ohm`,
      params: [
        {
          key: `cells`,
          part: `volt`,
          label: `How hard Volt pushes`,
          type: `choice`,
          value: 2,
          options: [
            {
              value: 1,
              label: `1.5 V`,
              note: `A gentle push.`,
            },
            {
              value: 2,
              label: `3 V`,
              note: `Twice the push.`,
            },
            {
              value: 3,
              label: `4.5 V`,
              note: `Three times the push.`,
            },
          ],
        },
        choiceParameter(
          `ohms`,
          `ohm`,
          `How tight Ohm squeezes`,
          [100, 220, 470, 1000],
          220,
          (e) => `At 3 V: ${formatCurrent(3 / e)} gets through.`,
        ),
      ],
      power: `none`,
      live: true,
      chart: true,
      initial: uo,
      step: fo,
      solve(e) {
        let t = e.cells * resistorToleranceStep;
        let n = t / e.ohms;
        let r = xyChart(
          `Current against voltage`,
          {
            label: `voltage`,
            unit: `V`,
            max: 4.5,
          },
          {
            label: `current`,
            unit: `mA`,
            max: 50,
          },
          (t) => kr(t / e.ohms),
          [t, kr(n)],
          {
            notes: [
              {
                x: 4.4,
                y: Math.min(46, kr(4.5 / e.ohms) + 3),
                text: `R = ${formatResistance(e.ohms)}`,
                anchor: `end`,
              },
            ],
            reading: `${formatOneDecimal(t)} V → ${formatCurrent(n)}`,
          },
        );
        return {
          volts: t,
          amps: n,
          neck: go(e.ohms),
          flows: {
            main: n,
          },
          label: {
            part: `amp`,
            text: formatCurrent(n),
          },
          chart: r,
        };
      },
      maths: (e, t) => `
        <p>Ohm’s law: the current is the voltage divided by the resistance.</p>
        <div class="eq big">I = V ÷ R</div>
        <div class="eq">I = ${formatOneDecimal(t.volts)} V ÷ ${formatResistance(e.ohms)} = <b>${formatCurrent(t.amps)}</b></div>
        ${hi(
          [`Volt pushes`, `Through ${formatResistance(e.ohms)}`],
          [1, 2, 3].map((t) => [
            `${formatOneDecimal(t * resistorToleranceStep)} V`,
            formatCurrent((t * resistorToleranceStep) / e.ohms),
          ]),
          e.cells - 1,
        )}
        <p>It works the other ways round too: V = I × R, and R = V ÷ I.</p>
        <p class="note">Volts are named after Alessandro Volta, amps after André-Marie Ampère and ohms after Georg Ohm.</p>`,
      schematic: (e, t) =>
        schematicRenderers.loop({
          on: true,
          volts: `${formatOneDecimal(t.volts)} V`,
          supplyId: `volt`,
          leds: 0,
          parts: [
            {
              kind: `resistor`,
              id: `ohm`,
              label: formatResistance(e.ohms),
            },
            {
              kind: `meter`,
              id: `amp`,
              letter: `A`,
              label: formatCurrent(t.amps),
            },
          ],
          current: formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:volt`,
          icon: `battery`,
          title: `Volt`,
          body: `The push.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:amp`,
          icon: `flow`,
          title: `Amp`,
          body: `What gets through.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:ohm`,
          icon: `resistor`,
          title: `Ohm`,
          body: `The squeeze.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 120,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `circuit-types`,
      title: `Types of circuit`,
      cardTitle: `4. Types of<br />circuit`,
      thumb: `types`,
      heading: `Six kinds of circuit`,
      lede: `Open or closed, shorted, in series, in parallel or a mix: the same battery and bulbs behave very differently depending on how they are wired. Pick a type and watch where the current goes.`,
      features: [
        [`switch`, `Open and closed: a gap, or none`],
        [`series`, `Series: one path, the same current through all`],
        [`parallel`, `Parallel: a path each, each fully lit`],
      ],
      components: (e) => [
        [`battery`, `Battery`, `3 V`],
        [`bulb`, `Light bulbs`, `${bo(e.type).bulbs.length} · ${io} Ω each`],
        ...(e.type === `open` || e.type === `closed` ? [[`switch`, `Knife switch`, e.type]] : []),
        ...(e.type === `short` ? [[`wire`, `Bare wire`, `straight across the battery`]] : []),
      ],
      params: [
        {
          key: `type`,
          part: `circuit`,
          label: `Circuit`,
          type: `choice`,
          value: `closed`,
          options: Object.entries(yo).map(([e, t]) => ({
            value: e,
            label: t.label,
            note: t.note,
          })),
        },
      ],
      power: `none`,
      live: true,
      initial: uo,
      step: fo,
      solve(e) {
        let t = bo(e.type);
        let n = Object.fromEntries(t.bulbs.map((e, t) => [`bulb${t + 1}`, co(e)]));
        let r =
          e.type === `short`
            ? {
                bulb: 0,
                short: lo(t.amps),
              }
            : e.type === `parallel`
              ? {
                  main: lo(t.amps),
                  a: lo(t.bulbs[0]),
                  b: lo(t.bulbs[1]),
                }
              : e.type === `combination`
                ? {
                    main: lo(t.amps),
                    b: lo(t.bulbs[1]),
                    c: lo(t.bulbs[2]),
                  }
                : {
                    main: lo(t.amps),
                  };
        return {
          ...t,
          leds: n,
          flows: r,
          heat: +(e.type === `short`),
          label: {
            part: `battery`,
            text: t.amps ? formatCurrent(t.amps) : `no current`,
          },
        };
      },
      maths: (e, t) => {
        let n = io;
        return `${`<p>A 3 V battery and ${n} Ω bulbs (taken as a fixed ${n} Ω).</p>`}${{
          open: () =>
            `<p>The switch leaves a gap. With no complete path there is no current anywhere in the circuit:</p><div class="eq">I = <b>0</b></div>`,
          closed: () => `<div class="eq">I = V ÷ R = 3 V ÷ ${n} Ω = <b>${formatCurrent(t.amps)}</b></div>`,
          short: () =>
            `<p>So far the battery has been treated as perfect. A real one has a little resistance inside it — about ${_o} Ω here — small enough to leave out next to a ${n} Ω bulb, but in a short it is nearly all that holds the current back. The bare wire (${vo} Ω) and the bulb (${n} Ω) are side by side; together they make ${vo} × ${n} ÷ (${vo} + ${n}) = ${((vo * n) / 10.05).toFixed(4)} Ω, just under the wire alone:</p><div class="eq">I = 3 V ÷ (${_o} Ω + ${((vo * n) / 10.05).toFixed(4)} Ω) = <b>${formatCurrent(t.amps)}</b></div><p>That leaves only ${formatVoltage(t.terminal)} across the bulb, so it gets just ${formatCurrent(t.bulbs[0])} — under 1% of its power, far too little to glow. Nearly all the current goes through the wire, and the battery heats up and drains fast.</p><p class="note">Don’t try this one for real: a shorted battery can get hot enough to burn you, and a lithium one can catch fire.</p>`,
          series: () =>
            `<p>In series the resistances add, and the same current flows through both bulbs:</p><div class="eq">I = 3 V ÷ (${n} Ω + ${n} Ω) = <b>${formatCurrent(t.amps)}</b></div><p>Each bulb gets 1.5 V: half the current, a quarter of the power of a bulb on its own — and a filament gives out much less than a quarter of its light when it runs that much cooler, so both are dim.</p>`,
          parallel: () =>
            `<p>Side by side, each bulb has the full 3 V across it, so each takes what a single bulb would:</p><div class="eq">I = 3 V ÷ ${n} Ω = <b>${formatCurrent(t.bulbs[0])}</b> each, <b>${formatCurrent(t.amps)}</b> from the battery</div><p>Both shine fully — and the battery has to supply twice the current.</p>`,
          combination: () =>
            `<p>The parallel pair (two ${n} Ω side by side) acts like ${n / 2} Ω, in series with the first bulb:</p><div class="eq">I = 3 V ÷ (${n} Ω + ${n / 2} Ω) = <b>${formatCurrent(t.amps)}</b></div><p>All of it goes through the first bulb (2 V across it); it then splits, ${formatCurrent(t.bulbs[1])} through each of the pair (1 V across them). The first bulb is fairly bright, the pair only glow dimly.</p>`,
        }[e.type]()}<p class="note">${yo[e.type].note}</p>`;
      },
      schematic: (e, t) =>
        schematicRenderers.circuitTypes({
          type: e.type,
          lit: t.bulbs.map((e) => oo(e) > 0),
          current: t.amps > 0 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Battery`,
          body: `The same 3 V<br />every time.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:bulb1`,
          icon: `bulb`,
          title: `Bulb`,
          body: `How bright shows<br />how much current.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `cells`,
      title: `Batteries: series & parallel`,
      cardTitle: `5. Series &<br />parallel cells`,
      thumb: `cells`,
      heading: `Batteries in series and in parallel`,
      lede: `One AA cell gives 1.5 V. Put two end to end — in series — and their voltages add: 3 V, and the bulb shines brightly. Put them side by side — in parallel — and you still get 1.5 V, so the bulb is no brighter than with one, but each cell gives only half the current, so together they last twice as long. The clock runs an hour every second: watch the strips on the cells.`,
      features: [
        [`battery`, `Series: the voltages add`],
        [`parallel`, `Parallel: the same voltage, twice as long`],
        [`clock`, `An hour of use every second`],
      ],
      components: (e) => [
        [
          `battery`,
          e.cells === `one` ? `AA cell` : `AA cells`,
          e.cells === `one` ? `1.5 V, 2000 mAh` : `2 × 1.5 V, 2000 mAh each`,
        ],
        [`bulb`, `Torch bulb`, `${io} Ω`],
        [`wire`, `Wires`, e.cells === `parallel` ? `6` : `2`],
      ],
      params: [
        {
          key: `cells`,
          part: `circuit`,
          also: [`cell1`, `cell2`],
          label: `Batteries`,
          type: `choice`,
          value: `series`,
          options: [
            {
              value: `one`,
              label: `One cell`,
              note: `1.5 V: the bulb glows dimly, for about ${To(`one`)} hours.`,
            },
            {
              value: `series`,
              label: `Two in series`,
              note: `3 V: bright, but only for about ${To(`series`)} hours.`,
            },
            {
              value: `parallel`,
              label: `Two in parallel`,
              note: `1.5 V: as dim as one cell, but for about ${To(`parallel`)} hours.`,
            },
          ],
        },
      ],
      live: true,
      chart: true,
      initial: () => ({
        t: 0,
        q: [1, 1],
        hist: [[0, 0]],
        last: -1,
        on: false,
        cells: null,
      }),
      step(e, t, n, { on: r }) {
        let i =
          (e.q[0] <= 0 || (t.cells !== `one` && e.q[1] <= 0)) &&
          (t.cells !== `parallel` || (e.q[0] <= 0 && e.q[1] <= 0));
        if (e.cells !== t.cells || (r && !e.on && i)) {
          e.cells = t.cells;
          e.q = [1, 1];
          e.hist.push([e.t, 0]);
        }
        e.on = r;
        if (!r) {
          return;
        }
        let a = n;
        for (let n = a; n > 1e-9; n -= 0.01) {
          let r = Math.min(n, 0.01);
          let { each: i } = wo(t.cells, e.q);
          e.q[0] = Math.max(0, e.q[0] - (i * r) / xo);
          if (t.cells !== `one`) {
            e.q[1] = Math.max(0, e.q[1] - (i * r) / xo);
          }
          e.t += r;
        }
        for (
          e.t - e.last >= 0.1 && ((e.last = e.t), e.hist.push([e.t, wo(t.cells, e.q).volts]));
          e.hist.length > 2 && e.hist[0][0] < e.t - So - 1;
        ) {
          e.hist.shift();
        }
      },
      solve(e, t, n) {
        let r = n?.q ?? [1, 1];
        let i = !!n?.on;
        let a = wo(e.cells, r);
        let o = i ? a.amps : 0;
        let s = i ? a.volts : 0;
        let c = a.each > 0 ? (Math.min(r[0], e.cells === `one` ? r[0] : r[1]) * xo) / a.each : 0;
        let l =
          e.cells === `parallel`
            ? {
                main: lo(o),
                a: lo(o / 2),
                b: lo(o / 2),
              }
            : {
                main: lo(o),
              };
        return {
          volts: s,
          amps: o,
          each: i ? a.each : 0,
          left: c,
          q: r,
          charge: {
            cell1: r[0],
            cell2: e.cells === `one` ? 1 : r[1],
          },
          leds: {
            bulb1: co(o),
          },
          flows: l,
          label: {
            part: `bulb1`,
            text: i
              ? a.volts < 0.5
                ? `flat`
                : `${a.volts.toFixed(1)} V · ${c.toFixed(+(c < 10))} h left`
              : `off`,
          },
          chart: {
            points: n?.hist ?? [],
            now: n?.t ?? 0,
            seconds: So,
            max: 3.2,
            unit: `V`,
            label: `Voltage across the bulb`,
            timeUnit: `h`,
          },
        };
      },
      maths: (e, t) => `
        <p>With fresh cells and the ${io} Ω bulb (I = V ÷ R):</p>
        ${hi(
          [``, `Voltage`, `Bulb’s current`, `Each cell gives`, `Lasts about`],
          [`one`, `series`, `parallel`].map((e) => {
            let t = wo(e, [1, 1]);
            return [
              {
                one: `One cell`,
                series: `Two in series`,
                parallel: `Two in parallel`,
              }[e],
              `${formatOneDecimal(t.volts)} V`,
              formatCurrent(t.amps),
              formatCurrent(t.each),
              `${To(e)} h`,
            ];
          }),
          [`one`, `series`, `parallel`].indexOf(e.cells),
        )}
        <p>In <b>series</b> the same current flows through both cells, one after the other, and their voltages add. The bulb gets twice the voltage and twice the current — four times the power — so it is bright, but the cells run down twice as fast as one would on its own.</p>
        <p>In <b>parallel</b> the voltage stays at 1.5 V, so the bulb takes the same current as from one cell; but the cells share it, half each, so they last twice as long. Their capacities add: 2 × 2000 mAh.</p>
        <p>A cell holds about 2000 mAh: it can give 2000 mA for an hour, or ${formatCurrent(wo(e.cells, [1, 1]).each)} for</p>
        <div class="eq">2000 mAh ÷ ${formatCurrent(wo(e.cells, [1, 1]).each).replace(` `, ` `)} ≈ <b>${To(e.cells)} hours</b></div>
        <p>(It lasts a little longer than that here: as a cell runs down its voltage sags, and the bulb draws less.)</p>
        <p class="note">Two cells hold the same energy however they are wired: series spends it four times as fast in this bulb, for a quarter of the time. Real alkaline cells give noticeably less when worked this hard: their mAh is measured at a gentle current, and at a few hundred milliamps they can lose a quarter of it or more. And never mix a flat cell with a fresh one: in parallel, the fresh one pushes current into the flat one.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.cells({
          type: e.cells,
          lit: n && oo(t.amps) > 0,
          volts: n ? `${t.volts.toFixed(1)} V` : ``,
          current: n && t.amps > 0 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:cell1`,
          icon: `battery`,
          title: `AA Cell`,
          body: `1.5 V. Click it to<br />switch on.`,
          x: -505,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:bulb1`,
          icon: `bulb`,
          title: `Bulb`,
          body: `Bright on 3 V,<br />dim on 1.5 V.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `ac-dc`,
      title: `AC and DC`,
      cardTitle: `6. AC and<br />DC`,
      thumb: `acdc`,
      heading: `Direct and alternating current`,
      lede: `A battery gives direct current (DC): it always flows the same way. A generator — like the ones that make the mains — gives alternating current (AC): one way, then the other, over and over. Two LEDs facing opposite ways show which way it flows right now, and the graph draws it.`,
      features: [
        [`wave`, `DC flows one way; AC keeps swapping`],
        [`led`, `Red lights one way, green the other`],
        [`clock`, `Slow AC down to watch it swap`],
      ],
      components: (e) => [
        e.mode === `ac`
          ? [`wave`, `Generator`, `AC, 3 V peak, ${e.freq} Hz`]
          : [`battery`, `Battery`, `3 V DC`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `lets current through one way`],
        [`led`, `Green LED`, `facing the other way`],
        [`meter`, `Graph`, `the voltage over time`],
      ],
      params: [
        {
          key: `mode`,
          part: `battery`,
          label: `Current`,
          type: `choice`,
          value: `ac`,
          options: [
            {
              value: `dc`,
              label: `DC · battery`,
              note: `Direct current: always the same way.`,
            },
            {
              value: `ac`,
              label: `AC · generator`,
              note: `Alternating current: one way, then the other.`,
            },
          ],
        },
        {
          key: `freq`,
          part: `battery`,
          label: `AC frequency`,
          type: `choice`,
          value: 0.5,
          options: [
            {
              value: 0.5,
              label: `0.5 Hz`,
              note: `One cycle every two seconds: slow enough to follow.`,
            },
            {
              value: 1,
              label: `1 Hz`,
              note: `One cycle a second.`,
            },
            {
              value: 2,
              label: `2 Hz`,
              note: `Two cycles a second.`,
            },
            {
              value: 10,
              label: `10 Hz`,
              note: `Ten cycles a second: each LED flashes ten times a second, a visible flicker.`,
            },
            {
              value: 50,
              label: `50 Hz`,
              note: `The mains’ frequency: each LED flashes 50 times a second, too fast to see, so both look lit.`,
            },
          ],
        },
      ],
      power: `none`,
      live: true,
      chart: true,
      watch: (e) => e.v,
      initial: () => ({
        t: 0,
        v: 0,
        i: 0,
        red: 0,
        green: 0,
      }),
      step(e, t, n) {
        for (let r = n; r > 1e-9; r -= 0.001) {
          let n = Math.min(r, 0.001);
          e.t += n;
          e.v = Oo(t, e.t);
          e.i = ko(e.v);
          let i = 1 - Math.exp(-n / Do);
          e.red += (Math.max(e.i, 0) - e.red) * i;
          e.green += (Math.max(-e.i, 0) - e.green) * i;
        }
      },
      solve(e, t, n) {
        let r = n?.i ?? 0;
        let i = n?.t ?? 0;
        let a = e.mode === `ac` && e.freq >= 20 ? 0 : r;
        return {
          volts: n?.v ?? 0,
          amps: r,
          red: n?.red ?? 0,
          green: n?.green ?? 0,
          spin: e.mode === `ac` && e.freq <= 2 ? Math.PI * 2 * e.freq * i : 0,
          blur: e.mode === `ac` && e.freq > 2,
          leds: {
            "led-red": n?.red ?? 0,
            "led-green": n?.green ?? 0,
          },
          flows: {
            main: a,
            red: Math.max(a, 0),
            green: Math.min(a, 0),
          },
          label: {
            part: `battery`,
            text: Ao(n?.v ?? 0),
          },
          chart: jo(n, e),
        };
      },
      maths: (e, t) => `
        <p>${
          e.mode === `ac`
            ? `The generator’s voltage follows a sine wave, one full cycle (+, then −) ${
                {
                  0.5: `every two seconds`,
                  1: `each second`,
                  2: `every half second`,
                }[e.freq] ?? `${e.freq} times a second`
              }:`
            : `A battery holds its voltage steady:`
        }</p>
        <div class="eq">${e.mode === `ac` ? `V = 3 V × sin(2π × ${e.freq} Hz × t)` : `V = 3 V, always`}</div>
        ${e.mode === `ac` ? `<p>One swing from + to − and back takes</p><div class="eq">T = 1 ÷ f = 1 ÷ ${e.freq} Hz = <b>${e.freq >= 10 ? `${(1000 / e.freq).toFixed(0)} ms` : `${(1 / e.freq).toFixed(1)} s`}</b></div><p>While it is above about ${formatOneDecimal(ledForwardVoltages.red)} V (what the red LED needs) the red one lights; below about −${formatOneDecimal(ledForwardVoltages.green)} V, the green one. In between, near zero, neither does — so each LED lights once per cycle.</p>` : `<p>The current only ever flows one way, so only the red LED lights:</p><div class="eq">I = (3 V − ${formatOneDecimal(ledForwardVoltages.red)} V) ÷ 220 Ω = <b>${formatCurrent(ko(3))}</b></div>`}
        <p>Right now: <b>${Ao(t.volts)}</b>, ${Math.abs(t.amps) > 0.00001 ? `${formatCurrent(Math.abs(t.amps))} through the ${t.amps > 0 ? `red` : `green`} LED` : `no current`}.</p>
        ${e.mode === `ac` && e.freq >= 20 ? `<p>At this speed the current reverses too often to draw, so the moving dashes stop; the LEDs still take turns, too fast for your eye to follow.</p>` : ``}
        ${e.mode === `ac` ? `<p>AC voltages are usually quoted as RMS, a kind of average that gives the same heating as DC: this source’s 3 V peak is about 2.1 V RMS.</p>` : ``}
        <p class="note">The mains in your home is AC: 230 V RMS in most of the world (a peak of about 325 V) at 50 cycles a second, 120 V in North America at 60 — so the current changes direction 100 or 120 times a second. Chargers turn it into the DC that phones and laptops run on.</p>`,
      schematic: (e, t) =>
        schematicRenderers.acdc({
          on: true,
          ac: e.mode === `ac`,
          volts: e.mode === `ac` ? `3 V pk` : `3 V`,
          red: t.red > 0.0002,
          green: t.green > 0.0002,
          current: Math.abs(t.amps) > 0.00001 && formatCurrent(Math.abs(t.amps)),
          dir: t.amps < 0 ? -1 : 1,
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Source`,
          body: `A battery (DC) or<br />a generator (AC).`,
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
          title: `Red LED`,
          body: `Lights when current<br />flows one way.`,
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
          body: `Lights when it flows<br />the other way.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:graph`,
          icon: `wave`,
          title: `Graph`,
          body: `The voltage<br />over time.`,
          x: 210,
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
      id: `breadboard`,
      title: `Using a breadboard`,
      cardTitle: `7. Using a<br />breadboard`,
      thumb: `board`,
      heading: `Connecting a breadboard`,
      lede: `A breadboard lets you build circuits without soldering. Inside, metal clips join its holes: each column of five holes is one clip, and each power rail is one long clip. Connect a battery to the rails, then build a path from the + rail to the − rail through your parts — and follow the current round it.`,
      features: [
        [`battery`, `Red lead into the + rail, black into the −`],
        [`pins`, `Each column of five holes is one clip inside`],
        [`flow`, `The current goes + rail → parts → − rail`],
      ],
      components: (e) => [
        [`battery`, `Battery pack`, `2 × AA = 3 V`],
        [`pins`, `Breadboard`, e.view === `inside` ? `seen from inside: its metal clips` : `from above`],
        ...(e.step === `battery`
          ? []
          : [
              [`resistor`, `Resistor`, `220 Ω, columns 8 to 12`],
              [
                `led`,
                `Red LED`,
                e.step === `mistake` ? `both legs in column 12` : `legs in columns 12 and 13`,
              ],
              [`wire`, `Jumper wires`, `2: + rail to column 8, a column to the − rail`],
            ]),
      ],
      params: [
        {
          key: `step`,
          part: `circuit`,
          label: `Step`,
          type: `choice`,
          value: `battery`,
          options: [
            {
              value: `battery`,
              label: `1 · Connect the battery`,
              note: `Red lead into the + rail (red line), black into the − rail (blue line). Nothing flows yet: nothing joins the rails.`,
            },
            {
              value: `loop`,
              label: `2 · Build a loop`,
              note: `A jumper from the + rail, the resistor, the LED across two columns and a jumper back to the − rail: a complete loop.`,
            },
            {
              value: `mistake`,
              label: `3 · A common mistake`,
              note: `Both of the LED’s legs in one column: one clip joins them, so the current goes round the LED and it stays dark.`,
            },
          ],
        },
        {
          key: `view`,
          part: `circuit`,
          label: `View`,
          type: `choice`,
          value: `top`,
          options: [
            {
              value: `top`,
              label: `From above`,
              note: `The holes that are joined are shaded the same colour.`,
            },
            {
              value: `inside`,
              label: `Inside`,
              note: `The plastic made see-through: a metal clip under each column of five holes, and one along each rail.`,
            },
          ],
        },
      ],
      solve(e) {
        if (e.step === `battery`) {
          return {
            amps: 0,
            led: 0,
            leds: {},
            flows: {},
            label: {
              part: `battery`,
              text: `3 V`,
            },
          };
        }
        let t = e.step === `mistake`;
        let n = t ? 3 / 220 : diodeBranchCurrent(3, 220);
        let r = t ? 0 : n;
        return {
          amps: n,
          led: r,
          shorted: t,
          leds: {
            "led-red": r,
          },
          flows: {
            main: n,
          },
          label: {
            part: `led-red`,
            text: t ? `shorted: 0 mA` : formatCurrent(r),
          },
        };
      },
      maths: (e, t) =>
        ({
          battery: () => `
            <p>The pack’s two AA cells are in series: 1.5 V + 1.5 V = <b>3 V</b>. Its red lead goes into the + rail, its black lead into the − rail.</p>
            <p>Switch the pack on (its slide switch, or Power) and, as each rail is one long clip, the whole + rail is at 3 V and the whole − rail at 0 V, all along the board — anything plugged into a rail is connected to the battery.</p>
            <p>No current flows yet: current needs a complete path from + back to −, and nothing joins the rails.</p>
            <p class="note">Never join the rails with a plain wire: that is a short circuit straight across the battery.</p>`,
          loop: () => `
            <p>Follow the arrows: out of the battery’s +, along the + rail, up the jumper into column 8, through the resistor to column 12, through the LED to column 13, down the jumper to the − rail and back to the battery’s −.</p>
            <p>Each part bridges two different columns, so the current has to go <i>through</i> it:</p>
            <div class="eq">I = (3 V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V) ÷ 220 Ω = <b>${formatCurrent(t.amps)}</b></div>
            <p class="note">The gap down the middle separates a–e from f–j: a column’s top five and bottom five are two different clips. And on some long breadboards each power rail is split in the middle (look for a break in its red or blue line): join the halves with a jumper, or check with a meter on continuity.</p>`,
          mistake: () => `
            <p>Both of the LED’s legs are in column 12, and one clip joins all five of its holes — so the LED’s legs are joined to each other. There is 0 V across the LED and no current goes through it.</p>
            <p>The current still flows, along the clip instead. The resistor now has the whole 3 V across it:</p>
            <div class="eq">I = 3 V ÷ 220 Ω = <b>${formatCurrent(t.amps)}</b> (none of it through the LED)</div>
            <p class="note">The fix: turn the LED so its legs go into two different columns.</p>`,
        })[e.step](),
      schematic: (e, t, n) =>
        schematicRenderers.breadboardSteps({
          step: e.step,
          on: n,
          lit: n && t.led > 0.0002,
          current: n && t.amps > 0 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Battery Pack`,
          body: `Red lead +,<br />black lead −.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `hole:3:+F`,
          icon: `rail`,
          title: `+ Rail`,
          body: `One clip, 3 V<br />all along it.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `hole:1:-F`,
          icon: `rail`,
          title: `− Rail`,
          body: `One clip, 0 V<br />all along it.`,
          x: -505,
          y: 140,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Across two columns,<br />or shorted in one.`,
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
      id: `multimeter`,
      title: `Using a multimeter`,
      cardTitle: `8. Using a<br />multimeter`,
      thumb: `dmm`,
      heading: `How to test with a multimeter`,
      lede: `A multimeter measures voltage, current and resistance, and checks continuity — but each test is set up differently: the dial picks what to measure, the red lead goes in the right socket, and the probes touch the right places. Pick a test and watch how the meter, the leads and the probes are set.`,
      features: [
        [`meter`, `The dial picks what to measure`],
        [`probe`, `Black lead always in COM; red in VΩmA or 10A`],
        [`flow`, `Volts across a part; amps through the meter`],
      ],
      components: (e) => [
        [`battery`, `Battery`, `3 V`],
        [`resistor`, `Resistor`, e.test === `resistance` ? `20 Ω · out of the circuit` : `20 Ω`],
        [`bulb`, `Light bulb`, `${io} Ω`],
        [`meter`, `Multimeter`, Po[e.test].dialName],
        [`probe`, `Leads`, Po[e.test].sockets],
        ...(e.test === `continuity` ? [[`wire`, `Loose wire`, `being tested`]] : []),
      ],
      params: [
        {
          key: `test`,
          part: `circuit`,
          label: `Test`,
          type: `choice`,
          value: `battery`,
          options: Object.entries(Po).map(([e, t]) => ({
            value: e,
            label: t.label,
            note: t.note,
          })),
        },
      ],
      power: `none`,
      live: true,
      initial: uo,
      step: fo,
      solve(e) {
        let t = Po[e.test];
        let n = e.test === `resistance` ? 0 : 3 / 30;
        let r = t.reading(n);
        return {
          amps: n,
          reading: r,
          dmm: {
            dial: t.dial,
            sockets: [t.socket, `com`],
            digits: r.digits,
            unit: r.unit,
            mode: t.mode,
            beep: e.test === `continuity`,
          },
          leds: {
            bulb: co(n),
          },
          flows: {
            main: lo(n),
          },
        };
      },
      maths: (e, t) => {
        let n = Po[e.test];
        return `<p><b>Dial:</b> ${n.dialName}. <b>Leads:</b> ${n.sockets}. <b>Probes:</b> ${n.probes}.</p>${{
          battery: () =>
            `<p>Touching the battery’s two ends, the meter reads the voltage between them:</p><div class="eq">V = <b>${t.reading.digits} V</b></div><p class="note">A fresh AA cell actually gives a little over 1.5 V, so a new pair often reads 3.1–3.2 V; a flat one reads well under.</p>`,
          vres: () =>
            `<p>On volts the meter goes <i>across</i> the part, alongside it. Its own resistance is about 10 MΩ, so it takes almost no current and doesn’t change the circuit. The loop is the battery, ${Mo} Ω and the ${io} Ω bulb, so ${formatCurrent(t.amps)} flows, and</p><div class="eq">V = I × R = ${formatCurrent(t.amps)} × ${Mo} Ω = <b>${t.reading.digits} V</b></div><p>Measure the bulb too: the two add up to the battery’s 3 V.</p>`,
          vbulb: () =>
            `<div class="eq">V = I × R = ${formatCurrent(t.amps)} × ${io} Ω = <b>${t.reading.digits} V</b></div><p>With ${(Mo * t.amps).toFixed(2)} V across the resistor, the two add up to the battery’s 3 V. (Taking the bulb as a fixed ${io} Ω; at 1 V it only glows dimly.)</p>`,
          current: () =>
            `<p>Current must flow <i>through</i> the meter, so the circuit is opened — here the wire between the resistor and the bulb is taken out — and the meter goes in the gap: red probe where the current comes in, black where it goes out.</p><div class="eq">I = 3 V ÷ (${Mo} Ω + ${io} Ω) = <b>${t.reading.digits} A</b> (${formatCurrent(t.amps)})</div><p>The red lead moves to the <b>10A</b> socket and the dial to 10A: start there when you don’t know how big the current is. For small currents (up to about 200 mA) the mA setting, with the red lead back in VΩmA, gives more digits.</p><p class="note">Set to current, the meter has almost no resistance. Never touch it across a battery or a part like that: it is a short circuit, and it can blow the meter’s fuse or worse. Move the red lead back to VΩmA when you’re done.</p>`,
          resistance: () =>
            `<p>The meter sends a small current of its own through the part and works out R = V ÷ I. So the part must have no power on it — and is best taken out of the circuit, since anything still connected to it would be measured too.</p><div class="eq">R = <b>${t.reading.digits} Ω</b></div><p>That is the ${Mo} Ω resistor plus about ${No} Ω of the meter’s own leads: touch the probes together to see it. A gold band means within 5%: 19–21 Ω.</p>`,
          continuity: () =>
            `<p>Continuity checks that something conducts from end to end: a wire that might be broken inside, a fuse, a switch. If the resistance between the probes is low — below about 30–50 Ω, depending on the meter — it beeps.</p><div class="eq">R = <b>${t.reading.digits} Ω</b> — beep</div><p class="note">Like resistance, only test continuity with the power off.</p>`,
        }[e.test]()}`;
      },
      schematic: (e, t) =>
        schematicRenderers.meterTests({
          test: e.test,
          reading: `${t.reading.digits} ${t.reading.unit}`,
          lit: oo(t.amps) > 0,
          current: t.amps > 0 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:dmm`,
          icon: `meter`,
          title: `Multimeter`,
          body: `Dial and sockets<br />set for the test.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:probe-red`,
          icon: `probe`,
          title: `Red Probe`,
          body: `The + side.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:probe-black`,
          icon: `probe`,
          title: `Black Probe`,
          body: `The − side.`,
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
      id: `kirchhoff`,
      title: `Kirchhoff’s two rules`,
      cardTitle: `9. Kirchhoff’s<br />two rules`,
      thumb: `kirchhoff`,
      heading: `Kirchhoff’s two rules`,
      lede: `Two simple rules hold in every circuit. The current rule: at a junction, all the current that flows in flows out again — none is lost and none is made. The voltage rule: going round any loop, the voltages across the parts add up to the battery’s. Here R1 is in series with R2 and R3 side by side: show the currents, then the voltages, and check both rules.`,
      features: [
        [`flow`, `Current rule: what flows in, flows out`],
        [`battery`, `Voltage rule: round a loop they add up`],
        [`resistor`, `Change any resistor: the rules still hold`],
      ],
      components: (e) => [
        [`battery`, `Battery`, `3 V`],
        [`resistor`, `Resistor R1`, formatResistance(e.r1)],
        [`resistor`, `Resistor R2`, formatResistance(e.r2)],
        [`resistor`, `Resistor R3`, formatResistance(e.r3)],
        [`wire`, `Wires`, `thick, on the bench`],
      ],
      params: [
        {
          key: `show`,
          part: `circuit`,
          label: `Show`,
          type: `choice`,
          value: `currents`,
          options: [
            {
              value: `currents`,
              label: `Currents`,
              note: `The current through each resistor: at the junction, I1 = I2 + I3.`,
            },
            {
              value: `voltages`,
              label: `Voltages`,
              note: `The voltage across each part: round a loop, V1 + V2 = the battery’s 3 V.`,
            },
          ],
        },
        choiceParameter(`r1`, `r1`, `R1`, [100, 220, 470], 100),
        choiceParameter(`r2`, `r2`, `R2`, [220, 470, 1000], 220),
        choiceParameter(`r3`, `r3`, `R3`, [220, 470, 1000], 470),
      ],
      solve(e, t) {
        let n = !!t?.on;
        let r = (e.r2 * e.r3) / (e.r2 + e.r3);
        let i = 3 / (e.r1 + r);
        let a = i * e.r1;
        let o = 3 - a;
        let s = o / e.r2;
        let c = o / e.r3;
        let l = n
          ? e.show === `voltages`
            ? [
                {
                  part: `battery`,
                  text: formatVoltage(3),
                },
                {
                  part: `r1`,
                  text: `V1 ${formatVoltage(a)}`,
                },
                {
                  part: `r2`,
                  text: `V2 ${formatVoltage(o)}`,
                },
                {
                  part: `r3`,
                  text: `V3 ${formatVoltage(o)}`,
                },
              ]
            : [
                {
                  part: `r1`,
                  text: `I1 ${formatCurrent(i)}`,
                },
                {
                  part: `r2`,
                  text: `I2 ${formatCurrent(s)}`,
                },
                {
                  part: `r3`,
                  text: `I3 ${formatCurrent(c)}`,
                },
              ]
          : null;
        return {
          rp: r,
          i1: i,
          i2: s,
          i3: c,
          v1: a,
          v2: o,
          flows: {
            main: i,
            a: s,
            b: c,
          },
          label: null,
          labels: l,
        };
      },
      maths: (e, t) => `
        <p>R2 and R3 side by side act like one resistor of ${formatResistance(e.r2)} × ${formatResistance(e.r3)} ÷ (${formatResistance(e.r2)} + ${formatResistance(e.r3)}) = ${formatResistance(t.rp)}, in series with R1, so the battery gives</p>
        <div class="eq">I1 = 3 V ÷ (${formatResistance(e.r1)} + ${formatResistance(t.rp)}) = <b>${formatCurrent(t.i1)}</b></div>
        <p><b>The current rule.</b> All of I1 reaches the junction after R1, and there it splits, the larger share through the smaller resistor:</p>
        <div class="eq">I2 = ${formatVoltage(t.v2)} ÷ ${formatResistance(e.r2)} = <b>${formatCurrent(t.i2)}</b> · I3 = ${formatVoltage(t.v2)} ÷ ${formatResistance(e.r3)} = <b>${formatCurrent(t.i3)}</b></div>
        <div class="eq big">I1 = I2 + I3</div>
        <div class="eq">${formatCurrent(t.i2)} + ${formatCurrent(t.i3)} = <b>${formatCurrent(t.i2 + t.i3)}</b></div>
        <p><b>The voltage rule.</b> Round the loop through R1 and R2, the parts’ voltages add up to the battery’s; through R1 and R3 too, since R2 and R3 share the same two points:</p>
        <div class="eq big">V1 + V2 = 3 V</div>
        <div class="eq">${formatVoltage(t.v1)} + ${formatVoltage(t.v2)} = <b>${formatVoltage(t.v1 + t.v2)}</b></div>
        <p class="note">Gustav Kirchhoff wrote them down in 1845, as a student. They are really two things that never fail: charge is never lost or made (the current rule), and the energy the battery gives each bit of charge is all used up on its way round (the voltage rule). With them, any circuit can be worked out, however tangled.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.kirchhoff({
          on: n,
          show: e.show,
          r: [e.r1, e.r2, e.r3].map(formatResistance),
          i: [t.i1, t.i2, t.i3].map(formatCurrent),
          v: [t.v1, t.v2, t.v2].map(formatVoltage),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Battery`,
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
          title: `R1`,
          body: `All the current<br />flows through it.`,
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
          body: `One way on from<br />the junction.`,
          x: 160,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r3`,
          icon: `resistor`,
          wide: true,
          title: `R3`,
          body: `The other way:<br />side by side with R2.`,
          x: 160,
          y: 0,
          w: 238,
          side: `left`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
  ],
};
