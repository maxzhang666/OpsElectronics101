import { translate } from "../i18n.js";
import { renderIcon } from "./icons.js";

var Xs = {
  board: 84,
  dmm: 62,
  loop: 80,
  materials: 78,
  ohm: 76,
  types: 80,
  acdc: 74,
  resistor: 78,
  bands: 80,
  series: 84,
  parallel: 80,
  meter: 62,
  pot: 66,
  led: 48,
  leds: 84,
  link: 70,
  diode: 78,
  twoleds: 76,
  cap: 56,
  cappair: 68,
  delay: 74,
  smooth: 70,
  tank: 56,
  cells: 80,
  capled: 70,
  capflash: 84,
  ceramic: 50,
  button: 66,
  slide: 66,
  slides: 84,
  twoway: 88,
  npn: 52,
  npnpot: 76,
  pnp: 66,
  gain: 80,
  touch: 70,
  not: 80,
  ldr: 48,
  night: 72,
  therm: 48,
  reed: 84,
  heat: 72,
  trim: 72,
  hall: 72,
};
var Qs = (e) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${e}" /></svg>`;
export var LessonBar = class {
  constructor(e, { tutorials: t, comingSoon: n = [], onSelect: r, onTutorial: i, onStep: a }) {
    this.section = e;
    this.list = e.querySelector(`.lesson-list`);
    this.tutorials = t;
    this.comingSoon = n;
    this.onSelect = r;
    this.onTutorial = i;
    this.done = new Set(this.load());
    this.tutorial = null;
    this.active = null;
    this.pick = e.querySelector(`.tutorial-pick`);
    this.menu = e.querySelector(`.tutorial-menu`);
    this.pick.addEventListener(`click`, () => this.toggleMenu());
    document.addEventListener(`pointerdown`, (e) => {
      if (!this.menu.hidden && !e.target.closest(`.lesson-head`)) {
        this.toggleMenu(false);
      }
    });
    this.menu.addEventListener(`keydown`, (e) => {
      if (e.key === `Escape`) {
        e.stopPropagation();
        this.toggleMenu(false);
        this.pick.focus();
      }
    });
    e.querySelector(`.lesson-prev`).addEventListener(`click`, () => a(-1));
    e.querySelector(`.lesson-next`).addEventListener(`click`, () => a(1));
    this.setupScroll();
  }
  setTutorial(e) {
    if (e === this.tutorial) {
      return null;
    }
    this.tutorial = e;
    this.pick.querySelector(`.tutorial-name`).textContent = e.title;
    this.pick.querySelector(`.tutorial-icon`).innerHTML = renderIcon(e.icon);
    this.list.innerHTML = e.experiments
      .map(
        (e, t) => `
        <li class="lesson" role="button" tabindex="0" data-id="${e.id}" style="--tw: ${Xs[e.thumb] ?? 76}" aria-label="${translate(`Lesson ${t + 1}`)}: ${e.title}">
          <img class="lesson-thumb" data-thumb="${e.thumb}" alt="" />
          <span class="lesson-title">${e.cardTitle}</span>
          <span class="lesson-done" aria-hidden="true">${renderIcon(`check`)}</span>
          <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5.5 6.5 6.5L9 18.5" /></svg>
        </li>`,
      )
      .join(``);
    this.items = [...this.list.children];
    for (let e of this.items) {
      let t = () => {
        if (!this.dragged) {
          this.onSelect(e.dataset.id);
        }
      };
      e.addEventListener(`click`, t);
      e.addEventListener(`keydown`, (e) => {
        if (e.key === `Enter` || e.key === ` `) {
          e.preventDefault();
          t();
        }
      });
    }
    this.renderMenu();
    this.paintDone();
    requestAnimationFrame(() => this.edges?.());
    return [...this.list.querySelectorAll(`[data-thumb]`)];
  }
  relabel() {
    let e = this.tutorial;
    this.tutorial = null;
    this.scrollBack?.setAttribute(`aria-label`, translate(`Scroll back`));
    this.scrollOn?.setAttribute(`aria-label`, translate(`Scroll on`));
    if (!e) {
      return null;
    }
    let t = new Map(
      [...this.list.querySelectorAll(`img.is-ready[data-thumb]`)].map((e) => [e.dataset.thumb, e.src]),
    );
    let n = this.setTutorial(e);
    for (let e of n) {
      let n = t.get(e.dataset.thumb);
      if (n) {
        e.src = n;
        e.classList.add(`is-ready`);
      }
    }
    return n;
  }
  renderMenu() {
    let e = (e) => e.experiments.filter((e) => this.done.has(e.id)).length;
    this.menu.innerHTML = `
      ${this.tutorials
        .map(
          (t) => `
        <button role="option" class="tut${t === this.tutorial ? ` is-current` : ``}" aria-selected="${t === this.tutorial}" data-tutorial="${t.id}">
          <span class="tut-icon">${renderIcon(t.icon)}</span>
          <span class="tut-text"><b>${t.title}</b><small>${translate(`${t.experiments.length} lessons`)}</small></span>
          <span class="tut-count">${e(t)}/${t.experiments.length}</span>
        </button>`,
        )
        .join(``)}
      ${this.comingSoon
        .map(
          (e) => `
        <div class="tut is-soon" aria-disabled="true">
          <span class="tut-icon">${renderIcon(`lock`)}</span>
          <span class="tut-text"><b>${e}</b><small>${translate(`Coming soon`)}</small></span>
        </div>`,
        )
        .join(``)}`;
    this.menu.querySelectorAll(`[data-tutorial]`).forEach((e) =>
      e.addEventListener(`click`, () => {
        this.toggleMenu(false);
        this.onTutorial(e.dataset.tutorial);
      }),
    );
  }
  toggleMenu(e) {
    let t = e ?? this.menu.hidden;
    if (t !== !this.menu.hidden) {
      if (t) {
        this.renderMenu();
      }
      this.menu.hidden = !t;
      this.pick.setAttribute(`aria-expanded`, String(t));
      this.section.classList.toggle(`menu-open`, t);
      if (t) {
        this.menu.querySelector(`.is-current`)?.focus({
          preventScroll: true,
        });
      }
    }
  }
  setupScroll() {
    let e = this.list;
    let t = this.section;
    let n = document.createElement(`button`);
    n.className = `lesson-step prev`;
    n.setAttribute(`aria-label`, translate(`Scroll back`));
    this.scrollBack = n;
    n.innerHTML = Qs(`m15 5.5-6.5 6.5 6.5 6.5`);
    let r = document.createElement(`button`);
    r.className = `lesson-step next`;
    r.setAttribute(`aria-label`, translate(`Scroll on`));
    this.scrollOn = r;
    r.innerHTML = Qs(`m9 5.5 6.5 6.5L9 18.5`);
    e.parentElement.append(n, r);
    let i = (t) =>
      e.scrollBy({
        left: t * e.clientWidth * 0.7,
        behavior: `smooth`,
      });
    n.addEventListener(`click`, () => i(-1));
    r.addEventListener(`click`, () => i(1));
    let a = () => {
      let n = e.scrollWidth - e.clientWidth;
      t.classList.toggle(`can-left`, e.scrollLeft > 2);
      t.classList.toggle(`can-right`, e.scrollLeft < n - 2);
    };
    e.addEventListener(`scroll`, a, {
      passive: true,
    });
    window.addEventListener(`resize`, a);
    this.edges = a;
    e.addEventListener(
      `wheel`,
      (t) => {
        if (e.scrollWidth <= e.clientWidth) {
          return;
        }
        let n = Math.abs(t.deltaX) > Math.abs(t.deltaY) ? t.deltaX : t.deltaY;
        if (n) {
          t.preventDefault();
          e.scrollLeft += t.deltaMode === 1 ? n * 16 : n;
        }
      },
      {
        passive: false,
      },
    );
    let o = null;
    e.addEventListener(`pointerdown`, (t) => {
      if (t.pointerType === `mouse` && t.button === 0) {
        o = {
          x: t.clientX,
          left: e.scrollLeft,
          moved: false,
        };
        this.dragged = false;
      }
    });
    window.addEventListener(`pointermove`, (t) => {
      if (!o) {
        return;
      }
      let n = e.getBoundingClientRect().width / e.offsetWidth || 1;
      let r = (t.clientX - o.x) / n;
      if (!o.moved && Math.abs(r) > 5) {
        o.moved = true;
        e.classList.add(`is-dragging`);
      }
      if (o.moved) {
        e.scrollLeft = o.left - r;
      }
    });
    window.addEventListener(`pointerup`, () => {
      if (o) {
        this.dragged = o.moved;
        o = null;
        e.classList.remove(`is-dragging`);
        setTimeout(() => {
          this.dragged = false;
        }, 0);
      }
    });
  }
  reveal(e, t = true) {
    let n = this.list;
    let r = e.offsetLeft - n.offsetLeft;
    let i = r + e.offsetWidth;
    let a = null;
    if (r - 40 < n.scrollLeft) {
      a = r - 40;
    } else if (i + 40 > n.scrollLeft + n.clientWidth) {
      a = i + 40 - n.clientWidth;
    }
    if (a !== null) {
      n.scrollTo({
        left: Math.max(0, a),
        behavior: t ? `smooth` : `auto`,
      });
    }
  }
  load() {
    try {
      return JSON.parse(localStorage.getItem(`learn-electronics:done`) ?? `[]`);
    } catch {
      return [];
    }
  }
  setActive(e, { first: t = false, last: n = false } = {}) {
    this.active = e;
    for (let t of this.items) {
      let n = t.dataset.id === e;
      t.classList.toggle(`is-active`, n);
      t.setAttribute(`aria-current`, n ? `step` : `false`);
      if (n) {
        requestAnimationFrame(() => this.reveal(t, this.revealed));
      }
    }
    this.revealed = true;
    this.section.querySelector(`.lesson-prev`).disabled = t;
    this.section.querySelector(`.lesson-next`).disabled = n;
    this.paintDone();
  }
  complete(e) {
    return !this.done.has(e) && (this.done.add(e), this.save(), this.paintDone(e), true);
  }
  save() {
    try {
      localStorage.setItem(`learn-electronics:done`, JSON.stringify([...this.done]));
    } catch {}
  }
  paintDone(e) {
    for (let t of this.items ?? []) {
      let n = this.done.has(t.dataset.id);
      t.classList.toggle(`is-done`, n);
      t.classList.toggle(`is-todo`, !n && t.dataset.id !== this.active);
      if (t.dataset.id === e) {
        t.classList.remove(`just-done`);
        t.offsetWidth;
        t.classList.add(`just-done`);
      }
    }
  }
};
