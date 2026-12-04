import { translate } from "../i18n.js";
import { escapeHtml } from "./html.js";
import { renderIcon } from "./icons.js";
import { createParameterControl } from "./parameter-controls.js";

var Ks = [`overview`, `components`, `circuit`, `maths`];
function qs(e, t, n) {
  switch (t) {
    case `components`:
      return `
        <h2>${translate(`Components`)}</h2>
        <p class="sub">${translate(`What this circuit is built from.`)}</p>
        <ul class="parts-list">${e
          .components(n.values)
          .map(
            ([e, t, n]) =>
              `<li><span class="feature-icon">${renderIcon(e)}</span><span class="part-text"><b>${t}</b><small>${n}</small></span></li>`,
          )
          .join(``)}</ul>`;
    case `maths`:
      return `
        <h2>${translate(`The maths`)}</h2>
        <div class="maths">${e.maths(n.values, n.solved)}</div>`;
    default:
      return `
        <h2>${e.heading}</h2>
        ${e.lede
          .split(/\n\n/)
          .map((e) => `<p class="lede">${e}</p>`)
          .join(``)}
        <ul class="features">${e.features.map(([e, t]) => `<li><span class="feature-icon">${renderIcon(e)}</span><span>${t}</span></li>`).join(``)}</ul>`;
  }
}
var Js = () => `
  <div class="circuit-head">
    <h2>${translate(`Circuit`)}</h2>
    <div class="circuit-actions">
      <button class="btn-ghost circuit-open" type="button" aria-haspopup="dialog" aria-label="${translate(`Open the circuit larger`)}" title="${translate(`Open the circuit larger`)}">${renderIcon(`expand`)}</button>
      <button class="btn-ghost circuit-reset" type="button" aria-label="${translate(`Put the values back`)}" title="${translate(`Put the values back`)}">${renderIcon(`reset`)}</button>
      <button class="power-pill" type="button" aria-pressed="false"><span class="power-dot" aria-hidden="true"></span><span class="power-text">${translate(`Off`)}</span></button>
    </div>
  </div>
  <p class="sub circuit-sub"></p>
  <div class="circuit-globals" hidden></div>
  <div class="circuit-diagram"></div>
  <div class="part-controls" aria-live="polite"></div>`;
