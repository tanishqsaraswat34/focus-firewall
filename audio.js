"use strict";
// Audio is synthesized on the device and only unlocked by a user gesture.
const Sound = (() => {
  let ctx,
    master,
    enabled = true;
  const button = document.getElementById("sound");
  try {
    enabled = localStorage.getItem("ff-sound") !== "off";
  } catch {}
  function paint() {
    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? "Mute (M)" : "Enable sound (M)";
  }
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      if (!ctx) {
        ctx = new window.AudioContext();
        master = ctx.createGain();
        master.gain.value = 0.17;
        master.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {
      ctx = null;
    }
  }
  function tone(
    freq,
    delay,
    duration,
    volume = 0.28,
    type = "triangle",
    bend = 0,
  ) {
    if (!ctx || !enabled || ctx.state === "closed") return;
    const osc = ctx.createOscillator(),
      env = ctx.createGain(),
      now = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (bend) osc.frequency.exponentialRampToValueAtTime(bend, now + duration);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  function play(name, n = 0) {
    if (!enabled) return;
    switch (name) {
      case "start":
        [330, 494, 659].forEach((v, i) => tone(v, i * 0.09, 0.32));
        break;
      case "step": {
        const f = [330, 392, 440, 494, 523, 587, 659, 784][n - 1];
        tone(f, 0, 0.23, 0.38);
        tone(f * 1.5, 0.07, 0.28, 0.2);
        break;
      }
      case "ping":
        tone(234, 0, 0.18, 0.21, "sawtooth", 85);
        break;
      case "quiet":
        [262, 330, 392, 494].forEach((v, i) =>
          tone(v, i * 0.04, 1, 0.35, "sine"),
        );
        break;
      case "block":
        tone(570, 0, 0.18, 0.14, "sine", 820);
        break;
      case "storm":
        [0, 0.14].forEach((d) => tone(880, d, 0.125, 0.12, "square"));
        break;
      case "win":
        [523, 659, 784, 988, 1047, 1319].forEach((v, i) =>
          tone(v, i * 0.095, 0.6, 0.3),
        );
        break;
      case "loss":
        [392, 330, 247, 196].forEach((v, i) => tone(v, i * 0.14, 0.48, 0.25));
        break;
      case "ready":
        tone(587, 0, 0.35, 0.14);
        tone(784, 0.1, 0.38, 0.13);
        break;
    }
  }
  function toggle() {
    enabled = !enabled;
    unlock();
    if (master) master.gain.value = enabled ? 0.17 : 0;
    if (enabled) play("ready");
    paint();
    try {
      localStorage.setItem("ff-sound", enabled ? "on" : "off");
    } catch {}
  }
  button.onclick = toggle;
  paint();
  return { unlock, play, toggle };
})();
