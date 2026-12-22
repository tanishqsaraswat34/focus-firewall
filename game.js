"use strict";
const $ = (id) => document.getElementById(id),
  c = $("g"),
  x = c.getContext("2d"),
  keys = new Set();
const steps = [
  "Outline",
  "Sketch",
  "Build",
  "Artwork",
  "Sound",
  "Test",
  "Fix",
  "Submit",
];
const labels = [
  "Group chat",
  "New like",
  "One reel?",
  "Quick call?",
  "You there?",
  "7 replies",
  "@everyone",
];
const storms = [10, 26, 42];
// Plan waves by rooftop arrival, accounting for the faster fall as time passes.
const landing = () => elapsed + 390 / (135 + elapsed);
const compact = () =>
  window.matchMedia("(max-width: 600px)").matches &&
  !window.matchMedia("(orientation: landscape) and (max-height: 590px)")
    .matches;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let W = compact() ? 480 : 960,
  state = "ready",
  items = [],
  player = W / 2,
  focus = 100,
  score = 0,
  time = 60,
  cool = 0,
  shield = 0,
  spawn = 0,
  elapsed = 0,
  last = 0,
  raf = 0,
  flash = 0;
let blocked = 0,
  hits = 0,
  feedback = [],
  misses = 0,
  particles = [],
  streak = 0,
  warned = 0,
  lastMove = -1,
  missedTasks = 0,
  activePointer = null;
let best = 0,
  points = 0,
  readyFrame = 0;
const demoMode = window.location?.search === "?run=116";
let route = 0,
  seed = 0,
  accumulator = 0;