export var LessonPanel = class {
  constructor(e, t = {}) {
    this.root = e;
    this.hooks = t;
    this.tabs = [...e.querySelectorAll(`[role="tab"]`)];
    this.content = e.querySelector(`.info-content`);
    this.tab = `circuit`;
    this.exp = null;
    this.ctx = null;
    this.selected = null;
    this.controls = new Map();
    this.tabs.forEach((e, t) => {
      e.dataset.tab = Ks[t];
      e.addEventListener(`click`, () => this.setTab(Ks[t]));
      e.addEventListener(`keydown`, (e) => {
        if (e.key !== `ArrowRight` && e.key !== `ArrowLeft`) {
          return;
        }
        let n = (t + (e.key === `ArrowRight` ? 1 : Ks.length - 1)) % Ks.length;
        this.setTab(Ks[n]);
        this.tabs[n].focus();
      });
    });
    this.holding = null;
    let n = () => {
      this.holding &&=
        (this.hooks.onPress?.(this.holding, false),
        this.content.querySelectorAll(`.is-held`).forEach((e) => e.classList.remove(`is-held`)),
        null);
    };
    window.addEventListener(`pointerup`, n);
    window.addEventListener(`pointercancel`, n);
    window.addEventListener(`blur`, n);
    this.release = n;
  }
  relabel(e, t) {
    this.exp = e;
    this.ctx = t;
    this.shownKey = undefined;
    if (this.tab === `circuit`) {
      this.buildCircuit(false);
    } else {
      this.content.innerHTML = qs(e, this.tab, t);
    }
  }
  setExperiment(e, t) {
    this.release();
    this.exp = e;
    this.ctx = t;
    this.selected = null;
    this.paint(true);
  }
  update(e) {
    this.ctx = e;
    if (this.tab === `overview` || this.content.classList.contains(`is-out`)) {
      return;
    }
    if (this.tab === `circuit`) {
      this.paintCircuit();
      return;
    }
    let t = this.content.scrollTop;
    this.content.innerHTML = qs(this.exp, this.tab, e);
    this.content.scrollTop = t;
  }
  setTab(e) {
    if (e !== this.tab) {
      this.tab = e;
      this.paint(false);
    }
  }
  select(e) {
    if (!this.exp || !e) {
      return false;
    }
    let t = this.partKeyFor(e);
    if (t) {
      if (this.tab === `circuit`) {
        this.choose(t, {
          scroll: true,
        });
        return true;
      } else {
        this.selected = t;
        this.setTab(`circuit`);
        return true;
      }
    } else {
      return false;
    }
  }
  partKeyFor(e) {
    return (
      [
        ...this.exp
          .schematic(this.ctx.values, this.ctx.solved, this.ctx.powered)
          .matchAll(/data-part="([^"]+)"/g),
      ]
        .map((e) => e[1])
        .find((t) => t.split(` `).includes(e) && this.adjustable(t)) ?? null
    );
  }
  offer(e) {
    let t = e.split(` `);
    let n = t.map((e) => this.hooks.describe?.(e) ?? {});
    let r = [];
    for (let e of n) {
      for (let t of e.params ?? []) {
        if (!r.some((e) => e.key === t.key)) {
          r.push(t);
        }
      }
    }
    let i = n[0] ?? {};
    return {
      name: i.name ?? translate(`Part`),
      desc: i.desc ?? ``,
      params: r,
      power: n.find((e) => e.power)?.power ?? null,
      press: n.find((e) => e.press)?.press ?? null,
      pressId: t[n.findIndex((e) => e.press)] ?? null,
    };
  }
  adjustable(e) {
    let t = this.offer(e);
    return !!t.params.length || !!t.power || !!t.press;
  }
  paint(e) {
    this.tabs.forEach((e) => {
      let t = e.dataset.tab === this.tab;
      e.classList.toggle(`is-active`, t);
      e.setAttribute(`aria-selected`, String(t));
      e.tabIndex = t ? 0 : -1;
    });
    let t = this.content;
    t.classList.remove(`is-in`);
    t.classList.add(`is-out`);
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => {
        if (this.tab === `circuit`) {
          this.buildCircuit(e);
        } else {
          t.innerHTML = qs(this.exp, this.tab, this.ctx);
        }
        t.scrollTop = 0;
        t.classList.remove(`is-out`);
        t.offsetWidth;
        t.classList.add(`is-in`);
      },
      e ? 220 : 120,
    );
  }
  buildCircuit(e) {
    let t = this.content;
    t.innerHTML = Js();
    this.diagram = t.querySelector(`.circuit-diagram`);
    this.box = t.querySelector(`.part-controls`);
    this.sub = t.querySelector(`.circuit-sub`);
    this.pill = t.querySelector(`.power-pill`);
    this.globals = t.querySelector(`.circuit-globals`);
    this.globalControls = new Map();
    for (let e of this.exp.params ?? []) {
      if ((e.part !== `circuit` && !e.circuitTab) || this.globalControls.has(e.key)) {
        continue;
      }
      let { el: t, set: n } = createParameterControl(
        e,
        this.ctx.values[e.key],
        (e, t) => this.hooks.onParam?.(e, t),
        `gc`,
      );
      this.globals.append(t);
      this.globalControls.set(e.key, n);
    }
    this.globals.hidden = !this.globalControls.size;
    t.querySelector(`.circuit-reset`).addEventListener(`click`, () => this.hooks.onReset?.());
    let n = t.querySelector(`.circuit-open`);
    n.addEventListener(`click`, () => this.hooks.onOpen?.(n));
    this.pill.addEventListener(`click`, () => this.hooks.onPower?.(!this.ctx.powered));
    this.diagram.addEventListener(`pointerdown`, (e) => {
      let t = e.target.closest(`.part.is-adjustable`);
      if (t) {
        e.preventDefault();
        this.choose(t.dataset.part, {
          pick: true,
        });
        this.holdStart(t.dataset.part, t);
      }
    });
    this.diagram.addEventListener(`keydown`, (e) => {
      let t = e.target.closest(`.part.is-adjustable`);
      if (!!t && (e.key === `Enter` || e.key === ` `)) {
        e.preventDefault();
        this.choose(t.dataset.part, {
          pick: true,
          focus: true,
        });
      }
    });
    this.diagram.classList.toggle(`is-new`, !!e);
    if (!this.selected || !this.adjustable(this.selected)) {
      this.selected = this.defaultKey();
    }
    this.shownKey = undefined;
    this.paintCircuit();
  }
  defaultKey() {
    let e = [
      ...this.exp
        .schematic(this.ctx.values, this.ctx.solved, this.ctx.powered)
        .matchAll(/data-part="([^"]+)"/g),
    ].map((e) => e[1]);
    let t = this.exp.firstPart ?? this.exp.params?.find((e) => e.part !== `circuit`)?.part;
    return (
      e.find((e) => t && e.split(` `).includes(t)) ??
      e.find((e) => this.offer(e).press) ??
      e.find((e) => this.adjustable(e)) ??
      null
    );
  }
  paintCircuit() {
    if (!this.diagram) {
      return;
    }
    let { exp: e, ctx: t } = this;
    let n = e.power ?? `battery`;
    this.pill.hidden = n === `none`;
    this.pill.setAttribute(`aria-pressed`, String(!!t.powered));
    this.pill.classList.toggle(`is-on`, !!t.powered);
    let r =
      e.powerWords ??
      (n === `meter`
        ? {
            name: `Meter`,
            on: `on`,
            off: `off`,
            ask: `switch the meter on`,
          }
        : {
            name: `Power`,
            on: `on`,
            off: `off`,
            ask: `switch the power on`,
          });
    this.pill.querySelector(`.power-text`).textContent = translate(`${r.name} ${t.powered ? r.on : r.off}`);
    this.pill.title = `${translate(`${r.name}: ${t.powered ? r.off : r.on}`)} (${translate(`Space`)})`;
    this.sub.textContent =
      t.powered || n === `none`
        ? translate(`Click a highlighted part to change it.`)
        : translate(`Click a highlighted part to change it, and ${r.ask} to see what it does.`);
    this.diagram.innerHTML = e.schematic(t.values, t.solved, t.powered);
    for (let e of this.diagram.querySelectorAll(`.part`)) {
      let t = e.dataset.part;
      if (this.adjustable(t)) {
        e.classList.add(`is-adjustable`);
        e.classList.toggle(`is-selected`, t === this.selected);
        e.classList.toggle(`is-held`, t === this.holdingKey && !!this.holding);
        e.setAttribute(`tabindex`, `0`);
        e.setAttribute(`role`, `button`);
        e.setAttribute(`aria-label`, `${translate(`Change:`)} ${this.offer(t).name}`);
      }
    }
    this.focusKey &&=
      (this.diagram.querySelector(`.part[data-part="${this.focusKey}"]`)?.focus({
        preventScroll: true,
      }),
      null);
    for (let [e, n] of this.globalControls ?? []) {
      n(t.values[e]);
    }
    this.paintControls();
  }
  choose(e, { pick: t = false, focus: n = false, scroll: r = false } = {}) {
    if (!e || !this.adjustable(e)) {
      return;
    }
    let i = e !== this.selected;
    this.selected = e;
    if (n) {
      this.focusKey = e;
    }
    if (t) {
      this.hooks.onPick?.(e.split(` `)[0]);
    }
    if (i || n) {
      this.paintCircuit();
    }
    if (r) {
      this.box?.scrollIntoView({
        block: `nearest`,
        behavior: `smooth`,
      });
    }
  }
  holdStart(e, t) {
    let n = this.offer(e);
    if (n.press) {
      this.holding = n.pressId;
      this.holdingKey = e;
      t.classList.add(`is-held`);
      this.hooks.onPress?.(n.pressId, true);
    }
  }
  paintControls() {
    let e = this.box;
    let t = this.selected;
    let n = this.ctx.values;
    if (t !== this.shownKey) {
      this.shownKey = t;
      this.controls.clear();
      e.innerHTML = ``;
      e.hidden = !t;
      if (!t) {
        return;
      }
      let r = this.offer(t);
      e.innerHTML = `
        <header class="pc-head">
          <h3 class="pc-name"></h3>
        </header>
        <p class="pc-desc"></p>
        <div class="pc-rows"></div>`;
      let i = e.querySelector(`.pc-rows`);
      if (r.power) {
        let { el: e, set: t } = createParameterControl(
          {
            key: `__power`,
            type: `toggle`,
            label: translate(r.power === `meter` ? `Meter on` : `Power on`),
          },
          !!this.ctx.powered,
          (e, t) => this.hooks.onPower?.(t),
          `pc`,
        );
        i.append(e);
        this.controls.set(`__power`, t);
      }
      for (let e of r.params) {
        let { el: t, set: r } = createParameterControl(
          e,
          n[e.key],
          (e, t) => this.hooks.onParam?.(e, t),
          `pc`,
        );
        i.append(t);
        this.controls.set(e.key, r);
      }
      if (r.press) {
        let e = document.createElement(`button`);
        e.type = `button`;
        e.className = `pc-hold`;
        e.innerHTML = `${renderIcon(`button`)}<span>${r.press}</span>`;
        e.addEventListener(`pointerdown`, (n) => {
          n.preventDefault();
          this.holding = r.pressId;
          this.holdingKey = t;
          e.classList.add(`is-held`);
          this.hooks.onPress?.(r.pressId, true);
        });
        e.addEventListener(`keydown`, (n) => {
          if ((n.key === ` ` || n.key === `Enter`) && !n.repeat) {
            n.preventDefault();
            n.stopPropagation();
            this.holding = r.pressId;
            this.holdingKey = t;
            e.classList.add(`is-held`);
            this.hooks.onPress?.(r.pressId, true);
          }
        });
        e.addEventListener(`keyup`, (e) => {
          if (e.key === ` ` || e.key === `Enter`) {
            this.release();
          }
        });
        e.addEventListener(`blur`, () => this.release());
        i.append(e);
      }
    }
    if (!t) {
      return;
    }
    let r = this.offer(t);
    e.querySelector(`.pc-name`).innerHTML = escapeHtml(r.name);
    e.querySelector(`.pc-desc`).textContent = r.desc;
    this.controls.get(`__power`)?.(!!this.ctx.powered);
    for (let [e, t] of this.controls) {
      if (e !== `__power`) {
        t(n[e]);
      }
    }
  }
};
