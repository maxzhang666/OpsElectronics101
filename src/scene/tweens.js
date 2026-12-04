export var easings = {
  linear: (e) => e,
  inOutCubic: (e) => (e < 0.5 ? e * 4 * e * e : 1 - (e * -2 + 2) ** 3 / 2),
  outCubic: (e) => 1 - (1 - e) ** 3,
  outQuart: (e) => 1 - (1 - e) ** 4,
  inCubic: (e) => e * e * e,
  outBack: (e) => 1 + (e - 1) ** 3 * 2.70158 + (e - 1) ** 2 * 1.70158,
  inBack: (e) => e * 2.70158 * e * e - e * 1.70158 * e,
};
export var Tweens = class {
  constructor() {
    this.list = new Set();
    this.speed = 1;
  }
  add({
    duration: e = 600,
    delay: t = 0,
    easing: n = easings.inOutCubic,
    onUpdate: r,
    onComplete: i,
    onStart: a,
  }) {
    let o = {
      start: performance.now() + t * this.speed,
      duration: Math.max(1, e * this.speed),
      easing: n,
      onUpdate: r,
      onComplete: i,
      onStart: a,
      started: false,
      done: false,
      cancel: () => {
        o.done = true;
        this.list.delete(o);
      },
    };
    this.list.add(o);
    return o;
  }
  wait(e) {
    return new Promise((t) =>
      this.add({
        duration: 1,
        delay: e,
        onComplete: t,
      }),
    );
  }
  get active() {
    return this.list.size > 0;
  }
  update(e = performance.now()) {
    for (let t of [...this.list]) {
      if (e < t.start) {
        continue;
      }
      if (!t.started) {
        t.started = true;
        t.onStart?.();
      }
      let n = Math.min(1, (e - t.start) / t.duration);
      t.onUpdate?.(t.easing(n), n);
      if (n >= 1) {
        this.list.delete(t);
        t.done = true;
        t.onComplete?.();
      }
    }
  }
};
