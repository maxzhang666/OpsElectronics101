import { schematicRenderers } from "../../circuits/schematics/index.js";
import { formatCurrent, formatResistance, formatVoltage } from "../../electronics.js";
import {
  Bi,
  Fi,
  Gi,
  Ii,
  Ji,
  Ki,
  Li,
  Mi,
  Ni,
  Pi,
  Qi,
  Ri,
  Ui,
  Vi,
  Wi,
  Yi,
  Zi,
  astableTiming,
  choiceParameter,
  hi,
  mr,
  na,
  xyChart,
  zi,
} from "../models.js";

export const timer555Course = {
  id: `timer555`,
  title: `The 555 timer`,
  icon: `clock`,
  blurb: `The timer on a chip: a one-shot that keeps an LED on for a set time, a flasher that runs by itself, a tone you can hear, and a dimmer that dims by switching fast.`,
  experiments: [
    {
      id: `monostable`,
      title: `One-shot timer`,
      cardTitle: `1. One-shot<br />timer`,
      thumb: `oneshot`,
      heading: `The 555 as a timer`,
      lede: `The 555 is a timer on a chip — one of the most used chips ever made. Here it works like a stair-light timer: press the button and the LED comes on, stays on for a set time, then goes off by itself. A resistor and a capacitor set the time. While the LED is on, the capacitor fills slowly through the resistor; when it is two-thirds full, the 555 switches the LED off and empties the capacitor, ready for the next press. A bigger resistor or capacitor fills more slowly, so the LED stays on longer.`,
      features: [
        [`button`, `Press the button once`],
        [`clock`, `The LED stays on for a set time`],
        [`cap`, `A capacitor filling sets the time`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `TLC555 timer`, `the CMOS 555, happy on 3 V`],
        [`button`, `Push button`, `pulls the trigger low`],
        [`resistor`, `Resistors`, `R ${formatResistance(e.r)}, 10 kΩ pull-up, 220 Ω`],
        [`cap`, `Capacitor`, `${e.uf} µF electrolytic`],
        [`led`, `Red LED`, `on the output`],
        [`wire`, `Jumper wires`, `9`],
      ],
      params: [
        choiceParameter(`r`, `r1`, `R`, Gi, 47000, (e) => `With 47 µF: ${Ui(e * 1.1 * 0.000047)}.`),
        mr(Ki, 47, (e) => `With 47 kΩ: ${Ui(e * 51700.00000000001 * 0.000001)}.`),
      ],
      live: true,
      chart: true,
      initial: () => ({
        t: 0,
        vc: 0,
        high: false,
        hist: [[0, 0]],
        ghost: [[0, 0]],
        on: false,
        pressed: false,
        flashes: 0,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        let a = t.r * t.uf * 0.000001;
        e.on = r;
        e.pressed = i;
        if (!r) {
          if (e.high) {
            Pi(e, false);
          }
          e.vc *= Math.exp(-n / a);
        } else {
          if (i && !e.high) {
            Pi(e, true);
          }
          if (e.high) {
            let t = e.vc >= Mi ? 0 : a * Math.log((3 - e.vc) / (3 - Mi));
            if (t <= n && !i) {
              e.vc = Mi;
              e.t += t;
              Pi(e, false);
              e.t -= t;
            } else {
              e.vc = 3 + (e.vc - 3) * Math.exp(-n / a);
            }
          } else {
            e.vc *= Math.exp(-n / 0.02);
          }
        }
        e.t += n;
        Ii(e);
      },
      solve(e, t, n) {
        let r = e.r * 1.1 * e.uf * 0.000001;
        let i = !!n?.on;
        let a = i && !!n?.high;
        let o = n?.vc ?? 0;
        let s = a ? Ni : 0;
        return {
          t: r,
          vc: o,
          high: a,
          pressed: !!n?.pressed,
          iled: s,
          leds: {
            "led-red": s,
          },
          flows: {
            supply: s + (a ? (3 - o) / e.r : 0) + (i && n?.pressed ? 3 / 10000 : 0),
            led: s,
            charge: a ? (3 - o) / e.r : 0,
            pull: i && n?.pressed ? 3 / 10000 : 0,
          },
          label: {
            part: `c1`,
            text: formatVoltage(o),
          },
          chart: Li(n, [
            {
              y: Mi,
              label: `⅔: the pulse ends`,
            },
          ]),
        };
      },
      maths: (e, t) => `
          <p>Pressed, the button pulls the trigger below ⅓ of the supply: the output goes high and the discharge switch lets go, so the capacitor fills through R from 0 V. The pulse ends when it reaches ⅔. Filling from nothing to ⅔ of the way takes ln 3, or 1.1, time constants:</p>
          <div class="eq big">t = 1.1 × R × C</div>
          <div class="eq">t = 1.1 × ${formatResistance(e.r)} × ${e.uf} µF = <b>${Ui(t.t)}</b></div>
          ${hi(
            [`R`, `10 µF`, `47 µF`, `100 µF`],
            Gi.map((e) => [formatResistance(e), ...Ki.map((t) => Ui(e * 1.1 * t * 0.000001))]),
            Gi.indexOf(e.r),
          )}
          <p>The 10 kΩ holds the trigger high between presses (a pull-up, as in the Resistors lessons). Hold the button down for longer than the pulse and the output stays high until you let go: a trigger still held low wins.</p>
          <p>The 555 was designed by Hans Camenzind in 1971 and is still made by the billion. This one is the CMOS kind (TLC555), which runs on 3 V; the classic NE555 needs at least 4.5 V.</p>
          <p class="note">Compare it with the Capacitors lessons’ timed delay, where the LED faded out with the capacitor: here the 555’s comparators switch it off cleanly, at a moment set by R and C — the same every time, whatever the supply, since the ⅓ and ⅔ are shares of it.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.timer555({
          on: n,
          mode: `mono`,
          r1: formatResistance(e.r),
          c: `${e.uf} µF`,
          vc: n && formatVoltage(t.vc),
          high: t.high,
          pressed: t.pressed,
        }),
      callouts: [
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Press it once:<br />one pulse.`,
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
          icon: `clock`,
          title: `555 Timer`,
          body: `Times the pulse<br />with R and C.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `Capacitor`,
          body: `Fills to ⅔, then<br />is emptied.`,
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
          body: `Lit for the<br />pulse.`,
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
      id: `astable`,
      title: `Flasher and duty cycle`,
      cardTitle: `2. Flasher &<br />duty cycle`,
      thumb: `timer`,
      heading: `The 555 as a flasher`,
      lede: `Wire the 555 so that it starts itself again every time, and it never stops: the LED flashes on its own. While the LED is on, the capacitor fills; at two-thirds full the 555 switches the LED off and lets the capacitor empty; at one-third it switches the LED back on, and the capacitor fills again — over and over. R1, R2 and the capacitor set how long each part takes. The chart shows the capacitor’s voltage rising and falling between the two lines.`,
      features: [
        [`clock`, `It starts itself again: a flasher`],
        [`cap`, `The capacitor fills and empties, over and over`],
        [`resistor`, `R1, R2 and C set the timing`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `TLC555 timer`, `the CMOS 555, happy on 3 V`],
        [`resistor`, `R1 and R2`, `${formatResistance(e.r1)} and ${formatResistance(e.r2)}`],
        [`cap`, `Capacitor`, `${e.uf} µF electrolytic`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `on the output`],
        [`wire`, `Jumper wires`, `8`],
      ],
      params: [
        choiceParameter(
          `r1`,
          `r1`,
          `R1`,
          zi,
          1000,
          (e) =>
            `With R2 47 kΩ and 10 µF: on ${Ui(astableTiming(e, 47000, 10).th)}, off ${Ui(astableTiming(e, 47000, 10).tl)}.`,
        ),
        choiceParameter(
          `r2`,
          `r2`,
          `R2`,
          Bi,
          47000,
          (e) => `With R1 1 kΩ and 10 µF: about ${Wi(astableTiming(1000, e, 10).f)}.`,
        ),
        mr(Vi, 10, (e) => `With 1 kΩ and 47 kΩ: about ${Wi(astableTiming(1000, 47000, e).f)}.`),
      ],
      live: true,
      chart: true,
      initial: () => ({
        t: 0,
        vc: 0,
        high: true,
        hist: [[0, 0]],
        ghost: [[0, 3]],
        on: false,
        flashes: 0,
      }),
      step(e, t, n, { on: r }) {
        let i = t.uf * 0.000001;
        if (r && !e.on) {
          e.high = true;
          e.ghost.push([e.t, 3]);
        }
        e.on = r;
        if (r) {
          Fi(e, n, {
            tc: (t.r1 + t.r2) * i,
            td: t.r2 * i,
          });
        } else {
          if (e.high) {
            Pi(e, false);
          }
          e.vc *= Math.exp(-n / ((t.r1 + t.r2) * i));
          e.t += n;
        }
        Ii(e);
      },
      solve(e, t, n) {
        let r = astableTiming(e.r1, e.r2, e.uf);
        let i = !!n?.on;
        let a = i && !!n?.high;
        let o = n?.vc ?? 0;
        let s = a ? Ni : 0;
        return {
          ...r,
          vc: o,
          high: a,
          iled: s,
          leds: {
            "led-red": s,
          },
          flows: {
            supply: s + (i ? (a ? (3 - o) / (e.r1 + e.r2) : 3 / e.r1) : 0),
            led: s,
            charge: a ? (3 - o) / (e.r1 + e.r2) : 0,
            r1: i && !a ? 3 / e.r1 : 0,
            discharge: i && !a ? o / e.r2 : 0,
          },
          label: {
            part: `c1`,
            text: formatVoltage(o),
          },
          chart: Li(n, Ri, false),
        };
      },
      maths: (e, t) => `
          <p>While the output is high the capacitor fills through R1 and R2 together; while it is low it empties through R2 alone, into the discharge pin. Between ⅓ and ⅔ of the supply is half of what is left to go, either way: ln 2, or 0.693, time constants.</p>
          <div class="eq">on: t = 0.693 × (R1 + R2) × C = 0.693 × ${formatResistance(e.r1 + e.r2)} × ${e.uf} µF = <b>${Ui(t.th)}</b></div>
          <div class="eq">off: t = 0.693 × R2 × C = 0.693 × ${formatResistance(e.r2)} × ${e.uf} µF = <b>${Ui(t.tl)}</b></div>
          <div class="eq">f = 1 ÷ (on + off) = <b>${Wi(t.f)}</b></div>
          <p>The share of each cycle the output is high is its <i>duty cycle</i>:</p>
          <div class="eq big">duty = (R1 + R2) ÷ (R1 + 2 R2)</div>
          <div class="eq">duty = ${formatResistance(e.r1 + e.r2)} ÷ ${formatResistance(e.r1 + e.r2 * 2)} = <b>${Math.round(t.duty * 100)}%</b></div>
          <p>Always more than half: the capacitor fills through both resistors but empties through one. A small R1 with a big R2 comes close to 50%.</p>
          ${hi(
            [`R1`, `On`, `Off`, `Duty`],
            zi.map((t) => {
              let n = astableTiming(t, e.r2, e.uf);
              return [formatResistance(t), Ui(n.th), Ui(n.tl), `${Math.round(n.duty * 100)}%`];
            }),
            zi.indexOf(e.r1),
          )}
          <p class="note">The very first flash is longer: the capacitor starts empty, from 0 V, not ⅓.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.timer555({
          on: n,
          mode: `astable`,
          r1: formatResistance(e.r1),
          r2: formatResistance(e.r2),
          c: `${e.uf} µF`,
          vc: n && formatVoltage(t.vc),
          high: t.high,
        }),
      callouts: [
        {
          anchor: `part:u1`,
          icon: `clock`,
          title: `555 Timer`,
          body: `Switches the LED<br />on and off.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `Capacitor`,
          body: `Fills and empties<br />between ⅓ and ⅔.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r2`,
          icon: `resistor`,
          wide: true,
          title: `R2`,
          body: `Click it for another<br />value.`,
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
          body: `On while the<br />output is high.`,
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
      id: `tone`,
      title: `Tone generator`,
      cardTitle: `3. Tone<br />generator`,
      thumb: `tone`,
      heading: `A 555 tone generator`,
      lede: `Make the capacitor small and the 555 switches thousands of times a second: far too fast to see, but just right to hear. Its output drives a piezo buzzer, a thin disc that bends a little with each pulse and pushes on the air. Turn the knob to change R2 and the pitch follows. Switch on Play to hear it.`,
      features: [
        [`clock`, `A flasher thousands of times a second`],
        [`knob`, `The knob sets the pitch`],
        [`speaker`, `Switch on Play to hear it`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `TLC555 timer`, `the CMOS 555, happy on 3 V`],
        [`resistor`, `Resistors`, `1 kΩ (R1) and 1 kΩ`],
        [`knob`, `Potentiometer`, `10 kΩ: R2, with the 1 kΩ`],
        [`cap`, `Capacitor`, `100 nF ceramic`],
        [`speaker`, `Piezo buzzer`, `on the output`],
        [`wire`, `Jumper wires`, `8`],
      ],
      params: [
        {
          key: `pot`,
          part: `pot`,
          label: `Pitch knob`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 50,
          unit: `%`,
        },
        {
          key: `sound`,
          part: `buzzer`,
          also: [`circuit`],
          label: `Play the sound`,
          type: `toggle`,
          value: false,
        },
      ],
      chart: true,
      solve(e, t) {
        let n = Yi(e.pot);
        let r = Ji(e.pot);
        let i = !!t?.on;
        let a = xyChart(
          `Pitch against the knob`,
          {
            label: `knob`,
            unit: `%`,
            max: 100,
          },
          {
            label: `pitch`,
            unit: `kHz`,
            max: 5,
          },
          (e) => Yi(e) / 1000,
          [e.pot, n / 1000],
          {
            reading: `${Math.round(e.pot)}% → ${Wi(n)}`,
          },
        );
        let o = i ? 0.002 : 0;
        return {
          f: n,
          r2: r,
          freq: n,
          sound: !!e.sound,
          chart: a,
          flows: {
            supply: o + (i ? 3 / 2 / (1000 + r) : 0),
            out: o,
            timing: i ? 3 / 2 / (1000 + r) : 0,
          },
          label: {
            part: `buzzer`,
            text: Wi(n),
          },
        };
      },
      maths: (e, t) => `
          <p>The same flasher as before, with a 100 nF capacitor — 100 times smaller than 10 µF — and R2 made of 1 kΩ and the pot, now ${formatResistance(t.r2 - 1000)}:</p>
          <div class="eq big">f = 1.44 ÷ ((R1 + 2 R2) × C)</div>
          <div class="eq">f = 1.44 ÷ ((1 kΩ + 2 × ${formatResistance(t.r2)}) × 100 nF) = <b>${Wi(t.f)}</b></div>
          <p>${Qi(t.f) ? `That is near the note ${Qi(t.f)} on a piano.` : `That is higher than the top note on a piano, C8 (${Wi(Zi)}).`} Turned all the way down the pot is 10 kΩ and the tone is ${Wi(Yi(0))}; all the way up, ${Wi(Yi(100))}. People hear from about 20 Hz to 20 kHz, best between 1 and 5 kHz — where a piezo buzzer is loudest too.</p>
          <p class="note">The sound is a square wave, the 555’s output switching on and off — buzzy, not pure like a tuning fork. (1.44 is 1 ÷ 0.693: the on and off times added up.) The Play switch makes the same pitch with your computer.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.timer555({
          on: n,
          mode: `tone`,
          pot: formatResistance(t.r2 - 1000),
          f: n && Wi(t.f),
        }),
      callouts: [
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `Pitch Knob`,
          body: `Drag round it to<br />change the pitch.`,
          x: -505,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:buzzer`,
          icon: `speaker`,
          title: `Piezo Buzzer`,
          body: `Click it to hear<br />the tone.`,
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
          icon: `clock`,
          title: `555 Timer`,
          body: `Switching thousands<br />of times a second.`,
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
      id: `pwm`,
      title: `PWM dimmer`,
      cardTitle: `4. PWM<br />dimmer`,
      thumb: `pwm`,
      heading: `Dimming by switching: PWM`,
      lede: `A resistor dims an LED by turning power into heat. PWM — pulse-width modulation — dims it by switching it fully on and fully off, hundreds of times a second, too fast to see. Your eye averages the flashes, so the LED looks as bright as the share of the time it is on: the duty cycle. Here the knob steers the 555’s filling and emptying through two diodes, changing that share while the frequency stays the same.`,
      features: [
        [`knob`, `The knob sets the duty cycle`],
        [`diode`, `Two diodes split the pot in two`],
        [`led`, `The LED looks as bright as its share of on`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `TLC555 timer`, `the CMOS 555, happy on 3 V`],
        [`knob`, `Potentiometer`, `10 kΩ`],
        [`diode`, `1N4148 diodes`, `2`],
        [`resistor`, `Resistors`, `1 kΩ (R1), 220 Ω`],
        [`cap`, `Capacitor`, `100 nF ceramic`],
        [`led`, `Red LED`, `on the output`],
        [`wire`, `Jumper wires`, `9`],
      ],
      params: [
        {
          key: `pot`,
          part: `pot`,
          label: `Brightness knob`,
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
        let n = na(e.pot);
        let r = !!t?.on;
        let i = r ? n.duty * Ni : 0;
        let a = 0.004;
        let o = n.th + n.tl;
        let s = [];
        for (let e = -o * Math.ceil(a / o); e <= 0; e += o) {
          s.push([e, 3], [e + n.th, 3], [e + n.th, 0], [e + o, 0]);
        }
        let c = {
          points: r
            ? s.map(([e, t]) => [e + a, t])
            : [
                [0, 0],
                [a, 0],
              ],
          now: a,
          seconds: a,
          max: 3,
          unit: `V`,
          label: `The 555’s output`,
          marks: r
            ? [
                {
                  y: n.duty * 3,
                  label: `average: ${formatVoltage(n.duty * 3)}`,
                },
              ]
            : [],
        };
        return {
          ...n,
          iled: i,
          chart: c,
          leds: {
            "led-red": i,
          },
          flows: {
            led: i,
            supply: i + (r ? 3 / 2 / 11000 : 0),
            timing: r ? 3 / 2 / 11000 : 0,
          },
          label: {
            part: `led-red`,
            text: `${Math.round(n.duty * 100)}% on`,
          },
        };
      },
      maths: (e, t) => `
          <p>The pot’s wiper is joined to the discharge pin. While the output is high the capacitor fills through R1, the pot’s left side (${formatResistance(1000 + t.ra)} in all) and one diode; while it is low it empties through the other diode and the pot’s right side (${formatResistance(t.rb)}) into the discharge pin. Each takes the same number of time constants, so</p>
          <div class="eq big">duty = (R1 + left) ÷ (R1 + whole pot)</div>
          <div class="eq">duty = ${formatResistance(1000 + t.ra)} ÷ 11 kΩ = <b>${Math.round(t.duty * 100)}%</b></div>
          <p>The two sides always add up to the whole pot, so the frequency stays the same wherever the knob is:</p>
          <div class="eq">f = <b>${Wi(t.f)}</b></div>
          <p>The LED gets ${formatCurrent(Ni)} while the output is on, so on average</p>
          <div class="eq">I = ${Math.round(t.duty * 100)}% × ${formatCurrent(Ni)} = <b>${formatCurrent(t.duty * Ni)}</b></div>
          <p class="note">Little power is wasted: while the output is on, its switch drops almost nothing; while it is off, nothing flows. That is why PWM controls LED lamps, phone screens and motor speeds. Faster than about 100 times a second, the eye can’t see the flicker. (The diodes’ 0.7 V each means the capacitor fills towards 2.3 V and empties towards 0.7 V: slower, but the same for both, so the share is still set by the pot.)</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.timer555({
          on: n,
          mode: `pwm`,
          duty: n && `${Math.round(t.duty * 100)}% on`,
          lit: n && t.iled > 0.0002,
        }),
      callouts: [
        {
          anchor: `part:pot`,
          icon: `knob`,
          title: `Brightness Knob`,
          body: `Sets the share of<br />the time it is on.`,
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
          body: `Flashing too fast<br />to see.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:d1`,
          icon: `diode`,
          wide: true,
          title: `Diodes`,
          body: `Fill through one side,<br />empty through the other.`,
          x: -160,
          y: -372,
          w: 270,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
      ],
    },
  ],
};