function random() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
function newRoute() {
  if (demoMode) window.location.href = "index.html";
  else start();
}
try {
  best = Math.max(0, Number(localStorage.getItem("ff-best-v4")) || 0);
} catch {}
function resolution() {
  const scale = window.devicePixelRatio > 1 ? 2 : 1;
  c.width = W * scale;
  c.height = 520 * scale;
  x.setTransform(scale, 0, 0, scale, 0, 0);
  x.imageSmoothingEnabled = false;
}
resolution();
let portrait = window.matchMedia("(orientation: portrait)").matches;
function resizeField() {
  // A hidden or minimized surface can temporarily report an empty viewport.
  if (window.innerWidth === 0 || window.innerHeight === 0) return;
  const width = compact() ? 480 : 960;
  const rotated = window.matchMedia("(orientation: portrait)").matches;
  if ((width !== W || rotated !== portrait) && state === "playing") pause();
  portrait = rotated;
  if (width !== W) {
    player = 45 + ((player - 45) * (width - 90)) / (W - 90);
    for (const i of items) i.x = 65 + ((i.x - 65) * (width - 130)) / (W - 130);
    W = width;
    feedback = [];
    particles = [];
  }
  resolution();
  draw();
}
window.addEventListener("resize", resizeField);
function remaining(t, dt) {
  return t - dt < 1e-8 ? 0 : t - dt;
}
function announce(text, color) {
  feedback.push({
    text,
    color,
    x: Math.max(80, Math.min(W - 80, player)),
    life: 0.82,
  });
  if (feedback.length > 2) feedback.shift();
  if (!reduced)
    for (let n = 0; n < 12; n++) {
      const theta = n * 2.4;
      particles.push({
        x: player,
        y: 380,
        dx: Math.cos(theta) * (50 + n * 10),
        dy: Math.sin(theta) * 70 - 105,
        color,
        life: 0.48,
      });
    }
}
function incoming() {
  return storms.some((t) => elapsed >= t - 1.5 && elapsed < t);
}
function storm() {
  return storms.some((t) => landing() >= t && landing() < t + 4.2);
}
function spawnCard() {
  // Ignore a file once it reaches the catch line. Drops stay independent of the player's route.
  const active = items.find((i) => i.task && i.y <= 360);
  const task = !active && (random() < 0.55 || elapsed < 2 || misses >= 2);
  misses = active || task ? 0 : misses + 1;
  const speed = task ? 115 : 135 + elapsed;
  let pos = 65 + random() * (W - 130);
  // Avoid covering the file when a faster message passes it.
  if (
    active &&
    Math.abs(pos - active.x) < 126 &&
    (active.y + 30) / (speed - active.speed) < 440 / speed + 0.5
  ) {
    pos = active.x < W / 2 ? active.x + 132 : active.x - 132;
  }
  items.push({
    x: pos,
    y: -30,
    task,
    label: task ? steps[score] : labels[Math.floor(random() * labels.length)],
    speed,
  });
}
function status(msg) {
  $("msg").textContent = msg;
}
function sync() {
  const playing = state === "playing",
    paused = state === "paused";
  $("pause").hidden = !playing;
  $("pauseMenu").hidden = !paused;
  $("record").hidden = playing || paused;
  $("record").textContent = best
    ? "BEST  " + best.toLocaleString("en-US")
    : "8 STEPS  /  60 SEC";
  const btn = $("shield");
  btn.hidden = !playing && !paused;
  btn.disabled = !playing || cool > 0;
  const txt =
    shield > 0
      ? "Quiet · " + Math.ceil(shield) + "s"
      : cool > 0
        ? "Ready in " + Math.ceil(cool) + "s"
        : "Do Not Disturb";
  if (btn.textContent !== txt) btn.textContent = txt;
  if (shield) btn.classList.add("on");
  else btn.classList.remove("on");
}
function focusGame() {
  c.focus({ preventScroll: true });
}
$("sound").addEventListener("click", () => {
  if (state === "playing") focusGame();
});
function start(replay = false) {
  if (!replay || !route)
    route = demoMode ? 116 : 1 + Math.floor(Math.random() * 2147483646);
  seed = route;
  accumulator = 0;
  cancelAnimationFrame(raf);
  cancelAnimationFrame(readyFrame);
  Sound.unlock();
  Sound.play("start");
  blocked = hits = misses = streak = warned = missedTasks = points = 0;
  activePointer = null;
  lastMove = -1;
  feedback = [];
  items = [];
  particles = [];
  keys.clear();
  player = W / 2;
  focus = 100;
  score = 0;
  time = 60;
  cool = shield = elapsed = flash = 0;
  spawn = 0.12;
  state = "playing";
  $("overlay").classList.add("hidden");
  $("overlay").hidden = true;
  $("results").hidden = true;
  status("Catch Outline. Dodge pink messages.");
  last = performance.now();
  sync();
  draw();
  focusGame();
  const rect = $("machine").getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > window.innerHeight)
    $("machine").scrollIntoView({ block: "center" });
  raf = requestAnimationFrame(loop);
}
function boundary() {
  if (state !== "playing" || cool > 0) return;
  shield = 6;
  cool = 16;
  Sound.play("quiet");
  status("Quiet time. Pings can’t hurt you.");
  sync();
  focusGame();
}
function finish(won) {
  state = "ended";
  keys.clear();
  cancelAnimationFrame(raf);
  activePointer = null;
  points = won
    ? 800 + Math.floor(time) * 10 + Math.ceil(focus) * 5
    : score * 100;
  const record = won && points > best;
  if (record) {
    best = points;
    try {
      localStorage.setItem("ff-best-v4", String(best));
    } catch {}
  }
  Sound.play(won ? "win" : "loss");
  $("label").textContent = won
    ? record
      ? "NEW PERSONAL BEST"
      : "SUBMITTED ON TIME"
    : "SESSION OVER";
  $("title").textContent = won
    ? "Project complete!"
    : focus <= 0
      ? "Out of focus"
      : "Time’s up";
  $("desc").textContent =
    score +
    "/8 steps · " +
    Math.ceil(focus) +
    "% focus · " +
    Math.floor(time) +
    "s left · " +
    blocked +
    " blocked";
  $("best").textContent =
    points.toLocaleString("en-US") +
    " pts · " +
    hits +
    (hits === 1 ? " hit" : " hits");
  $("playText").textContent = "Retry route";
  $("another").hidden = false;
  $("results").hidden = false;
  $("overlay").hidden = false;
  $("overlay").classList.remove("hidden");
  $("overlay").classList.add("finished");
  status(
    won
      ? hits === 0
        ? "Clean run! You finished without taking a single hit."
        : blocked
          ? "Quiet time saved you from " +
            blocked +
            (blocked === 1 ? " interruption." : " interruptions.")
          : "Next run, try Do Not Disturb when the chat lights up."
      : focus <= 0
        ? "Try quiet time when the pink messages reach the rooftop."
        : "Missed a file? The next green one repeats that step.",
  );
  sync();
  $("start").focus({ preventScroll: true });
}
function pause() {
  if (state === "playing") {
    state = "paused";
    cancelAnimationFrame(raf);
    keys.clear();
    activePointer = null;
    draw();
    status("The clock is paused.");
    sync();
    $("resume").focus({ preventScroll: true });
  } else if (state === "paused" && !$("manual").open && !document.hidden) {
    state = "playing";
    last = performance.now();
    raf = requestAnimationFrame(loop);
    status("Next file · " + steps[score]);
    sync();
    focusGame();
  }
}
function tick(dt) {
  if (state !== "playing") return;
  elapsed += dt;
  time = remaining(time, dt);
  if (time <= 0) {
    finish(false);
    return;
  }
  focus = Math.max(0, focus - dt * 0.32);
  if (focus <= 0) {
    finish(false);
    return;
  }
  const beforeShield = Math.ceil(shield),
    beforeCool = Math.ceil(cool),
    wasProtected = shield > 0,
    wasCooling = cool > 0;
  shield = remaining(shield, dt);
  cool = remaining(cool, dt);
  if (wasProtected && !shield) status("Quiet time ended. Dodge the pings.");
  if (wasCooling && !cool) {
    Sound.play("ready");
    status("Do Not Disturb is ready.");
  }
  if (warned < storms.length && elapsed >= storms[warned] - 1.5) {
    warned++;
    if (!shield) {
      Sound.play("storm");
      status(
        cool > 0
          ? "Chat incoming! Look for gaps."
          : "Group chat incoming! Mute now.",
      );
    }
  }
  feedback = feedback.filter((f) => (f.life -= dt) > 0);
  particles = particles.filter((p) => {
    p.x += p.dx * dt;
    p.y += p.dy * dt;
    p.dy += 300 * dt;
    return (p.life -= dt) > 0;
  });
  flash = remaining(flash, dt);
  const direction =
    Number(keys.has("arrowright") || keys.has("d")) -
    Number(keys.has("arrowleft") || keys.has("a"));
  if (direction) lastMove = elapsed;
  player = Math.max(45, Math.min(W - 45, player + direction * 430 * dt));
  spawn -= dt;
  if (spawn <= 0) {
    spawnCard();
    spawn += storm() ? 0.385 : 0.68;
  }
  const caught = [];
  items = items.filter((i) => {
    i.y += i.speed * dt;
    if (i.y > 360 && i.y < 410 && Math.abs(i.x - player) < 65) {
      caught.push(i);
      return false;
    }
    if (i.y >= 470 && i.task) {
      missedTasks++;
      status(steps[score] + " will come back. Get ready.");
    }
    return i.y < 470;
  });
  // Resolve hits first. The final file cannot revive a player who hit zero.
  for (const i of caught.filter((i) => !i.task)) {
    if (shield > 0) {
      blocked++;
      Sound.play("block");
      announce("Blocked", "#9ad9ff");
      continue;
    }
    hits++;
    streak = 0;
    focus = Math.max(0, focus - 16);
    flash = 0.18;
    Sound.play("ping");
    announce("−16 focus", "#ff9cab");
    status("−16 focus. Catch a file to recover.");
    if (focus <= 0) {
      finish(false);
      return;
    }
  }
  if (caught.some((i) => i.task)) {
    score++;
    streak++;
    focus = Math.min(100, focus + 7);
    Sound.play("step", score);
    announce(
      streak >= 3 ? streak + " in a row!" : steps[score - 1] + " ✓",
      "#90ffe2",
    );
    for (const pending of items)
      if (pending.task && score < 8) pending.label = steps[score];
    if (score < 8 && !incoming())
      status(steps[score - 1] + " done. Next up · " + steps[score] + ".");
  }
  if (score >= 8) finish(true);
  else if (beforeShield !== Math.ceil(shield) || beforeCool !== Math.ceil(cool))
    sync();
}
function panel(cx, cy, w, h, fill, border, r = 8) {
  x.beginPath();
  x.roundRect(cx - w / 2, cy - h / 2, w, h, r);
  x.fillStyle = fill;
  x.fill();
  if (border) {
    x.strokeStyle = border;
    x.lineWidth = 2;
    x.stroke();
  }
}
function textAt(
  str,
  px,
  py,
  size,
  col,
  align = "center",
  font = "Space,Arial",
  limit = 900,
) {
  x.font = "700 " + size + "px " + font;
  x.textAlign = align;
  x.textBaseline = "middle";
  x.fillStyle = col;
  x.fillText(str, px, py, limit);
}
function hud() {
  const sm = W === 480,
    left = sm ? 16 : 24,
    right = W - (sm ? 86 : 115),
    bar = sm ? 105 : 192;
  Art.box(x, 0, 0, W, 70, "#111028");
  Art.box(x, 0, 68, W, 2, "#514372");
  textAt("FOCUS", left, 21, sm ? 13 : 14, "#b9b5d4", "left", "Plex,monospace");
  const col = focus <= 30 ? "#ff8b98" : "#82f5d6";
  textAt(Math.ceil(focus) + "%", left + bar, 21, 17, col, "right");
  panel(left + bar / 2, 45, bar, 12, "#37344e", null, 3);
  Art.box(x, left, 40, Math.round((bar * focus) / 100), 10, col);
  const m = sm ? W / 2 - 6 : W / 2;
  textAt(
    (steps[score] || "Done") + "   " + score + "/8",
    m,
    21,
    sm ? 16 : 18,
    "#fffaec",
  );
  const size = sm ? 16 : 24;
  for (let n = 0; n < 8; n++)
    Art.box(
      x,
      m + (n - 4) * size,
      41,
      size - 4,
      9,
      n < score ? "#88f3db" : n === score ? "#ffdc76" : "#454261",
    );
  textAt(
    time > 59 ? "1:00" : "0:" + String(Math.ceil(time)).padStart(2, "0"),
    right,
    35,
    sm ? 26 : 30,
    time <= 10 ? "#ff8a96" : "#faf7ff",
    "right",
    "Plex,monospace",
  );
}
function drawCard(i) {
  const cx = Math.round(i.x),
    cy = Math.round(i.y + 80);
  if (i.task) {
    panel(cx, cy, 129, 50, "#5cebc31a", null, 11);
    panel(cx, cy, 121, 42, "#92ffe0", "#102535", 8);
    Art.box(x, cx - 52, cy - 25, 40, 6, "#92ffe0");
    Art.box(x, cx - 49, cy - 4, 13, 3, "#154945");
    Art.box(x, cx - 44, cy - 9, 3, 13, "#154945");
    textAt(
      i.label,
      cx + 10,
      cy + 1,
      18,
      "#112639",
      "center",
      "Space,Arial",
      88,
    );
  } else {
    if (shield) x.globalAlpha = 0.48;
    panel(cx, cy, 116, 36, shield ? "#8d92bd" : "#ff8a9e", "#210f2c", 10);
    Art.box(x, cx - 39, cy + 16, 12, 5, shield ? "#8d92bd" : "#ff8a9e");
    Art.box(x, cx - 39, cy + 21, 6, 4, shield ? "#8d92bd" : "#ff8a9e");
    textAt(i.label, cx, cy + 1, 16, "#31162c", "center", "Space,Arial", 104);
    x.globalAlpha = 1;
  }
}
function draw(t = elapsed) {
  const anim = reduced ? 0 : t;
  Art.scene(x, W, anim, shield > 0, state !== "ready");
  if (state === "ready") {
    Art.logo(x, W);
    Art.kitty(x, W / 2, 442, 4, anim, false, true);
    if (W === 960) {
      for (const [px, py, name] of [
        [152, 302, "ping"],
        [786, 330, "step"],
        [687, 407, "ping"],
        [286, 392, "shield"],
      ]) {
        Art.icon(
          x,
          name,
          px,
          py + Math.round(Math.sin(anim * 1.7 + px) * 4),
          name === "shield" ? 3 : 4,
        );
      }
    } else {
      Art.icon(x, "step", 112, 409 + Math.round(Math.sin(anim) * 4), 3);
      Art.icon(x, "ping", 364, 390 + Math.round(Math.cos(anim) * 4), 3);
    }
    return;
  }
  if (state === "ended") {
    Art.kitty(x, W / 2, 450, 3, anim, false, true);
    return;
  }
  if (flash > 0 && !reduced) Art.box(x, 0, 70, W, 450, "#ff596322");
  if (shield) {
    const size = 48 + Math.round(2 * Math.sin(anim * 4));
    x.beginPath();
    x.arc(player, 452, size, 0, Math.PI * 2);
    x.fillStyle = "#5fcfff36";
    x.fill();
    x.lineWidth = 3;
    x.strokeStyle = "#a2fdec";
    x.stroke();
    x.beginPath();
    x.arc(
      player,
      452,
      size + 5,
      -Math.PI / 2,
      (Math.PI * 2 * shield) / 6 - Math.PI / 2,
    );
    x.strokeStyle = "#fffad3";
    x.stroke();
  }
  x.save();
  x.beginPath();
  x.rect(0, 70, W, 450);
  x.clip();
  for (const i of items) if (!i.task) drawCard(i);
  for (const i of items) if (i.task) drawCard(i);
  x.restore();
  if (incoming()) {
    const title = shield ? "CHAT MUTED" : "!   GROUP CHAT INCOMING";
    const tint = shield ? "#8bf6db" : "#ffadbf";
    panel(W / 2, 94, 226, 30, "#191831f5", tint);
    textAt(title, W / 2, 95, 14, tint, "center", "Plex,monospace");
  }
  Art.box(x, player - 36, 485, 72, 4, shield ? "#92edff" : "#84fbdc");
  Art.kitty(x, player, 457, 3, anim, !reduced && elapsed - lastMove < 0.1);
  for (const p of particles) {
    x.globalAlpha = Math.min(1, p.life * 4);
    Art.box(x, p.x, p.y + 80, 4, 4, p.color);
  }
  x.globalAlpha = 1;
  feedback.forEach((f, n) => {
    const y = 390 + (reduced ? 0 : f.life * 24) - n * 30;
    x.globalAlpha = Math.min(1, f.life * 5);
    panel(f.x, y, 135, 26, "#0d0d23da", null);
    textAt(f.text, f.x, y, 16, f.color);
    x.globalAlpha = 1;
  });
  hud();
}
function idle(now) {
  if (state !== "ready" || reduced) return;
  if (now - last >= 50) {
    draw(now / 1000);
    last = now;
  }
  readyFrame = requestAnimationFrame(idle);
}
function loop(now) {
  if (state !== "playing") return;
  let budget = Math.max(0, (now - last) / 1000);
  last = now;
  if (budget > 0.5) {
    pause();
    status("Paused after a delay.");
    return;
  }
  // Fixed simulation steps preserve the same route on different displays.
  accumulator += budget;
  while (accumulator >= 1 / 60 - 1e-9 && state === "playing") {
    tick(1 / 60);
    accumulator -= 1 / 60;
  }
  draw();
  if (state === "playing") raf = requestAnimationFrame(loop);
}
if (demoMode) {
  $("playText").textContent = "Play demo route";
  status("Same drops as the film. Can you match 1,580 points?");
}
$("start").onclick = () => start(state === "ended");
$("another").onclick = newRoute;
$("pause").onclick = pause;
$("resume").onclick = pause;
$("restart").onclick = () => start(true);
$("shield").onclick = boundary;
$("help").onclick = () => {
  if (state === "playing") pause();
  $("manual").showModal();
};
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey || $("manual").open) return;
  if (k === "m" && !e.repeat) {
    Sound.toggle();
    return;
  }
  if (k === "p" && !e.repeat) {
    pause();
    return;
  }

  if (e.target.tagName === "BUTTON" && (k === " " || k === "enter")) return;
  if (k === "enter" && state === "ready" && e.target === document.body) {
    start();
    return;
  }
  if (state !== "playing") return;
  if (["arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (k === " " && !e.repeat) boundary();
  keys.add(k);
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => {
  if (state === "playing") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") pause();
});
function point(e) {
  if (state !== "playing") return;
  const r = c.getBoundingClientRect();
  const to = Math.max(
    45,
    Math.min(W - 45, ((e.clientX - r.left) / r.width) * W),
  );
  if (Math.abs(to - player) > 2) lastMove = elapsed;
  player = to;
}
c.addEventListener("pointerdown", (e) => {
  if (state !== "playing" || activePointer !== null || e.button > 0) return;
  activePointer = e.pointerId;
  focusGame();
  c.setPointerCapture(e.pointerId);
  point(e);
});
c.addEventListener("pointermove", (e) => {
  if (e.pointerId === activePointer && e.buttons) point(e);
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  c.addEventListener(type, (e) => {
    if (e.pointerId === activePointer) activePointer = null;
  });
sync();
draw();
if (!reduced) readyFrame = requestAnimationFrame(idle);
