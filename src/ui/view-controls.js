export var ViewControls = class {
  constructor(e, { onTurn: t, onZoom: n, onReset: r, onTop: i }) {
    this.root = e;
    this.needle = e.querySelector(`.compass-needle`);
    this.resetBtn = e.querySelector(`[data-view="reset"]`);
    e.querySelector(`[data-view="left"]`).addEventListener(`click`, () => t(-1));
    e.querySelector(`[data-view="right"]`).addEventListener(`click`, () => t(1));
    e.querySelector(`[data-view="out"]`).addEventListener(`click`, () => n(1 / 1.35));
    e.querySelector(`[data-view="in"]`).addEventListener(`click`, () => n(1.35));
    this.resetBtn.addEventListener(`click`, () => r());
    this.topBtn = e.querySelector(`[data-view="top"]`);
    this.topBtn.addEventListener(`click`, () => i());
    this.hint = e.querySelector(`.view-hint`);
  }
  setTop(e) {
    this.topBtn.setAttribute(`aria-pressed`, String(e));
    this.topBtn.title = e ? `Back to the angled view (T)` : `View from above (T)`;
  }
  startHint() {
    if (!this.hintTimer && !this.hint?.classList.contains(`is-gone`)) {
      this.hintTimer = setTimeout(() => this.dismissHint(), 9000);
    }
  }
  dismissHint() {
    clearTimeout(this.hintTimer);
    this.hint?.classList.add(`is-gone`);
  }
  update(e, t) {
    this.needle.style.transform = `rotate(${-e}deg)`;
    this.root.classList.toggle(`is-away`, !t);
  }
};
