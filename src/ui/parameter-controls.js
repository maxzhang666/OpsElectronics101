import { translate } from "../i18n.js";

function formatParameterValue(e, t) {
  if (e.unit) {
    if (e.unit === `%` || e.unit === `°`) {
      return `${t}${e.unit}`;
    } else {
      return `${t} ${e.unit}`;
    }
  } else {
    return String(t);
  }
}
export function createParameterControl(e, t, n, r = `ctl`) {
  let i = document.createElement(`div`);
  i.className = `insp-row is-${e.type}`;
  i.dataset.key = e.key;
  let a = `${r}-${e.key}`;
  if (e.type === `range`) {
    i.innerHTML = `
      <label for="${a}"><span>${e.label}</span><output></output></label>
      <input id="${a}" type="range" min="${e.min}" max="${e.max}" step="${e.step ?? 1}" />
      ${e.hint ? `<p class="insp-note">${e.hint}</p>` : ``}`;
    let r = i.querySelector(`input`);
    let o = i.querySelector(`output`);
    if (e.tint) {
      r.style.setProperty(`--accent`, e.tint);
    }
    r.addEventListener(`input`, () => n(e.key, Number(r.value)));
    let s = (t) => {
      if (document.activeElement !== r || Number(r.value) !== t) {
        r.value = t;
      }
      let n = e.step ?? 1;
      o.textContent = translate(formatParameterValue(e, +(Math.round(t / n) * n).toFixed(2)));
      r.style.setProperty(`--fill`, `${((t - e.min) / (e.max - e.min)) * 100}%`);
    };
    s(t);
    return {
      el: i,
      set: s,
    };
  }
  if (e.type === `toggle`) {
    i.innerHTML = `
      <label class="insp-switch"><input id="${a}" type="checkbox" role="switch" /><span class="track"><span class="knob"></span></span><span>${e.label}</span></label>`;
    let r = i.querySelector(`input`);
    r.addEventListener(`change`, () => n(e.key, r.checked));
    let o = (e) => {
      r.checked = !!e;
    };
    o(t);
    return {
      el: i,
      set: o,
    };
  }
  let o = e.type === `swatch`;
  i.innerHTML = `
    <div class="insp-label"><span>${e.label}</span>${o ? `<output></output>` : ``}</div>
    <div class="${o ? `swatches${e.options.length > 7 ? ` is-many` : ``}` : `seg`}" role="radiogroup" aria-label="${e.label}"></div>
    <p class="insp-note"></p>`;
  let s = i.querySelector(`[role="radiogroup"]`);
  let c = i.querySelector(`.insp-note`);
  let l = i.querySelector(`output`);
  let u = e.options.map((t) => {
    let r = document.createElement(`button`);
    r.type = `button`;
    r.setAttribute(`role`, `radio`);
    if (o) {
      r.className = `swatch`;
      r.style.setProperty(`--c`, t.color);
      r.setAttribute(`aria-label`, t.label);
      r.title = t.label;
    } else {
      r.textContent = t.label;
    }
    r.addEventListener(`click`, () => n(e.key, t.value));
    s.append(r);
    return r;
  });
  s.addEventListener(`keydown`, (t) => {
    let r = {
      ArrowLeft: -1,
      ArrowUp: -1,
      ArrowRight: 1,
      ArrowDown: 1,
    }[t.key];
    if (!r) {
      return;
    }
    t.preventDefault();
    let i = u.indexOf(document.activeElement);
    let a = (Math.max(0, i) + r + u.length) % u.length;
    u[a].focus();
    n(e.key, e.options[a].value);
  });
  let d = (t) => {
    let n = e.options.find((e) => e.value === t);
    u.forEach((n, r) => {
      let i = e.options[r].value === t;
      n.classList.toggle(`is-on`, i);
      n.setAttribute(`aria-checked`, String(i));
    });
    if (l) {
      l.textContent = n?.label ?? (o ? translate(`Custom`) : ``);
    }
    c.textContent = n?.note ?? ``;
    c.hidden = !n?.note;
  };
  d(t);
  return {
    el: i,
    set: d,
  };
}
