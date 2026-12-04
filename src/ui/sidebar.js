import { languageBadge, translate } from "../i18n.js";
import { renderIcon } from "./icons.js";

export var Sidebar = class {
  constructor(e, t, n) {
    this.root = e;
    this.flyout = t;
    this.api = n;
    this.open = null;
    this.toggleBtn = e.querySelector(`.side-toggle`);
    this.toggleBtn.addEventListener(`click`, () => this.setExpanded(!e.classList.contains(`is-open`)));
    for (let t of e.querySelectorAll(`[data-nav]`)) {
      t.addEventListener(`click`, (e) => {
        e.preventDefault();
        this.act(t.dataset.nav, t);
      });
    }
    document.addEventListener(`pointerdown`, (e) => {
      if (this.open) {
        if (!e.target.closest(`.flyout`) && !e.target.closest(`[data-nav]`)) {
          this.close();
        }
      }
    });
  }
  setExpanded(e) {
    this.root.classList.toggle(`is-open`, e);
    this.toggleBtn.setAttribute(`aria-expanded`, String(e));
    this.toggleBtn.setAttribute(`aria-label`, translate(e ? `Collapse sidebar` : `Expand sidebar`));
    this.flyout.classList.toggle(`beside-open`, e);
  }
  act(e, t) {
    if (e === `home`) {
      this.close();
      this.api.home();
    } else if (this.open === e) {
      this.close();
    } else {
      this.show(e, t);
    }
  }
  setLanguage(e) {
    let t = this.root.querySelector(`.side-lang`);
    if (t) {
      t.textContent = languageBadge(e);
    }
    this.setExpanded(this.root.classList.contains(`is-open`));
    this.refresh();
  }
  setActive(e, t) {
    this.root.querySelector(`[data-nav="${e}"]`)?.parentElement.classList.toggle(`is-on`, t);
  }
  close() {
    if (this.open) {
      this.setActive(this.open, false);
      this.open = null;
      this.flyout.classList.remove(`is-open`);
    }
  }
  refresh() {
    if (this.open) {
      this.show(this.open, null, true);
    }
  }
  show(e, t, n = false) {
    if (this.open && this.open !== e) {
      this.setActive(this.open, false);
    }
    this.open = e;
    this.setActive(e, true);
    let r = this.flyout;
    if (t) {
      r.style.setProperty(`--top`, `${Math.max(40, t.parentElement.offsetTop - 6)}px`);
    }
    r.dataset.kind = e;
    r.innerHTML = this[`render_${e}`]();
    this.bind(e);
    if (getComputedStyle(r).position === `absolute` && r.offsetParent) {
      let e = parseFloat(r.style.getPropertyValue(`--top`)) || 140;
      let t = r.offsetParent.clientHeight - 16;
      if (e + r.offsetHeight > t) {
        r.style.setProperty(`--top`, `${Math.max(16, t - r.offsetHeight)}px`);
      }
    }
    if (!n) {
      r.classList.remove(`is-open`);
      r.offsetWidth;
    }
    r.classList.add(`is-open`);
  }
  render_lessons() {
    let { tutorial: e, current: t, done: n, comingSoon: r } = this.api.state();
    let i = e.experiments;
    return `
      <header><h2>${e.title}</h2><span>${translate(`${i.filter((e) => n.has(e.id)).length}/${i.length} done`)}</span></header>
      <ol class="fly-list">${i
        .map(
          (e, r) => `
        <li><button data-lesson="${e.id}" class="${e.id === t ? `is-current` : ``}">
          <span class="fly-num">${n.has(e.id) ? renderIcon(`check`) : r + 1}</span>
          <span class="fly-text"><b>${e.title}</b><small>${e.heading === e.title ? `${e.lede.split(`. `)[0]}.` : e.heading}</small></span>
        </button></li>`,
        )
        .join(``)}</ol>
      ${r.length ? `<p class="fly-soon">${translate(`Coming next:`)} ${r.join(` · `)}</p>` : ``}`;
  }
  render_parts() {
    let e = this.api.parts();
    return `
      <header><h2>${translate(`Components`)}</h2><span>${translate(`${e.filter((e) => e.inUse).length} in this circuit`)}</span></header>
      <ul class="fly-list">${e
        .map(
          (e, t) => `
        <li><button data-part="${t}" class="${e.inUse ? `is-used` : ``}">
          <span class="fly-num">${renderIcon(`focus`)}</span>
          <span class="fly-text"><b>${translate(e.name)}</b><small>${translate(e.desc)}</small></span>
        </button></li>`,
        )
        .join(``)}</ul>`;
  }
  render_settings() {
    let e = this.api.settings();
    let t = (t, n, r) => `
      <li><label class="switch">
        <span class="fly-text"><b>${translate(n)}</b><small>${translate(r)}</small></span>
        <input type="checkbox" data-setting="${t}" ${e[t] ? `checked` : ``} />
        <span class="switch-track"><span></span></span>
      </label></li>`;
    return `
      <header><h2>${translate(`Settings`)}</h2></header>
      <ul class="fly-list">
        ${t(`labels`, `Callout labels`, `Cards and pointers around the 3D view`)}
        ${t(`flow`, `Show the current`, `Moving dots along the wires while the power is on`)}
        ${t(`grid`, `Floor grid`, `The faint grid under the bench`)}
        ${t(`autoRotate`, `Turntable`, `Turn a quarter every few seconds when idle`)}
        ${t(`reducedMotion`, `Reduce motion`, `Near-instant transitions`)}
      </ul>
      <button class="fly-reset" data-reset>${translate(`Reset progress`)}</button>`;
  }
  render_language() {
    let { list: e, current: t } = this.api.languages();
    return `
      <header><h2>${translate(`Language`)}</h2></header>
      <ul class="fly-list" style="--rows: ${Math.ceil(e.length / 2)}">${e
        .map(
          (e) => `
        <li><button data-lang="${e.code}" lang="${e.tag ?? e.code}" class="${e.code === t ? `is-current` : ``}" aria-pressed="${e.code === t}">
          <span class="fly-num">${e.code === t ? renderIcon(`check`) : languageBadge(e.code)}</span>
          <span class="fly-text"><b>${e.name}</b><small>${e.note}</small></span>
        </button></li>`,
        )
        .join(``)}</ul>`;
  }
  bind(e) {
    let t = this.flyout;
    if (e === `lessons`) {
      t.querySelectorAll(`[data-lesson]`).forEach((e) =>
        e.addEventListener(`click`, () => {
          this.close();
          this.api.selectLesson(e.dataset.lesson);
        }),
      );
    }
    if (e === `parts`) {
      let e = this.api.parts();
      t.querySelectorAll(`[data-part]`).forEach((t) =>
        t.addEventListener(`click`, () => this.api.focusPart(e[Number(t.dataset.part)])),
      );
    }
    if (e === `language`) {
      t.querySelectorAll(`[data-lang]`).forEach((e) =>
        e.addEventListener(`click`, async () => {
          if (!e.classList.contains(`is-current`)) {
            e.classList.add(`is-loading`);
            await this.api.setLanguage(e.dataset.lang);
            this.refresh();
          }
        }),
      );
    }
    if (e === `settings`) {
      t.querySelectorAll(`[data-setting]`).forEach((e) =>
        e.addEventListener(`change`, () => this.api.setSetting(e.dataset.setting, e.checked)),
      );
      t.querySelector(`[data-reset]`).addEventListener(`click`, () => {
        this.api.resetProgress();
        this.refresh();
      });
    }
  }
};
