import { schematicRenderers } from "../../circuits/schematics/index.js";
import {
  ambientLightLevel,
  diodeCurrent,
  formatCapacitance,
  formatCurrent,
  formatResistance,
  formatVoltage,
  joinDigits,
  picoFarads,
} from "../../electronics.js";
import {
  $n,
  Br,
  Do,
  Jn,
  Jr,
  Kr,
  Lr,
  Qn,
  RED_LED_FORWARD_VOLTAGE,
  RED_LED_HEADROOM,
  Rr,
  Ur,
  Vr,
  Wr,
  Xr,
  Yn,
  Yr,
  Zn,
  appendVoltageHistory,
  ar,
  choiceParameter,
  cr,
  dr,
  er,
  formatOneDecimal,
  formatSignedVoltage,
  fr,
  hi,
  ir,
  lr,
  mr,
  nr,
  or,
  pr,
  qr,
  rr,
  solveFlasher,
  sr,
  tr,
  ur,
  vr,
  yr,
  zr,
} from "../models.js";

export const capacitorsCourse = {
  id: `capacitors`,
  title: `Capacitors`,
  icon: `cap`,
  blurb: `Store charge and let it go again: a water tank to picture it, filling up, holding on, emptying, in series and parallel, smoothing, a timer, reading their values, and two LEDs that flash in turn.`,
  experiments: [
    {
      id: `cap-tank`,
      title: `Like a water tank`,
      cardTitle: `1. Like a<br />water tank`,
      thumb: `tank`,
      heading: `A capacitor is like a water tank`,
      lede: `Before the electronics, a picture with water. A supply tank on legs is kept full, like a battery holding its voltage. Open the tap and water flows down through a narrow pipe into a glass tank. It fills quickly at first, then slower and slower, and stops when its water is as high as the supply’s — exactly how a capacitor fills through a resistor.`,
      features: [
        [`flow`, `Open the tap and watch it fill`],
        [`cap`, `A wider tank holds more: more capacitance`],
        [`resistor`, `A narrower pipe fills it slower: more resistance`],
      ],
      components: (e) => [
        [`battery`, `Supply tank`, `kept full: 30 cm of water, the “3 V”`],
        [`switch`, `Tap`, `the switch`],
        [`resistor`, `${rr[e.pipe]} pipe`, `the resistor`],
        [`cap`, `${nr[e.tank]} glass tank`, `the capacitor`],
        [`button`, `Drain`, `the push button that empties it`],
      ],
      params: [
        {
          key: `tank`,
          part: `tank`,
          label: `Tank`,
          type: `choice`,
          value: `medium`,
          options: [
            {
              value: `small`,
              label: `Small`,
              note: `Fills to the top quickly: little capacitance.`,
            },
            {
              value: `medium`,
              label: `Medium`,
              note: `About twice the water for the same height.`,
            },
            {
              value: `large`,
              label: `Large`,
              note: `Holds the most, so takes longest to fill: lots of capacitance.`,
            },
          ],
        },
        {
          key: `pipe`,
          part: `pipe`,
          label: `Pipe`,
          type: `choice`,
          value: `medium`,
          options: [
            {
              value: `narrow`,
              label: `Narrow`,
              note: `Holds the flow back hard: like a big resistor.`,
            },
            {
              value: `medium`,
              label: `Medium`,
              note: `In between.`,
            },
            {
              value: `wide`,
              label: `Wide`,
              note: `Lets the water rush in: like a small resistor.`,
            },
          ],
        },
      ],
      powerWords: {
        name: `Tap`,
        on: `open`,
        off: `shut`,
        ask: `open the tap`,
      },
      live: true,
      chart: true,
      initial: () => ({
        vc: 0,
        t: 0,
        hist: [[0, 0]],
        on: false,
        pressed: false,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        let a = Qn[t.tank] * 0.000001;
        e.on = r;
        e.pressed = i;
        if (r) {
          e.vc = 3 + (e.vc - 3) * Math.exp(-n / ($n[t.pipe] * a));
        }
        if (i) {
          e.vc *= Math.exp(-n / (er * a));
        }
        appendVoltageHistory(e, n);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = $n[e.pipe];
        let a = n?.on ? (3 - r) / i : 0;
        let o = n?.pressed ? r / er : 0;
        return {
          vc: r,
          cm: r * tr,
          flow: a,
          tau: i * Qn[e.tank] * 0.000001,
          level: r / 3,
          open: !!n?.on,
          flows: {
            main: a,
            button: o,
          },
          label: {
            part: `tank`,
            text: `${(r * tr).toFixed(1)} cm`,
          },
          chart: {
            points: (n?.hist ?? []).map(([e, t]) => [e, t * tr]),
            now: n?.t ?? 0,
            seconds: Yn,
            max: tr * 3,
            unit: `cm`,
            label: `Water in the tank`,
            marks: [
              {
                y: tr * 3 * 0.632,
                label: `63% · after one τ`,
              },
            ],
          },
        };
      },
      maths: (e, t) => `
          <p>Every part has an electrical twin:</p>
          ${hi(
            [`Water`, `Electricity`],
            [
              [`the supply’s height of water`, `the battery’s voltage`],
              [`the height of water in the tank`, `the capacitor’s voltage`],
              [`how much water is in the tank`, `the charge it holds`],
              [`the flow along the pipe`, `the current`],
              [`the narrow pipe`, `the resistor`],
              [`a wider tank`, `more capacitance`],
              [`the tap`, `the switch`],
              [`the drain`, `the push button that empties it`],
            ],
            -1,
          )}
          <p>The water is pushed along by the <i>difference</i> between the two heights: ${(tr * 3).toFixed(0)} cm in the supply, ${t.cm.toFixed(1)} cm in the tank now. As the tank fills, the difference shrinks, so the flow slows — which is why the level creeps up more and more slowly and never quite reaches the supply’s. A capacitor’s current falls off the same way as its voltage catches up with the battery’s.</p>
          <p>How long it takes depends on both the pipe and the tank: a narrower pipe lets less through, a wider tank needs more water for each centimetre. In a circuit that is the time constant,</p>
          <div class="eq big">τ = R × C</div>
          <p>Here that works out at about <b>${t.tau.toFixed(1)} s</b>: after one τ the tank is 63% full (${(tr * 3 * 0.632).toFixed(0)} cm), after five as good as full.</p>
          <p class="note">Water is only a picture: a capacitor doesn’t hold any extra electrons overall. Charge piles up on one plate and leaves the other, which is why there are two wires — but the way it fills and empties is just the same.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.tankCircuit({
          on: n,
          pipe: `${rr[e.pipe].toLowerCase()} pipe`,
          tank: `${nr[e.tank].toLowerCase()} tank`,
          level: `${t.cm.toFixed(1)} cm`,
          flowing: n && t.flow > 0.000001,
          pressed: t.flows.button > 0,
        }),
      callouts: [
        {
          anchor: `part:supply`,
          icon: `battery`,
          title: `Supply Tank`,
          body: `Kept full, like<br />a battery.`,
          x: -505,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:battery`,
          icon: `switch`,
          title: `Tap`,
          body: `Click it to open<br />or shut it.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:pipe`,
          icon: `resistor`,
          title: `Narrow Pipe`,
          body: `Holds the flow<br />back: a resistor.`,
          x: -160,
          y: 0,
          w: 238,
          side: `top`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:tank`,
          icon: `cap`,
          title: `Glass Tank`,
          body: `Fills like<br />a capacitor.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Drain`,
          body: `Hold it to<br />empty the tank.`,
          x: 210,
          y: 0,
          w: 238,
          side: `top`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `cap-charge`,
      title: `Charge it up`,
      cardTitle: `2. Charge<br />it up`,
      thumb: `cap`,
      heading: `A capacitor stores charge`,
      lede: `A capacitor is two metal plates with a thin insulator between them. Connect it to a power supply and charge piles up on the plates until its voltage matches the supply’s. Then it holds that charge, even with the power switched off.`,
      features: [
        [`cap`, `It fills until it matches the supply`],
        [`resistor`, `The resistor sets how fast it fills`],
        [`button`, `Hold the button down to empty it`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Resistor`, formatResistance(e.ohms)],
        [`cap`, `Capacitor`, `${e.uf} µF electrolytic`],
        [`button`, `Push button`, `empties the capacitor`],
        [`wire`, `Jumper wires`, `4`],
      ],
      params: [
        choiceParameter(
          `ohms`,
          `r1`,
          `Resistance`,
          [1000, 4700, 47000],
          4700,
          (e) => `Fills in about ${(e * 5 * 0.00047).toFixed(0)} s with 470 µF.`,
        ),
        mr(
          [100, 470, 2200],
          470,
          (e) => `Holds ${formatCapacitance(e * 0.000001 * 3).replace(`F`, `C`)} at 3 V.`,
        ),
      ],
      live: true,
      chart: true,
      initial: () => ({
        vc: 0,
        t: 0,
        hist: [[0, 0]],
        on: false,
        pressed: false,
        empty: true,
        filledWith: null,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        let a = t.uf * 0.000001;
        e.on = r;
        e.pressed = i;
        if (r) {
          e.vc = 3 + (e.vc - 3) * Math.exp(-n / (t.ohms * a));
        }
        if (i) {
          e.vc *= Math.exp(-n / (Jn * a));
        }
        if (e.vc < 0.1) {
          e.empty = true;
        } else if (e.empty && e.vc > 0.5) {
          e.empty = false;
          e.filledWith = t.ohms;
        }
        appendVoltageHistory(e, n);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = n?.on ? (3 - r) / e.ohms : 0;
        let a = n?.pressed ? r / Jn : 0;
        return {
          vc: r,
          amps: i,
          tau: e.ohms * e.uf * 0.000001,
          flows: {
            main: i,
            button: a,
          },
          label: {
            part: `c1`,
            text: formatVoltage(r),
          },
          chart: Zn(n, [
            {
              y: 1.896,
              label: `63% · after one τ`,
            },
          ]),
        };
      },
      maths: (e, t) => `
          <p>How quickly it fills depends on the resistor and the capacitor together, the <i>time constant</i>:</p>
          <div class="eq big">τ = R × C</div>
          <div class="eq">τ = ${formatResistance(e.ohms)} × ${e.uf} µF = <b>${t.tau.toFixed(+(t.tau < 10))} s</b></div>
          <p>After one τ it is 63% full (${formatVoltage(1.896)}); after five it is as good as full. The current is biggest at the start and shrinks as it fills:</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${3 - t.vc < 0.01 ? `${t.vc.toFixed(4)} V` : formatVoltage(t.vc)}) ÷ ${formatResistance(e.ohms)} = <b>${formatCurrent((3 - t.vc) / e.ohms)}</b></div>
          <p>The charge it holds now:</p>
          <div class="eq">Q = C × V = ${e.uf} µF × ${formatVoltage(t.vc)} = <b>${(e.uf * t.vc).toFixed(0)} µC</b></div>
          <p class="note">A real electrolytic isn’t a perfect insulator inside: left charged, it slowly leaks its charge away, over minutes to hours. Big capacitors can hold a charge for a while, which is why the insides of mains equipment can still be dangerous after it is unplugged.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.rc({
          on: n,
          r: formatResistance(e.ohms),
          c: `${e.uf} µF`,
          vc: formatVoltage(t.vc),
          current: n && formatCurrent(t.amps),
          pressed: t.flows.button > 0,
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `Switch it on to fill<br />the capacitor up.`,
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
          body: `Its voltage climbs<br />as it fills.`,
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
          body: `Hold it down to<br />empty the capacitor.`,
          x: 210,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `Resistor`,
          body: `Bigger, and it<br />fills more slowly.`,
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
      id: `cap-fade`,
      title: `Fading light`,
      cardTitle: `3. Fading<br />light`,
      thumb: `capled`,
      heading: `A capacitor as a tiny battery`,
      lede: `With the power on, the capacitor fills up right beside the LED. Switch the power off and the capacitor takes over, pushing its charge through the LED, which fades as the capacitor empties.`,
      features: [
        [`cap`, `It keeps the LED going for a moment`],
        [`led`, `The LED fades as it empties`],
        [`bolt`, `Bigger capacitor, longer glow`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`cap`, `Capacitor`, `${e.uf} µF electrolytic`],
        [`resistor`, `Resistor`, `470 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        mr(
          [100, 470, 2200],
          470,
          (e) =>
            ({
              100: `Gone in a fifth of a second.`,
              470: `Fades out over about a second.`,
              2200: `A slow fade, about five seconds.`,
            })[e],
        ),
      ],
      live: true,
      chart: true,
      initial: () => ({
        vc: 0,
        t: 0,
        hist: [[0, 0]],
        on: false,
        offAt: null,
      }),
      step(e, t, n, { on: r }) {
        let i = t.uf * 0.000001;
        if (e.on && !r) {
          e.offAt = t.uf;
        }
        e.on = r;
        if (r) {
          e.vc = 3;
        } else {
          for (let t = n; t > 0; t -= 0.002) {
            e.vc = Math.max(
              0,
              e.vc - (diodeCurrent(e.vc, 470, RED_LED_FORWARD_VOLTAGE) * Math.min(t, 0.002)) / i,
            );
          }
        }
        appendVoltageHistory(e, n);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = diodeCurrent(r, 470, RED_LED_FORWARD_VOLTAGE);
        let a = !!n?.on;
        return {
          vc: r,
          led: i,
          on: a,
          leds: {
            "led-red": i,
          },
          flows: {
            battery: a ? i : 0,
            cap: a ? 0 : -i,
            led: i,
          },
          label: {
            part: `c1`,
            text: formatVoltage(r),
          },
          chart: Zn(n),
        };
      },
      maths: (e, t) => `
          <p>Full, the capacitor holds:</p>
          <div class="eq">Q = C × V = ${e.uf} µF × ${formatOneDecimal(3)} V = <b>${(e.uf * 3).toFixed(0)} µC</b></div>
          <p>With the power off, the LED and its 470 Ω drain that charge. The LED goes out once the capacitor drops to about ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V, so only the top volt or so is used. How fast depends on</p>
          <div class="eq">τ = R × C = 470 Ω × ${e.uf} µF = <b>${(e.uf * 470 * 0.000001).toFixed(2)} s</b></div>
          <p class="note">Ten times the capacitance, ten times the glow.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.capLed({
          on: n,
          c: `${e.uf} µF`,
          vc: formatVoltage(t.vc),
          lit: t.led > 0.0002,
          current: t.led > 0.0002 && formatCurrent(t.led),
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `Switch it off and<br />watch the LED.`,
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
          body: `Click it to try a<br />bigger or smaller one.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Runs on the capacitor<br />once the power’s off.`,
          x: 210,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `cap-flash`,
      title: `Only while charging`,
      cardTitle: `4. Only while<br />charging`,
      thumb: `capflash`,
      heading: `Current only while it charges`,
      lede: `Put a capacitor in line with an LED and current flows only while the capacitor is filling: the LED flashes and goes out. Once it is charged, no more current gets through — until you empty it again.`,
      features: [
        [`cap`, `A charged capacitor blocks steady current`],
        [`led`, `The LED flashes while it fills`],
        [`button`, `Hold the button to empty it`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`cap`, `Capacitor`, `${e.uf} µF electrolytic`],
        [`button`, `Push button`, `empties the capacitor`],
        [`wire`, `Jumper wires`, `5`],
      ],
      params: [
        mr(
          [470, 2200],
          2200,
          (e) =>
            ({
              470: `A quick flash, under half a second.`,
              2200: `A longer flash, a second or two.`,
            })[e],
        ),
      ],
      live: true,
      chart: true,
      initial: () => ({
        vc: 0,
        t: 0,
        hist: [[0, 0]],
        on: false,
        pressed: false,
        ons: 0,
        flashes: 0,
        lit: false,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        let a = t.uf * 0.000001;
        if (r && !e.on) {
          e.ons++;
        }
        e.on = r;
        e.pressed = i;
        for (let t = n; t > 0; t -= 0.002) {
          let n = Math.min(t, 0.002);
          if (r) {
            e.vc += (diodeCurrent(3 - e.vc, 220, RED_LED_FORWARD_VOLTAGE) * n) / a;
          }
          if (i) {
            e.vc *= Math.exp(-n / (Jn * a));
          }
        }
        let o = r && diodeCurrent(3 - e.vc, 220, RED_LED_FORWARD_VOLTAGE) > 0.001;
        if (o && !e.lit) {
          e.flashes++;
        }
        e.lit = o;
        appendVoltageHistory(e, n);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = n?.on ? diodeCurrent(3 - r, 220, RED_LED_FORWARD_VOLTAGE) : 0;
        return {
          vc: r,
          amps: i,
          on: !!n?.on,
          start: diodeCurrent(3 - r, 220, RED_LED_FORWARD_VOLTAGE),
          leds: {
            "led-red": i,
          },
          flows: {
            main: i,
            button: n?.pressed ? r / Jn : 0,
          },
          label: {
            part: `c1`,
            text: formatVoltage(r),
          },
          chart: Zn(n),
        };
      },
      maths: (e, t) => `
          <p>The capacitor fills until it holds the supply’s voltage, less what the LED needs:</p>
          <div class="eq">V<sub>C</sub> → ${formatOneDecimal(3)} V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V = <b>${formatOneDecimal(RED_LED_HEADROOM)} V</b></div>
          ${
            t.vc < RED_LED_HEADROOM - 0.02
              ? `<p>After that nothing is left to push current through the LED, so it stays dark. While it fills, the current is</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V − ${formatVoltage(t.vc)}) ÷ 220 Ω = <b>${formatCurrent(t.on ? t.amps : t.start)}</b></div>${t.on ? `` : `<p>The power is off now, so nothing flows yet: that is the current it will start with when you switch it on.</p>`}`
              : t.on
                ? `<p>It is there: the capacitor has ${formatVoltage(t.vc)}, so the LED and resistor have nothing left to push current with, and the LED is dark. (The capacitor creeps a little past ${formatOneDecimal(RED_LED_HEADROOM)} V: an LED’s voltage isn’t a sharp edge, and a trickle — ${formatCurrent(t.amps)} now — still gets through, far too little to see.)</p>`
                : `<p>The power is off, and the capacitor still holds ${formatVoltage(t.vc)}. Hold the button down to empty it, then switch the power on to see the flash again.</p>`
          }
          <p class="note">This is why capacitors block steady (DC) current but pass changes — the basis of filters and timers.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: `220 Ω`,
            },
            {
              kind: `cap`,
              label: `${e.uf} µF · ${formatVoltage(t.vc)}`,
              bypass: true,
              pressed: t.flows.button > 0,
            },
          ],
          led: {
            lit: t.amps > 0.0002,
          },
          current: t.amps > 0.0002 && formatCurrent(t.amps),
        }),
      callouts: [
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `LED`,
          body: `Flashes while the<br />capacitor fills.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `Capacitor`,
          body: `In line with the LED:<br />full, it blocks.`,
          x: 210,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down to<br />empty the capacitor.`,
          x: -505,
          y: 0,
          w: 250,
          side: `right`,
          at: 50,
          leg: 36,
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
      id: `cap-pair`,
      title: `In series & parallel`,
      cardTitle: `5. Series &<br />parallel`,
      thumb: `cappair`,
      heading: `Two capacitors: series and parallel`,
      lede: `Side by side — in parallel — two capacitors act like one bigger one: their capacitances add, so together they hold more and take longer to fill. One after the other — in series — they act like a smaller one: two the same make half the capacitance, and fill twice as fast. It is the opposite of resistors.`,
      features: [
        [`parallel`, `Parallel: the capacitances add`],
        [`series`, `Series: smaller than either one`],
        [`wave`, `The chart shows how fast they fill`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Resistor`, formatResistance(ar)],
        [
          `cap`,
          e.pair === `one` ? `Capacitor` : `Capacitors`,
          e.pair === `one` ? `${ir} µF electrolytic` : `2 × ${ir} µF electrolytic`,
        ],
        [`button`, `Push button`, `empties them`],
        [`wire`, `Jumper wires`, e.pair === `series` ? `5` : `4`],
      ],
      params: [
        {
          key: `pair`,
          part: `c1`,
          also: [`c2`],
          label: `Capacitors`,
          type: `choice`,
          value: `parallel`,
          options: [
            {
              value: `one`,
              label: `One`,
              note: `${ir} µF on its own: τ = 4.7 kΩ × ${ir} µF ≈ ${((ar * ir) / 1000000).toFixed(1)} s.`,
            },
            {
              value: `series`,
              label: `Two in series`,
              note: `Together ${ir / 2} µF: they fill twice as fast.`,
            },
            {
              value: `parallel`,
              label: `Two in parallel`,
              note: `Together ${ir * 2} µF: they take twice as long.`,
            },
          ],
        },
      ],
      live: true,
      chart: true,
      initial: () => ({
        vc: 0,
        t: 0,
        hist: [[0, 0]],
        on: false,
        pressed: false,
        pair: null,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        if (e.pair !== t.pair) {
          e.pair = t.pair;
          e.vc = 0;
          e.hist.push([e.t, 0]);
        }
        let a = or(t.pair) * 0.000001;
        e.on = r;
        e.pressed = i;
        if (r) {
          e.vc = 3 + (e.vc - 3) * Math.exp(-n / (ar * a));
        }
        if (i) {
          e.vc *= Math.exp(-n / (Jn * a));
        }
        appendVoltageHistory(e, n);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = or(e.pair);
        let a = n?.on ? (3 - r) / ar : 0;
        let o = n?.pressed ? r / Jn : 0;
        let s = e.pair === `series` ? r / 2 : r;
        let c = e.pair === `parallel` ? 0.5 : 1;
        return {
          vc: r,
          each: s,
          uf: i,
          amps: a,
          tau: ar * i * 0.000001,
          flows: {
            main: a,
            a: a * c,
            b: a * c,
            button: o,
            ba: o * c,
            bb: o * c,
          },
          label: {
            part: `c1`,
            text: e.pair === `series` ? `${s.toFixed(2)} V + ${s.toFixed(2)} V` : formatVoltage(r),
          },
          chart: {
            ...Zn(n, [
              {
                y: 1.896,
                label: `63% · after one τ`,
              },
            ]),
            label: `Voltage across the capacitors`,
          },
        };
      },
      maths: (e, t) => {
        let n = ir;
        return `${
          {
            one: `<p>One ${n} µF capacitor on its own:</p><div class="eq">C = <b>${n} µF</b></div>`,
            series: `<p>In series the capacitances combine like resistors in parallel:</p><div class="eq big">1 ÷ C = 1 ÷ C₁ + 1 ÷ C₂</div><div class="eq">1 ÷ C = 1 ÷ ${n} µF + 1 ÷ ${n} µF, so C = <b>${n / 2} µF</b></div><p>The same charge flows onto both, so two the same share the voltage: each has <b>${formatVoltage(t.each)}</b> now, half of the total.</p>`,
            parallel: `<p>In parallel the capacitances simply add, like making the plates bigger:</p><div class="eq big">C = C₁ + C₂</div><div class="eq">C = ${n} µF + ${n} µF = <b>${n * 2} µF</b></div><p>Both have the same voltage across them; the charging current splits between them, ${formatCurrent(t.amps / 2)} each now.</p>`,
          }[e.pair]
        }
          <p>With the ${formatResistance(ar)} resistor, the time constant is</p>
          <div class="eq">τ = R × C = ${formatResistance(ar)} × ${t.uf} µF = <b>${t.tau.toFixed(2)} s</b></div>
          <p>so ${e.pair === `series` || e.pair === `parallel` ? `they are` : `it is`} as good as full after about five τ: ${(t.tau * 5).toFixed(0)} s.</p>
          <p class="note">Resistors do it the other way round: in series they add, in parallel they make less. That is because a capacitor’s value comes from the area of its plates (parallel: more area) and the gap between them (series: a wider gap).</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.capPair({
          on: n,
          pair: e.pair,
          r: formatResistance(ar),
          c: `${ir} µF`,
          each: formatVoltage(t.each),
          current: n && formatCurrent(t.amps),
          pressed: t.flows.button > 0,
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `battery`,
          title: `Power Supply`,
          body: `Switch it on to fill<br />the capacitors up.`,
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
          title: `Capacitors`,
          body: `Click one to wire them<br />in series or parallel.`,
          x: -160,
          y: -372,
          w: 260,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Hold it down to<br />empty them.`,
          x: 210,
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
      id: `cap-smooth`,
      title: `Smoothing`,
      cardTitle: `6. Smoothing<br />AC to DC`,
      thumb: `smooth`,
      heading: `Smoothing: from AC to steady DC`,
      lede: `A diode lets an AC supply through one way only: what comes out is DC, but in bumps — on for half of each cycle, off for the other half. A capacitor across the output fills up at the top of each bump and keeps the current going in between. A bigger one sags less between bumps: the ripple gets smaller, and the LED shines steadily.`,
      features: [
        [`wave`, `The chart: bumps, and how much the capacitor fills in`],
        [`cap`, `Click the capacitor to change its size`],
        [`diode`, `The diode lets only one way through`],
      ],
      components: (e) => [
        [`battery`, `AC adapter`, `6 V peak, 50 Hz`],
        [`diode`, `1N4001 diode`, `lets the current one way`],
        ...(e.smooth ? [[`cap`, `Capacitor`, `${e.smooth} µF electrolytic`]] : []),
        [`resistor`, `Resistor`, formatResistance(ur)],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, e.smooth ? `3` : `2`],
      ],
      params: [
        {
          key: `smooth`,
          part: `circuit`,
          also: [`c1`],
          label: `Smoothing capacitor`,
          type: `choice`,
          value: 470,
          options: [
            {
              value: 0,
              label: `None`,
              note: `Only the bumps: the LED is dark for more than half of each cycle.`,
            },
            {
              value: 100,
              label: `100 µF`,
              note: `It sags well over a volt between bumps.`,
            },
            {
              value: 470,
              label: `470 µF`,
              note: `A ripple of about a third of a volt.`,
            },
            {
              value: 2200,
              label: `2200 µF`,
              note: `Hardly any ripple: nearly steady DC.`,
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
              note: `Two cycles a second, slow enough to watch the LED.`,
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
      watch: (e) => e.vc,
      initial: () => ({
        t: 0,
        vc: 0,
        il: 0,
        id: 0,
        seen: 0,
        hist: [],
        raw: [],
        last: -1,
        smooth: null,
      }),
      step(e, t, n, { on: r }) {
        let i = t.smooth * 0.000001;
        if (e.smooth !== t.smooth) {
          e.smooth = t.smooth;
          e.vc = 0;
        }
        let a = n * (t.speed === `real` ? 1 : 1 / lr);
        let o = 0;
        let s = 0;
        let c = 0;
        for (let t = a; t > 1e-9; t -= 0.00005) {
          let n = Math.min(t, 0.00005);
          e.t += n;
          let a = r ? pr(e.t) : 0;
          let l = Math.max(0, a - ambientLightLevel);
          if (i) {
            s = Math.max(0, (l - e.vc) / dr);
            c = diodeCurrent(e.vc, ur, RED_LED_FORWARD_VOLTAGE);
            e.vc = Math.max(0, e.vc + ((s - c) * n) / i);
          } else {
            e.vc = l;
            c = diodeCurrent(l, ur, RED_LED_FORWARD_VOLTAGE);
            s = c;
          }
          o += c * n;
          if (e.t - e.last >= 0.0002) {
            e.last = e.t;
            e.hist.push([e.t, e.vc]);
            e.raw.push([e.t, l]);
          }
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - fr - 0.005) {
          e.hist.shift();
        }
        while (e.raw.length > 2 && e.raw[0][0] < e.t - fr - 0.005) {
          e.raw.shift();
        }
        e.id = s;
        e.il = c;
        let l = a > 0 ? o / a : c;
        e.seen += (l - e.seen) * (1 - Math.exp(-n / Do));
      },
      solve(e, t, n) {
        let r = !!t?.on;
        let i = n?.t ?? 0;
        let a = (n?.hist ?? []).filter(([e]) => e >= i - 1 / cr).map((e) => e[1]);
        let o = a.length ? Math.max(...a) - Math.min(...a) : 0;
        let s = e.speed === `real`;
        return {
          vc: n?.vc ?? 0,
          ripple: o,
          led: n?.seen ?? 0,
          leds: {
            "led-red": n?.seen ?? 0,
          },
          flows: s
            ? {
                main: n?.seen ?? 0,
                cap: 0,
                led: n?.seen ?? 0,
              }
            : {
                main: n?.id ?? 0,
                cap: (n?.id ?? 0) - (n?.il ?? 0),
                led: n?.il ?? 0,
              },
          label: {
            part: e.smooth ? `c1` : `led-red`,
            text: r ? (e.smooth ? `ripple ${o.toFixed(2)} V` : `bumps only`) : `off`,
          },
          chart: {
            points: n?.hist ?? [],
            ghost: n?.raw ?? [],
            now: i,
            seconds: fr,
            max: sr,
            unit: `V`,
            label: s ? `Output voltage` : `Output · 25 × slower`,
            marks: [
              {
                y: RED_LED_FORWARD_VOLTAGE,
                label: `the LED needs ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`,
              },
            ],
          },
        };
      },
      maths: (e, t) => {
        let n = diodeCurrent(sr - ambientLightLevel, ur, RED_LED_FORWARD_VOLTAGE);
        let r = e.smooth ? n / (cr * e.smooth * 0.000001) : 0;
        return `
          <p>The adapter swings to ${sr} V and back, ${cr} times a second. The diode only conducts while the wave is more than ${formatOneDecimal(ambientLightLevel)} V above what is after it, so at best the output reaches</p>
          <div class="eq">${sr} V − ${formatOneDecimal(ambientLightLevel)} V = <b>${formatOneDecimal(sr - ambientLightLevel)} V</b></div>
          <p>and the LED and ${formatResistance(ur)} take about ${formatCurrent(n)} at that.</p>
          ${
            e.smooth
              ? `<p>Between peaks (one every ${1000 / cr} ms) only the capacitor feeds them, and it sags by about</p>
          <div class="eq">ΔV ≈ I ÷ (f × C) = ${formatCurrent(n)} ÷ (${cr} Hz × ${e.smooth} µF) ≈ <b>${r.toFixed(2)} V</b></div>
          <p>The chart measures <b>${t.ripple.toFixed(2)} V</b> from top to bottom. Ten times the capacitance, a tenth of the ripple.</p>`
              : `<p>With no capacitor the output is just the bumps: zero for the whole negative half, and below the LED’s ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V for a good part of the rest. The LED is lit for only about a third of each cycle — at real speed your eye sees a dimmer, steady glow.</p>`
          }
          <p class="note">Mains power supplies work the same way, usually with four diodes (a bridge) so both halves of the wave are used and the bumps come twice as often — halving the ripple for the same capacitor. A regulator after the capacitor then irons out what is left. (Most chargers now are switch-mode supplies, which chop the current thousands of times a second to save weight — but there is still a rectifier and a smoothing capacitor inside.)</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.smoothing({
          on: n,
          c: e.smooth ? `${e.smooth} µF` : ``,
          ripple: n && e.smooth ? `ripple ${t.ripple.toFixed(2)} V` : ``,
          lit: n && t.led > 0.0002,
        }),
      callouts: [
        {
          anchor: `part:battery`,
          icon: `wave`,
          title: `AC Adapter`,
          body: `6 V peaks, 50 times<br />a second. Click to switch on.`,
          x: -505,
          y: -372,
          w: 260,
          side: `bottom`,
          at: 90,
          leg: 40,
          ring: true,
        },
        {
          anchor: `part:d1`,
          icon: `diode`,
          title: `Diode`,
          body: `Lets the current<br />through one way.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `Capacitor`,
          body: `Fills at each peak,<br />feeds the LED between.`,
          x: 210,
          y: -372,
          w: 260,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `cap-delay`,
      title: `Timed delay`,
      cardTitle: `7. Timed<br />delay`,
      thumb: `delay`,
      heading: `A light that switches itself off`,
      lede: `Like a stair light on a timer: press the button and the capacitor fills in an instant. Let go and the capacitor keeps a transistor switched on as it slowly empties through a 10 kΩ resistor — so the LED stays lit for a while, then fades out. A bigger capacitor lasts longer.`,
      features: [
        [`button`, `Press the button, then let go`],
        [`cap`, `The capacitor empties into the base`],
        [`wave`, `The chart shows it running down`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`button`, `Push button`, `fills the capacitor`],
        [`cap`, `Capacitor`, `${e.uf} µF electrolytic`],
        [`resistor`, `Resistors`, `10 kΩ · to the base, 33 kΩ · base to emitter, 220 Ω · for the LED`],
        [`npn`, `BC547 transistor`, `the switch`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        mr(
          [100, 220, 470],
          220,
          (e) =>
            `Stays fully on for about ${Ur(e).hold.toFixed(0)} s after you let go, out after ${Ur(e).out.toFixed(0)} s.`,
        ),
      ],
      live: true,
      chart: true,
      initial: () => ({
        vc: 0,
        t: 0,
        hist: [[0, 0]],
        on: false,
        pressed: false,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        let a = t.uf * 0.000001;
        e.on = r;
        e.pressed = !!r && !!i;
        for (let t = n; t > 1e-9; t -= 0.002) {
          let n = Math.min(t, 0.002);
          if (e.pressed) {
            e.vc = 3 + (e.vc - 3) * Math.exp(-n / (Jn * a));
          }
          e.vc = Math.max(0, e.vc - (Vr(e.vc).iin * n) / a);
        }
        appendVoltageHistory(e, n, zr);
      },
      solve(e, t, n) {
        let r = n?.vc ?? 0;
        let i = !!n?.on;
        let { ib: a, iin: o, vb: s } = Vr(r);
        let c = i ? Math.min(vr * a, Br) : 0;
        let l = c >= Br * 0.999;
        let u = Wr(e.uf, r);
        let d = i
          ? n?.pressed
            ? `on · held`
            : l
              ? `on · ${Math.ceil(u)} s left`
              : c > 0.00002
                ? `fading`
                : `off`
          : `off`;
        let f = !!n?.pressed;
        return {
          vc: r,
          ib: a,
          iin: o,
          vb: s,
          ic: c,
          full: l,
          left: u,
          pressed: f,
          leds: {
            "led-red": c,
          },
          flows: {
            main: c,
            press: f ? o : 0,
            cap: f ? 0 : -o,
            rb: o,
            base: a,
            rbe: o - a,
          },
          label: {
            part: `led-red`,
            text: d,
          },
          chart: {
            points: n?.hist ?? [],
            now: n?.t ?? 0,
            seconds: zr,
            max: 3,
            unit: `V`,
            label: `Capacitor voltage`,
            marks: [
              {
                y: Ur(e.uf).vcHold,
                label: `below this, the LED fades`,
              },
            ],
          },
        };
      },
      maths: (e, t) => {
        let n = Lr * e.uf * 0.000001;
        let r = Ur(e.uf);
        return `
          <p>Pressed, the button joins the capacitor straight to the 3 V supply: it is full in a few thousandths of a second. Let go, and the only way out for its charge is through the 10 kΩ to the transistor’s base, so it empties on a time scale of about</p>
          <div class="eq">τ = 10 kΩ × ${e.uf} µF = <b>${n.toFixed(1)} s</b></div>
          <p>The LED needs ${formatCurrent(Br)}; with a gain of ${vr}, the base needs ${formatCurrent(Br / vr)} to keep it fully on. The base sits at about 0.7 V, where the 33 kΩ to the emitter takes another ${formatCurrent(0.7 / Rr)} — so the 10 kΩ has to carry both, and does while the capacitor stays above about <b>${formatVoltage(r.vcHold)}</b>.</p>
          <p>From full, that lasts about <b>${r.hold.toFixed(1)} s</b>. Below it, the base current falls away, the transistor is no longer fully on, and the LED fades; it is out after about <b>${r.out.toFixed(1)} s</b>.</p>
          <p>Now: the capacitor has <b>${formatVoltage(t.vc)}</b>; the base gets ${formatCurrent(t.ib)} and the LED ${formatCurrent(t.ic)}.</p>
          <p class="note">Double the capacitance, double the time. Without the 33 kΩ the last trickle of base current would keep the LED glowing dimly for a minute or more: it makes the transistor let go cleanly. Real timers add a second transistor, or use a timer chip like the 555, so the light snaps off instead of fading.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.delay({
          on: n,
          pressed: t.pressed,
          c: `${e.uf} µF`,
          vc: formatVoltage(t.vc),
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
          anchor: `part:button`,
          icon: `button`,
          title: `Push Button`,
          body: `Press it, then let go:<br />the LED stays on.`,
          x: -160,
          y: -372,
          w: 250,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `Capacitor`,
          body: `Empties into the base,<br />keeping it switched on.`,
          x: 210,
          y: -372,
          w: 260,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
      ],
    },
    {
      id: `cap-code`,
      title: `Reading the code`,
      cardTitle: `8. Reading<br />the code`,
      thumb: `ceramic`,
      heading: `Reading a capacitor`,
      lede: `Small ceramic capacitors carry a three-digit code: two digits, then how many zeros follow, in picofarads. 104 is 10 and four zeros: 100,000 pF, or 100 nF. Electrolytics simply print their value, with a stripe by the − leg.`,
      features: [
        [`cap`, `Two digits, then the number of zeros`],
        [`ruler`, `The answer is in picofarads (pF)`],
        [`bands`, `Electrolytics: the stripe marks −`],
      ],
      components: (e) => [
        [
          `cap`,
          `Ceramic capacitor`,
          `code ${joinDigits(e.d1, e.d2, e.zeros)} · ${formatCapacitance(picoFarads(e.d1, e.d2, e.zeros))}`,
        ],
        [`cap`, `Electrolytic capacitor`, `470 µF · 16 V`],
      ],
      params: [
        {
          key: `d1`,
          part: `c2`,
          label: `1st digit`,
          type: `range`,
          min: 1,
          max: 9,
          step: 1,
          value: 1,
        },
        {
          key: `d2`,
          part: `c2`,
          label: `2nd digit`,
          type: `range`,
          min: 0,
          max: 9,
          step: 1,
          value: 0,
        },
        {
          key: `zeros`,
          part: `c2`,
          label: `Zeros`,
          type: `range`,
          min: 0,
          max: 5,
          step: 1,
          value: 4,
        },
      ],
      power: `none`,
      solve(e) {
        let t = joinDigits(e.d1, e.d2, e.zeros);
        return {
          code: t,
          farads: picoFarads(e.d1, e.d2, e.zeros),
          label: {
            part: `c2`,
            text: t,
          },
        };
      },
      maths: (e, t) => `
          <p>Two digits, then that many zeros, in picofarads:</p>
          <div class="eq">${e.d1}${e.d2} × 10<sup>${e.zeros}</sup> pF = <b>${Math.round(t.farads * 1000000000000).toLocaleString(`en`)} pF</b></div>
          <p>Picofarads are tiny, so the answer is usually given in bigger units:</p>
          <div class="eq">1,000 pF = 1 nF · 1,000 nF = 1 µF</div>
          <div class="eq">${Math.round(t.farads * 1000000000000).toLocaleString(`en`)} pF = <b>${formatCapacitance(t.farads)}</b></div>
          <p class="note">The big blue electrolytic needs no code: 470 µF is printed on it, with its voltage limit, 16 V, and a stripe down the − side. Electrolytics must go in the right way round; ceramics don’t mind.</p>
          <p class="note">Two more things you may see on a ceramic: a letter after the code for its tolerance (J ±5%, K ±10%, M ±20%: “104K”), and a third digit of 9 or 8, which means divide instead of adding zeros (479 is 4.7 pF).</p>`,
      schematic: (e, t) =>
        schematicRenderers.codes({
          code: t.code,
          value: formatCapacitance(t.farads),
        }),
      callouts: [
        {
          anchor: `part:c2`,
          icon: `cap`,
          title: `Ceramic`,
          body: `Click it to change<br />the code.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `Electrolytic`,
          body: `Value printed on it,<br />stripe by the − leg.`,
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
      id: `flasher`,
      title: `Two flashing LEDs`,
      cardTitle: `9. Two flashing<br />LEDs`,
      thumb: `flasher`,
      heading: `Two flashing LEDs: the astable`,
      lede: `With two transistors and two capacitors, two LEDs take turns on their own for as long as the power is on. While one transistor is on, the other’s base slowly climbs back up through its 47 kΩ as a capacitor charges; at 0.7 V it switches on, and its capacitor kicks the first one off. Bigger capacitors, slower flashing — and each capacitor sets how long one LED stays lit.`,
      features: [
        [`transistor`, `Two transistors switching each other`],
        [`cap`, `Each capacitor sets one LED’s time`],
        [`wave`, `The chart shows both bases climbing to 0.7 V`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`npn`, `BC547 transistors`, `2`],
        [`cap`, `Capacitors`, `C1 ${e.c1} µF · C2 ${e.c2} µF`],
        [`resistor`, `Resistors`, `47 kΩ · to each base, 220 Ω · for each LED`],
        [`led`, `LEDs`, `red and green`],
        [`wire`, `Jumper wires`, `6`],
      ],
      params: [
        mr(Jr, 47, (e) => `The red LED stays on about ${solveFlasher(e, e).red.toFixed(1)} s each time.`, {
          key: `c1`,
          part: `c1`,
          label: `C1 (the red LED’s time)`,
        }),
        mr(
          Jr,
          47,
          (e) => `The green LED stays on about ${solveFlasher(e, e).green.toFixed(1)} s each time.`,
          {
            key: `c2`,
            part: `c2`,
            label: `C2 (the green LED’s time)`,
          },
        ),
      ],
      live: true,
      chart: true,
      initial: () => ({
        ...Yr(),
        t: 0,
        hist: [[0, 0, 0]],
        on: false,
        vc: 0,
      }),
      step(e, t, n, { on: r }) {
        e.on = r;
        if (!r) {
          Object.assign(e, Yr());
        }
        let i = 0.0005;
        for (let a = n; a > 1e-9; a -= i) {
          let n = Math.min(i, a);
          if (r) {
            Xr(e, t.c1 * 0.000001, t.c2 * 0.000001, n);
          }
          e.t += n;
          if (e.t - e.hist[e.hist.length - 1][0] >= 0.02) {
            e.hist.push([e.t, e.vb1, e.vb2]);
          }
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - qr - 1) {
          e.hist.shift();
        }
        e.vc = e.which + e.vb1 / 10;
      },
      solve(e, t, n) {
        let r = !!n?.on;
        let i = r ? n.which : 0;
        let a = solveFlasher(e.c1, e.c2);
        return {
          which: i,
          vb1: n?.vb1 ?? 0,
          vb2: n?.vb2 ?? 0,
          run: a,
          leds: {
            "led-red": r ? n.i1 : 0,
            "led-green": r ? n.i2 : 0,
          },
          flows: r
            ? i === 1
              ? {
                  led1: n.i1,
                  rb1: n.irb1,
                  rb2c: n.irb2,
                }
              : {
                  led2: n.i2,
                  rb2: n.irb2,
                  rb1c: n.irb1,
                }
            : {},
          label: null,
          labels: r
            ? [
                {
                  part: `t1`,
                  text: i === 1 ? `on` : `off`,
                },
                {
                  part: `t2`,
                  text: i === 2 ? `on` : `off`,
                },
              ]
            : null,
          chart: {
            points: (n?.hist ?? []).map(([e, t]) => [e, t]),
            ghost: (n?.hist ?? []).map(([e, , t]) => [e, t]),
            now: n?.t ?? 0,
            seconds: qr,
            min: -1,
            max: 1.5,
            unit: `V`,
            label: `Q1’s base (dashed: Q2’s)`,
            marks: [
              {
                y: yr,
                label: `switches on at 0.7 V`,
              },
            ],
          },
        };
      },
      maths: (e, t) => {
        let n = t.run;
        let r = (e) => (Kr * e * 0.000001).toFixed(2);
        return `
          <p>While Q1 is on, its collector sits at 0.1 V, and C1 holds Q2’s base below 0 V — about ${formatSignedVoltage(n.low)} just after the swap. Q2 stays off until its base has climbed back to 0.7 V, as C1 charges through Q2’s 47 kΩ. How long that takes is set by the two together:</p>
          <div class="eq">τ1 = 47 kΩ × ${e.c1} µF = <b>${r(e.c1)} s</b></div>
          <p>The base heads for 3 V but only has to get from ${formatVoltage(n.low)} to 0.7 V, which takes about ${(n.red / (Kr * e.c1 * 0.000001)).toFixed(1)} τ: the red LED stays on for <b>${n.red.toFixed(2)} s</b>. Then Q2 switches on, and through C2 its falling collector pulls Q1’s base down in turn: the green LED is on for</p>
          <div class="eq">τ2 = 47 kΩ × ${e.c2} µF = ${r(e.c2)} s → <b>${n.green.toFixed(2)} s</b></div>
          <p>One whole flash of each takes ${(n.red + n.green).toFixed(2)} s: ${(1 / (n.red + n.green)).toFixed(2)} times a second.</p>
          <p>${t.which === 1 ? `<b class="lit">Now: Q1 on, the red LED lit.</b>` : t.which === 2 ? `<b class="lit">Now: Q2 on, the green LED lit.</b>` : `Switch the power on to start it.`}</p>
          <p class="note">You will see it said that each half lasts 0.69 × R × C. That holds for a higher supply, with plain resistors as the loads; here, with LEDs in the way, the collectors swing only about a volt, so the bases are pulled down less far and the halves are shorter. The red LED needs less voltage than the green, so its side swings a little further, and with equal capacitors the red stays on a little longer. Circuits like this one — astable, never resting in one state — keep time in flashers and in buzzers that beep. Its cousin with two steady states, the flip-flop, is how a computer holds a bit.</p>`;
      },
      schematic: (e, t, n) =>
        schematicRenderers.flasher({
          on: n,
          c1: `C1 ${e.c1} µF`,
          c2: `C2 ${e.c2} µF`,
          which: t.which,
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
          title: `Q1`,
          body: `On while the red<br />LED is lit.`,
          x: -170,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 140,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:t2`,
          icon: `npn`,
          title: `Q2`,
          body: `On while the green<br />LED is lit.`,
          x: 160,
          y: -372,
          w: 230,
          side: `bottom`,
          at: 60,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:c1`,
          icon: `cap`,
          title: `C1`,
          body: `Sets how long the<br />red LED stays on.`,
          x: -505,
          y: 0,
          w: 238,
          side: `right`,
          at: 50,
          leg: 36,
          ring: true,
        },
        {
          anchor: `part:c2`,
          icon: `cap`,
          title: `C2`,
          body: `Sets the green<br />LED’s time.`,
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
  ],
};
