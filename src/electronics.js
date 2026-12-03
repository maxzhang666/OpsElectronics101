export var resistorToleranceStep = 1.5;
export var resistorBandColours = {
  black: `#2b2b2b`,
  brown: `#7a4a2a`,
  red: `#d0412f`,
  orange: `#e8892f`,
  yellow: `#efc540`,
  green: `#3e9a55`,
  blue: `#3d6fc4`,
  violet: `#8a5cc2`,
  grey: `#8e8e8e`,
  white: `#f4f1ea`,
  gold: `#c9a54a`,
  silver: `#c4c6c9`,
};
export var resistorBandNames = [
  `black`,
  `brown`,
  `red`,
  `orange`,
  `yellow`,
  `green`,
  `blue`,
  `violet`,
  `grey`,
  `white`,
];
export var resistorMultipliers = {
  black: 1,
  brown: 10,
  red: 100,
  orange: 1000,
  yellow: 10000,
  green: 100000,
  blue: 1000000,
  gold: 0.1,
  silver: 0.01,
};
export var resistorTolerances = {
  brown: 0.01,
  red: 0.02,
  green: 0.005,
  gold: 0.05,
  silver: 0.1,
};
export var resistorBandFields = (e) =>
  e === 5 ? [`band1`, `band2`, `band3`, `mult`, `tol`] : [`band1`, `band2`, `mult`, `tol`];
export function decodeResistorBands(e) {
  let t = resistorBandFields(e.bands === 5 ? 5 : 4)
    .filter((e) => e.startsWith(`band`))
    .reduce((t, n) => t * 10 + resistorBandNames.indexOf(e[n]), 0);
  return Math.round(t * (resistorMultipliers[e.mult] ?? 1) * 100) / 100;
}
export var capitalise = (e) => e[0].toUpperCase() + e.slice(1);
export function encodeResistorBands(e, t = `gold`) {
  let n = Math.floor(Math.log10(e)) - 1;
  let r = Math.round(e / 10 ** n);
  if (r >= 100) {
    r = Math.round(r / 10);
    n += 1;
  }
  let i =
    Object.keys(resistorMultipliers).find(
      (e) => Math.abs(Math.log10(resistorMultipliers[e]) - n) < 0.000001,
    ) ?? `black`;
  return [resistorBandNames[Math.floor(r / 10)], resistorBandNames[r % 10], i, t];
}
function significantDigits(e, t = 3) {
  if (e === 0) {
    return `0`;
  } else {
    return String(Number(e.toPrecision(t)));
  }
}
export function formatResistance(e) {
  if (e >= 1000000) {
    return `${significantDigits(e / 1000000)} MΩ`;
  } else if (e >= 1000) {
    return `${significantDigits(e / 1000)} kΩ`;
  } else {
    return `${significantDigits(e)} Ω`;
  }
}
export function formatCurrent(e) {
  let t = Math.abs(e);
  if (t < 1e-9) {
    return `0 mA`;
  } else if (t < 0.00001) {
    return `${(t * 1000000).toFixed(1)} µA`;
  } else if (t < 0.001) {
    return `${Math.round(t * 1000000)} µA`;
  } else if (t < 0.01) {
    return `${(t * 1000).toFixed(1)} mA`;
  } else if (t < 1) {
    return `${Math.round(t * 1000)} mA`;
  } else {
    return `${t.toFixed(t < 10 ? 2 : 1)} A`;
  }
}
export function formatVoltage(e) {
  return `${e.toFixed(Math.abs(e) < 10 ? 2 : 1)} V`;
}
export var ledColours = {
  red: `#e8392e`,
  yellow: `#f2c23a`,
  green: `#3fbf6a`,
  blue: `#3d7be0`,
  white: `#f2efe6`,
};
export var ledForwardVoltages = {
  red: 2,
  yellow: 2.1,
  green: 2.2,
  blue: 3,
  white: 3.1,
};
export var ambientLightLevel = 0.7;
export var emissiveLightLevel = 0.02;
export function diodeCurrent(e, t, n) {
  let r = 0.05;
  let i = (e - n) / r;
  return (r * (i > 20 ? i : Math.log1p(Math.exp(i)))) / Math.max(t, 1);
}
export function diodeBranchCurrent(e, t, n = `red`) {
  return diodeCurrent(e, t, ledForwardVoltages[n] ?? 2);
}
export function ledBrightness(e) {
  if (e < 0.00002) {
    return 0;
  } else {
    return Math.min(1.15, Math.max(0.04, Math.sqrt(e / 0.018)));
  }
}
export function formatCapacitance(e) {
  if (e >= 0.000001) {
    return `${significantDigits(e * 1000000)} µF`;
  } else if (e >= 1e-9) {
    return `${significantDigits(e * 1000000000)} nF`;
  } else {
    return `${significantDigits(e * 1000000000000)} pF`;
  }
}
export var joinDigits = (e, t, n) => `${e}${t}${n}`;
export var picoFarads = (e, t, n) => (e * 10 + t) * 10 ** n * 1e-12;
export function formatMultimeterReading(e, t) {
  if (t === `ohms`) {
    if (!Number.isFinite(e) || e >= 20000000) {
      return {
        digits: ` OL`,
        unit: `MΩ`,
      };
    } else if (e >= 2000000) {
      return {
        digits: (e / 1000000).toFixed(2),
        unit: `MΩ`,
      };
    } else if (e >= 200000) {
      return {
        digits: (e / 1000).toFixed(0),
        unit: `kΩ`,
      };
    } else if (e >= 20000) {
      return {
        digits: (e / 1000).toFixed(1),
        unit: `kΩ`,
      };
    } else if (e >= 2000) {
      return {
        digits: (e / 1000).toFixed(2),
        unit: `kΩ`,
      };
    } else if (e >= 200) {
      return {
        digits: e.toFixed(0),
        unit: `Ω`,
      };
    } else {
      return {
        digits: e.toFixed(1),
        unit: `Ω`,
      };
    }
  }
  if (t === `amps`) {
    let t = e * 1000;
    return {
      digits: t < 20 ? t.toFixed(2) : t.toFixed(1),
      unit: `mA`,
    };
  }
  return {
    digits: e.toFixed(e < 20 ? 2 : 1),
    unit: `V`,
  };
}
