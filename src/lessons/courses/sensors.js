import { schematicRenderers } from "../../circuits/schematics/index.js";
import {
  diodeBranchCurrent,
  diodeCurrent,
  formatCurrent,
  formatResistance,
  formatVoltage,
} from "../../electronics.js";
import {
  Nr,
  Pr,
  RED_LED_FORWARD_VOLTAGE,
  _i,
  ai,
  ci,
  di,
  ei,
  fi,
  formatOneDecimal,
  hi,
  ii,
  kr,
  ldrResistance,
  li,
  mi,
  ni,
  pi,
  ri,
  si,
  thermistorResistance,
  ti,
  ui,
  xyChart,
  yr,
} from "../models.js";

export const sensorsCourse = {
  id: `sensors`,
  title: `Sensors`,
  icon: `sensor`,
  blurb: `Parts that react to the world: light, temperature and magnets — a night light and a heat alarm that switch themselves on, set to the point you choose.`,
  experiments: [
    {
      id: `ldr-meter`,
      title: `Light sensor`,
      cardTitle: `1. Light<br />sensor`,
      thumb: `ldr`,
      heading: `A resistor that sees light`,
      lede: `A light-dependent resistor (LDR) is made of a material that conducts better the more light falls on it. In bright light it is about 1 kΩ; in the dark it climbs to a megohm. Dim the lamp and watch the meter.`,
      features: [
        [`sun`, `More light, less resistance`],
        [`lamp`, `Click the lamp to change its brightness`],
        [`meter`, `The meter reads the LDR, set to Ω`],
      ],
      components: (e) => [
        [`sun`, `Light sensor (LDR)`, `${formatResistance(ldrResistance(e.light))} at ${e.light}%`],
        [`lamp`, `Desk lamp`, `${e.light}% bright`],
        [`meter`, `Multimeter`, `set to Ω`],
        [`probe`, `Test probes`, `one on each leg`],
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
      power: `meter`,
      solve(e) {
        let t = ldrResistance(e.light);
        return {
          r: t,
          meter: {
            mode: `ohms`,
            value: t,
          },
          label: {
            part: `ldr`,
            text: formatResistance(t),
          },
        };
      },
      maths: (e, t) => `
          <p>Each step in brightness divides the resistance by the same amount, so it is easiest to see on a scale of tens:</p>
          ${hi(
            [`Light`, `Resistance`],
            [
              [`dark`, `≈ 1 MΩ`],
              [`dusk`, `≈ 100 kΩ`],
              [`dim room`, `≈ 10 kΩ`],
              [`bright lamp`, `≈ 1 kΩ`],
            ],
            e.light < 20 ? 0 : e.light < 50 ? 1 : e.light < 80 ? 2 : 3,
          )}
          <p>At ${e.light}% the LDR measures</p>
          <div class="eq">R = <b>${formatResistance(t.r)}</b></div>
          <p class="note">Light knocks electrons loose in the cadmium sulphide track (the orange zig-zag on its face), and more free electrons means less resistance. Cadmium is poisonous, so many countries now limit LDRs; newer designs use photodiodes or phototransistors, which do the same job faster.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.ohmmeter({
          on: n,
          id: `ldr lamp`,
          label: `LDR · ${formatResistance(t.r)}`,
          reading: n && formatResistance(t.r),
        }),
      callouts: [
        {
          anchor: `part:lamp`,
          icon: `lamp`,
          title: `Desk Lamp`,
          body: `Click it to make it<br />brighter or dimmer.`,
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
          body: `Less resistance the<br />more light it gets.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Multimeter`,
          body: `Set to Ω, it reads<br />the LDR.`,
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
      id: `night-light`,
      title: `Night light`,
      cardTitle: `2. Night<br />light`,
      thumb: `night`,
      heading: `A light that comes on in the dark`,
      lede: `Put the LDR at the bottom of a voltage divider and feed its middle to a transistor. In the light the LDR’s low resistance pulls the middle down, and the transistor stays off. As it gets dark the middle rises, the base gets current, and the LED comes on by itself.`,
      features: [
        [`sun`, `The LDR and 100 kΩ make a divider`],
        [`npn`, `The divider feeds the transistor’s base`],
        [`lamp`, `Click the lamp to dim it`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`sun`, `Light sensor (LDR)`, `bottom of the divider`],
        [`resistor`, `Resistors`, `100 kΩ · 220 Ω`],
        [`npn`, `BC547 transistor`, `switches the LED`],
        [`led`, `Red LED`, `the night light`],
        [`lamp`, `Desk lamp`, `the daylight`],
        [`wire`, `Jumper wires`, `3`],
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
          value: 80,
          unit: `%`,
        },
      ],
      chart: true,
      solve(e) {
        let t = ri(e.light);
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
            max: 5,
          },
          (e) => kr(ri(e).ic),
          [e.light, kr(t.ic)],
          {
            reading: `${Math.round(e.light)}% → ${formatCurrent(t.ic)}`,
          },
        );
        return {
          ...t,
          chart: n,
          leds: {
            "led-red": t.ic,
          },
          flows: {
            main: t.ic,
            divider: t.divider,
            base: t.ib,
          },
          label: {
            part: `ldr`,
            text: formatResistance(t.rl),
          },
        };
      },
      maths: (e, t) => `
          <p>At ${e.light}% light the LDR is ${formatResistance(t.rl)}. With the 100 kΩ above it, the middle of the divider would sit at</p>
          <div class="eq">V = 3 V × ${formatResistance(t.rl)} ÷ (100 kΩ + ${formatResistance(t.rl)}) = <b>${formatVoltage(t.vth)}</b></div>
          <p>${di(t)}</p>
          <p>The middle reaches the base’s 0.7 V once the LDR rises to about ${formatResistance(ei(ni))} — at about ${Math.round(ii(ei(ni)))}% lamp brightness, as dusk falls. (A transistor doesn’t switch all at once, so the LED starts to glow a little before that.)</p>
          <p class="note">Swap the 100 kΩ for a bigger resistor and the middle sits lower, so it waits until it is darker; a smaller one switches it on in brighter light. The next lessons use that to set the switching point.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.nightLight({
          on: n,
          top: `100 kΩ`,
          rl: `LDR ${formatResistance(t.rl)}`,
          vnode: formatVoltage(t.vnode),
          ib: t.ib,
          ic: t.ic,
          lit: n && t.ic > 0.0002,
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
          body: `Bottom of a divider<br />with the 100 kΩ.`,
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
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `Night Light`,
          body: `Comes on when<br />it gets dark.`,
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
      id: `thermistor`,
      title: `Temperature sensor`,
      cardTitle: `3. Temperature<br />sensor`,
      thumb: `therm`,
      heading: `Sensing temperature`,
      lede: `A thermistor is a resistor that changes with temperature. This one (an NTC) has less resistance the warmer it gets. In a divider with a 10 kΩ resistor that becomes a voltage: hold your finger on it and watch the meter climb as it warms.`,
      features: [
        [`button`, `Hold your finger on the thermistor`],
        [`meter`, `The meter reads the divider`],
        [`wave`, `Warmer, less resistance, more volts`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Thermistor`, `10 kΩ at 25 °C · NTC`],
        [`resistor`, `Resistor`, `10 kΩ`],
        [`meter`, `Multimeter`, `set to V`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [],
      live: true,
      chart: true,
      initial: () => ({
        c: Nr,
        t: 0,
        hist: [[0, Nr]],
        on: false,
        pressed: false,
        peak: Nr,
        vc: Nr,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        e.on = r;
        e.pressed = i;
        let a = i ? Pr : Nr;
        e.c = a + (e.c - a) * Math.exp(-n / (i ? 3 : 6));
        e.peak = Math.max(e.peak, e.c);
        e.vc = e.c;
        e.t += n;
        if (e.t - e.hist[e.hist.length - 1][0] >= 0.05) {
          e.hist.push([e.t, e.c]);
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - 13) {
          e.hist.shift();
        }
      },
      solve(e, t, n) {
        let r = n?.c ?? Nr;
        let i = thermistorResistance(r);
        let a = !!n?.on;
        let o = a ? 3 / (i + 10000) : 0;
        let s = o * 10000;
        return {
          c: r,
          rt: i,
          volts: s,
          pressed: !!n?.pressed,
          peak: n?.peak ?? Nr,
          meter: a
            ? {
                mode: `volts`,
                value: s,
              }
            : null,
          flows: {
            main: o,
          },
          label: {
            part: `therm`,
            text: `${r.toFixed(1)} °C`,
          },
          chart: {
            points: n?.hist ?? [],
            now: n?.t ?? 0,
            seconds: 12,
            min: 15,
            max: 40,
            unit: `°C`,
            label: `Temperature`,
          },
        };
      },
      maths: (e, t) => `
          <p>An NTC thermistor’s resistance falls as it warms. This one is 10 kΩ at 25 °C; at ${t.c.toFixed(1)} °C it is</p>
          <div class="eq">R<sub>T</sub> = <b>${formatResistance(t.rt)}</b></div>
          <p>It sits above a fixed 10 kΩ, and the meter reads the voltage across the 10 kΩ:</p>
          <div class="eq">V = 3 V × 10 kΩ ÷ (10 kΩ + ${formatResistance(t.rt)}) = <b>${formatVoltage(30000 / (10000 + t.rt))}</b></div>
          ${hi(
            [`Temperature`, `Thermistor`, `Meter`],
            [15, 22, 30, 37].map((e) => [
              `${e} °C`,
              formatResistance(thermistorResistance(e)),
              formatVoltage(30000 / (10000 + thermistorResistance(e))),
            ]),
            -1,
          )}
          <p class="note">A microcontroller reads that voltage and turns it back into a temperature: that is how a digital thermometer works. Around room temperature the voltage climbs fairly evenly, about 0.03 V a degree, but further out the curve flattens (near boiling it is under 0.01 V a degree), so it uses the thermistor’s formula or a look-up table rather than a straight line.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.divider({
          on: n,
          ids: [`therm`, `r1`],
          r1: `NTC ${formatResistance(t.rt)}`,
          r2: `R 10 kΩ`,
          reading: n && formatVoltage(t.volts),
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
          anchor: `part:therm`,
          icon: `button`,
          title: `Thermistor`,
          body: `Hold your finger<br />on it to warm it.`,
          x: -160,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 150,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:meter`,
          icon: `meter`,
          title: `Voltmeter`,
          body: `Reads the voltage<br />across the 10 kΩ.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 120,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:r1`,
          icon: `resistor`,
          wide: true,
          title: `10 kΩ`,
          body: `The fixed half of<br />the divider.`,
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
      id: `reed`,
      title: `Reed switch`,
      cardTitle: `4. Reed<br />switch`,
      thumb: `reed`,
      heading: `A switch worked by a magnet`,
      lede: `A reed switch is two thin iron reeds sealed in a glass tube, almost touching. Bring a magnet close and it magnetises them: they pull together and close the circuit. Nothing touches the switch — which is why reed switches tell alarms when a door or window opens.`,
      features: [
        [`switch`, `Two reeds sealed in glass`],
        [`bolt`, `Click the magnet to bring it close`],
        [`led`, `Magnet near: the reeds close`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`switch`, `Reed switch`, e.magnet ? `closed` : `open`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [`bolt`, `Bar magnet`, e.magnet ? `next to the switch` : `on the bench`],
        [`wire`, `Jumper wires`, `2`],
      ],
      params: [
        {
          key: `magnet`,
          part: `magnet`,
          label: `Magnet next to the switch`,
          type: `toggle`,
          value: false,
        },
      ],
      solve(e) {
        let t = !!e.magnet;
        let n = t ? diodeBranchCurrent(3, 220) : 0;
        return {
          closed: t,
          amps: n,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
          },
          label: {
            part: `reed`,
            text: t ? `closed` : `open`,
          },
        };
      },
      maths: (e, t) => `
          <p>Electrically, a reed switch is just a switch:</p>
          ${hi(
            [`Magnet`, `Reeds`, `LED`],
            [
              [`far`, `open`, _i(false)],
              [`near`, `closed`, _i(true)],
            ],
            +!!e.magnet,
          )}
          <p>Closed, the current is set by the 220 Ω as usual:</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V) ÷ 220 Ω = <b>${formatCurrent(diodeBranchCurrent(3, 220))}</b></div>
          <p class="note">A door alarm puts the magnet on the door and the reed switch in the frame: open the door, the magnet moves away, the switch opens — and the alarm notices.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.loop({
          on: n,
          parts: [
            {
              kind: `resistor`,
              label: `220 Ω`,
            },
            {
              kind: `switch`,
              id: `reed magnet`,
              label: `reed · ${t.closed ? `closed` : `open`}`,
              closed: t.closed,
            },
          ],
          led: {
            lit: n && t.closed,
          },
          current: n && t.closed && formatCurrent(t.amps),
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
          anchor: `part:reed`,
          icon: `switch`,
          title: `Reed Switch`,
          body: `Two iron reeds<br />in a glass tube.`,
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
          body: `Lights when the<br />reeds close.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:magnet`,
          icon: `bolt`,
          title: `Magnet`,
          body: `Click it to bring it<br />up to the switch.`,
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
      id: `heat-alarm`,
      title: `Heat alarm`,
      cardTitle: `5. Heat<br />alarm`,
      thumb: `heat`,
      heading: `A light that comes on when it gets warm`,
      lede: `The night light’s circuit, with the sensor moved to the top of the divider: a thermistor above a 2.4 kΩ resistor. As the thermistor warms, its resistance falls, the divider’s middle rises, and once it passes about 0.7 V the transistor switches the LED on. Hold your finger on the thermistor — your skin is warmer than the room.`,
      features: [
        [`button`, `Hold your finger on the thermistor`],
        [`divider`, `Thermistor on top, 2.4 kΩ below`],
        [`led`, `Warm enough, the LED comes on`],
      ],
      components: () => [
        [`battery`, `Power supply`, `3 V`],
        [`resistor`, `Thermistor`, `10 kΩ at 25 °C · NTC, top of the divider`],
        [`resistor`, `Resistors`, `2.4 kΩ · 220 Ω`],
        [`npn`, `BC547 transistor`, `switches the LED`],
        [`led`, `Red LED`, `the alarm light`],
        [`wire`, `Jumper wires`, `4`],
      ],
      params: [],
      live: true,
      chart: true,
      initial: () => ({
        c: Nr,
        t: 0,
        hist: [[0, Nr]],
        on: false,
        pressed: false,
        vc: Nr,
      }),
      step(e, t, n, { on: r, pressed: i }) {
        e.on = r;
        e.pressed = i;
        let a = i ? Pr : Nr;
        e.c = a + (e.c - a) * Math.exp(-n / (i ? 3 : 6));
        e.vc = e.c;
        e.t += n;
        if (e.t - e.hist[e.hist.length - 1][0] >= 0.05) {
          e.hist.push([e.t, e.c]);
        }
        while (e.hist.length > 2 && e.hist[0][0] < e.t - 13) {
          e.hist.shift();
        }
      },
      solve(e, t, n) {
        let r = n?.c ?? Nr;
        let i = li(r);
        return {
          c: r,
          ...i,
          leds: {
            "led-red": i.ic,
          },
          flows: {
            main: i.ic,
            divider: i.divider,
            base: i.ib,
          },
          label: {
            part: `therm`,
            text: `${r.toFixed(1)} °C`,
          },
          chart: {
            points: n?.hist ?? [],
            now: n?.t ?? 0,
            seconds: 12,
            min: 15,
            max: 40,
            unit: `°C`,
            label: `Temperature`,
          },
        };
      },
      maths: (e, t) => `
          <p>At ${t.c.toFixed(1)} °C the thermistor is ${formatResistance(t.rt)}. With the 2.4 kΩ below it, the middle of the divider would sit at</p>
          <div class="eq">V = 3 V × 2.4 kΩ ÷ (${formatResistance(t.rt)} + 2.4 kΩ) = <b>${formatVoltage(t.vth)}</b></div>
          <p>${di(t)}</p>
          <p>The middle reaches ${formatOneDecimal(yr)} V once the thermistor falls to about ${formatResistance(ti(ci))}, at about ${Math.round(fi(ti(ci)))} °C. A transistor doesn’t switch all at once, so the LED starts to glow a few degrees before that:</p>
          ${hi(
            [`Temperature`, `Thermistor`, `Middle`, `LED`],
            [22, 26, 28, 30, 32].map((e) => {
              let t = li(e);
              return [`${e} °C`, formatResistance(t.rt), formatVoltage(t.vth), ui(t.ic)];
            }),
            -1,
          )}
          <p class="note">In the night light the sensor is at the bottom of the divider, so it switches on as the sensor’s resistance rises. Here it is at the top, so it switches on as its resistance falls. Swap the thermistor and a fixed resistor round and you have a frost alarm, which comes on in the cold.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.nightLight({
          on: n,
          upper: `ntc`,
          lower: `resistor`,
          top: `NTC ${formatResistance(t.rt)}`,
          rl: `2.4 kΩ`,
          vnode: formatVoltage(t.vnode),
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
          anchor: `part:therm`,
          icon: `button`,
          title: `Thermistor`,
          body: `Top of the divider.<br />Hold it to warm it.`,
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
          title: `Alarm Light`,
          body: `Comes on when<br />it gets warm.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:rb`,
          icon: `resistor`,
          wide: true,
          title: `2.4 kΩ`,
          body: `The fixed bottom<br />of the divider.`,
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
      id: `night-set`,
      title: `Adjustable night light`,
      cardTitle: `6. Adjustable<br />night light`,
      thumb: `trim`,
      heading: `Choosing when it switches`,
      lede: `Real sensor circuits have a small adjustable resistor, a trimmer, to set exactly when they switch. Here a 100 kΩ trimmer and a 10 kΩ resistor make the top of the night light’s divider. Turn the trimmer up and the LDR has to get darker — its resistance higher — before the middle reaches 0.7 V and the LED comes on.`,
      features: [
        [`knob`, `Drag the trimmer’s screw to turn it`],
        [`lamp`, `Click the lamp to dim it`],
        [`led`, `More resistance on top: it waits for darker`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`knob`, `Trimmer`, `100 kΩ, set to ${formatResistance((ai * e.trim) / 100)}`],
        [`resistor`, `Resistors`, `10 kΩ · 220 Ω`],
        [`sun`, `Light sensor (LDR)`, `bottom of the divider`],
        [`npn`, `BC547 transistor`, `switches the LED`],
        [`led`, `Red LED`, `the night light`],
        [`lamp`, `Desk lamp`, `${e.light}% bright`],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        {
          key: `trim`,
          part: `trim`,
          label: `Trimmer`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 50,
          unit: `%`,
        },
        {
          key: `light`,
          part: `lamp`,
          label: `Lamp brightness`,
          type: `range`,
          min: 0,
          max: 100,
          step: 1,
          value: 52,
          unit: `%`,
        },
      ],
      chart: true,
      solve(e) {
        let t = si(e.trim);
        let n = ri(e.light, t);
        let r = xyChart(
          `LED current against lamp brightness`,
          {
            label: `lamp brightness`,
            unit: `%`,
            max: 100,
          },
          {
            label: `LED current`,
            unit: `mA`,
            max: 5,
          },
          (e) => kr(ri(e, t).ic),
          [e.light, kr(n.ic)],
          {
            reading: `${Math.round(e.light)}% → ${formatCurrent(n.ic)}`,
          },
        );
        return {
          top: t,
          ...n,
          chart: r,
          leds: {
            "led-red": n.ic,
          },
          flows: {
            main: n.ic,
            divider: n.divider,
            base: n.ib,
          },
          label: {
            part: `trim`,
            text: formatResistance((ai * e.trim) / 100),
          },
        };
      },
      maths: (e, t) => `
          <p>The top of the divider is the 10 kΩ and the trimmer in series:</p>
          <div class="eq">R<sub>top</sub> = 10 kΩ + ${formatResistance((ai * e.trim) / 100)} = <b>${formatResistance(t.top)}</b></div>
          <p>The middle reaches the base’s ${formatOneDecimal(yr)} V when the LDR is ${formatOneDecimal(yr)} ÷ ${formatOneDecimal(3 - yr)} of that:</p>
          <div class="eq">R<sub>LDR</sub> = ${formatResistance(t.top)} × ${formatOneDecimal(yr)} ÷ ${formatOneDecimal(3 - yr)} = <b>${formatResistance(ei(t.top))}</b></div>
          <p>so the LED comes on below about <b>${Math.round(ii(ei(t.top)))}%</b> lamp brightness. Now, at ${e.light}%, the LDR is ${formatResistance(t.rl)} and the middle sits at ${formatVoltage(t.vnode)}.</p>
          <p>${di(t)}</p>
          ${hi(
            [`Trimmer`, `Top`, `Comes on below`],
            [0, 50, 100].map((e) => [
              formatResistance((ai * e) / 100),
              formatResistance(si(e)),
              `${Math.round(ii(ei(si(e))))}%`,
            ]),
            e.trim === 0 ? 0 : e.trim === 50 ? 1 : e.trim === 100 ? 2 : -1,
          )}
          <p class="note">Why the 10 kΩ? Turned right down, the trimmer is 0 Ω. Without the 10 kΩ, the base would then be joined straight to the 3 V, and the current into it would destroy the transistor.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.nightLight({
          on: n,
          upper: `trim`,
          top: formatResistance((ai * e.trim) / 100),
          rl: `LDR ${formatResistance(t.rl)}`,
          vnode: formatVoltage(t.vnode),
          ib: t.ib,
          ic: t.ic,
          lit: n && t.ic > 0.0002,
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
          anchor: `part:trim`,
          icon: `knob`,
          title: `Trimmer`,
          body: `Turn it to choose<br />how dark it waits for.`,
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
        {
          anchor: `part:led-red`,
          icon: `led`,
          title: `Night Light`,
          body: `Comes on when<br />it gets dark.`,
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
      id: `hall`,
      title: `Hall-effect sensor`,
      cardTitle: `7. Hall<br />sensor`,
      thumb: `hall`,
      heading: `Sensing a magnet with no moving parts`,
      lede: `A Hall-effect sensor is a chip with a thin slice of semiconductor inside. A current flows through the slice; a magnetic field across it pushes the moving charges to one side, making a tiny voltage, the Hall voltage. The chip amplifies that and, when it is big enough, switches its output on. Unlike the reed switch nothing moves, the chip needs power — and this kind only answers a south pole.`,
      features: [
        [`bolt`, `Click the magnet: away, south or north towards the chip`],
        [`chip`, `Three legs: power, ground and output`],
        [`led`, `South pole at its printed face: the LED lights`],
      ],
      components: (e) => [
        [`battery`, `Power supply`, `3 V`],
        [`chip`, `Hall-effect switch`, `printed face to the back`],
        [`resistor`, `Resistor`, `220 Ω`],
        [`led`, `Red LED`, `uses ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V`],
        [
          `bolt`,
          `Bar magnet`,
          {
            away: `on the bench`,
            south: `south pole to the chip`,
            north: `north pole to the chip`,
          }[e.magnet],
        ],
        [`wire`, `Jumper wires`, `3`],
      ],
      params: [
        {
          key: `magnet`,
          part: `magnet`,
          label: `Magnet`,
          type: `choice`,
          value: `away`,
          options: [
            {
              value: `away`,
              label: `Away`,
              note: `No field at the chip: its output is off.`,
            },
            {
              value: `south`,
              label: `South pole close`,
              note: `The south pole faces the chip’s printed face: the output switches on.`,
            },
            {
              value: `north`,
              label: `North pole close`,
              note: `The field goes through the chip the other way: this kind ignores it.`,
            },
          ],
        },
      ],
      solve(e) {
        let t = e.magnet === `south`;
        let n = t ? diodeCurrent(3 - pi, 220, RED_LED_FORWARD_VOLTAGE) : 0;
        return {
          on: t,
          amps: n,
          leds: {
            "led-red": n,
          },
          flows: {
            main: n,
            chip: mi,
          },
          label: {
            part: `hall`,
            text: t ? `output on` : `output off`,
          },
        };
      },
      maths: (e, t) => `
          ${hi(
            [`Magnet`, `Output`, `LED`],
            [
              [`away`, `off`, `dark`],
              [`south pole close`, `<b>on</b>`, _i(true)],
              [`north pole close`, `off`, `dark`],
            ],
            [`away`, `south`, `north`].indexOf(e.magnet),
          )}
          <p>The output is an <i>open drain</i>: switched on, it joins its pin to ground; off, it lets go. So the LED and its resistor go from + to the output, and the chip pulls their current through to −:</p>
          <div class="eq">I = (${formatOneDecimal(3)} V − ${formatOneDecimal(RED_LED_FORWARD_VOLTAGE)} V − ${formatOneDecimal(pi)} V) ÷ 220 Ω = <b>${formatCurrent(diodeCurrent(3 - pi, 220, RED_LED_FORWARD_VOLTAGE))}</b></div>
          <p>The chip itself also draws a few milliamps all the time, from its power leg to ground, to run its sensor and amplifier — magnet or not.</p>
          <p class="note">A reed switch closes for either pole. A Hall switch like this one is <i>unipolar</i>: only a south pole facing its printed side turns it on (there are also kinds that answer either pole, and kinds that measure the field’s strength). Phones use one to notice a flip cover closing, and brushless motors use them to know where their magnets are. Check the supply it needs: many popular ones (such as the A3144) want at least 4.5 V, so on 3 V use one made for low voltages.</p>`,
      schematic: (e, t, n) =>
        schematicRenderers.hall({
          on: n,
          magnet: e.magnet,
          lit: n && t.on,
          current: n && t.on && formatCurrent(t.amps),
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
          anchor: `part:hall`,
          icon: `chip`,
          title: `Hall Sensor`,
          body: `Printed face to the<br />back, to the magnet.`,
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
          body: `Lights when the<br />output switches on.`,
          x: 210,
          y: -372,
          w: 238,
          side: `bottom`,
          at: 50,
          leg: 30,
          ring: true,
        },
        {
          anchor: `part:magnet`,
          icon: `bolt`,
          title: `Magnet`,
          body: `Click it: away, south<br />or north pole close.`,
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
