import { translate } from "../i18n.js";

export var LoadingScreen = class {
  constructor(e) {
    this.root = e;
    this.fill = e?.querySelector(`.loader-fill`);
    this.label = e?.querySelector(`.loader-step`);
    this.value = 0;
    this.closed = !e;
  }
  step(e, t) {
    if (!this.closed) {
      if (e) {
        this.label.textContent = translate(e);
      }
      if (t > this.value) {
        this.value = t;
        this.fill.style.transform = `scaleX(${t})`;
      }
    }
  }
  done() {
    if (this.closed) {
      return Promise.resolve();
    } else {
      this.closed = true;
      this.step(`Ready`, 1);
      document.documentElement.classList.remove(`is-loading`);
      this.root.classList.add(`is-done`);
      return new Promise((e) => {
        let t = () => {
          this.root.remove();
          e();
        };
        let n = parseFloat(getComputedStyle(this.root).transitionDuration) * 1000 || 0;
        setTimeout(t, n + 50);
      });
    }
  }
  fail(e) {
    if (this.root) {
      this.closed = true;
      this.root.classList.add(`is-failed`);
      this.label.textContent = translate(e);
    }
  }
};
