var u_ = null;
var d_ = null;
var f_ = null;
export function unlockAudio(e) {
  try {
    u_ ??= new (window.AudioContext || window.webkitAudioContext)();
    if (u_.state === `suspended`) {
      u_.resume();
    }
    if (!d_) {
      d_ = u_.createOscillator();
      d_.type = `square`;
      f_ = u_.createGain();
      f_.gain.value = 0;
      d_.connect(f_).connect(u_.destination);
      d_.start();
      f_.gain.setTargetAtTime(0.03, u_.currentTime, 0.02);
    }
    d_.frequency.setTargetAtTime(e, u_.currentTime, 0.015);
  } catch {}
}
export function m_() {
  if (!d_) {
    return;
  }
  let e = d_;
  let t = f_;
  d_ = null;
  f_ = null;
  try {
    t.gain.setTargetAtTime(0, u_.currentTime, 0.02);
    e.stop(u_.currentTime + 0.2);
  } catch {}
}
export function setupAudioCleanup() {
  if (typeof document < `u`) {
    document.addEventListener(`visibilitychange`, () => document.hidden && m_());
  }
}
