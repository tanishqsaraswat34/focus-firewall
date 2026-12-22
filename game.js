"use strict";
const $ = (id) => document.getElementById(id),
  c = $("g"),
  x = c.getContext("2d"),
  keys = new Set();
let W =
  window.matchMedia && window.matchMedia("(max-width: 600px)").matches
    ? 480
    : 960;
c.width = W;
const steps = [
  "Outline",
  "Research",
  "Draft",
  "Build",
  "Test",
  "Fix",
  "Review",
  "Submit",
];
let blocked = 0,
  hits = 0,
  feedback = [],
  misses = 0;
function resizeField() {
  const width = window.matchMedia("(max-width: 600px)").matches ? 480 : 960;
  if (width === W) return;
  if (state === "playing") pause();
  player = 45 + ((player - 45) * (width - 90)) / (W - 90);
  for (const item of items)
    item.x = 65 + ((item.x - 65) * (width - 130)) / (W - 130);
  W = width;
  c.width = W;
  feedback = [];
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
    x: Math.max(72, Math.min(W - 72, player)),
    life: 0.85,
  });
}
function spawnCard() {
  const active = items.find((i) => i.task);
  const task = !active && (Math.random() < 0.55 || elapsed < 2 || misses >= 2);
  misses = active || task ? 0 : misses + 1;
  const speed = task ? 115 : 135 + elapsed;
  let pos = 65 + Math.random() * (W - 130);
  // Keep a faster notification from hiding a task as it overtakes it.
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
    label: task
      ? "✓ " + steps[score]
      : [
          "Group chat",
          "Quick question?",
          "New like",
          "Check this!",
          "One more reel",
        ][Math.floor(Math.random() * 5)],
    speed,
  });
}

let state = "ready",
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
function sync() {
  $("steps").textContent = "●".repeat(score) + "○".repeat(8 - score);
  $("next").textContent = score === 8 ? "Project complete" : steps[score];
  $("focus").textContent = Math.ceil(focus) + "%";
  $("score").textContent = score + " / 8";
  $("time").textContent = Math.max(0, Math.ceil(time)) + "s";
  $("meter").style.width = focus + "%";
  $("shield").disabled = state !== "playing" || cool > 0;
  $("shield").textContent =
    shield > 0
      ? "Quiet time · " + Math.ceil(shield) + "s"
      : cool > 0
        ? "Recharging · " + Math.ceil(cool) + "s"
        : "Do Not Disturb [Space]";
  $("pause").disabled = state === "ready" || state === "ended";
  $("pause").textContent = state === "paused" ? "Resume" : "Pause";
}
function start() {
  blocked = hits = misses = 0;
  feedback = [];
  cancelAnimationFrame(raf);
  items = [];
  keys.clear();
  player = W / 2;
  focus = 100;
  score = 0;
  time = 60;
  cool = shield = elapsed = flash = 0;
  spawn = 0.3;
  state = "playing";
  $("overlay").classList.add("hidden");
  $("msg").textContent = "Catch 8 task cards. Let the other noise pass.";
  last = performance.now();
  sync();
  c.focus({ preventScroll: true });
  raf = requestAnimationFrame(loop);
}
function boundary() {
  if (state !== "playing" || cool > 0) return;
  shield = 6;
  cool = 16;
  $("msg").textContent = "Boundary set. Pings cannot reach you for 6 seconds.";
  sync();
  c.focus({ preventScroll: true });
}
function finish(won) {
  state = "ended";
  keys.clear();
  cancelAnimationFrame(raf);
  $("label").textContent = won
    ? "YOU MADE ROOM FOR WHAT MATTERS"
    : "A FULL INBOX IS NOT A PERSONAL FAILURE";
  $("title").textContent = won
    ? "Task complete. Mind clearer."
    : focus <= 0
      ? "Your attention ran out."
      : "The deadline arrived.";
  $("desc").textContent =
    score +
    "/8 steps · " +
    Math.round(elapsed) +
    "s played · " +
    Math.ceil(focus) +
    "% focus left. " +
    blocked +
    " blocked, " +
    hits +
    " hit.";
  $("start").textContent = "Play again →";
  $("overlay").classList.remove("hidden");
  $("msg").textContent = won
    ? "Project submitted. Try finishing with more focus left."
    : focus <= 0
      ? "Use Space before a cluster of pings reaches you."
      : "Follow the mint cards to finish all eight steps.";
  sync();
  $("start").focus({ preventScroll: true });
}
function pause() {
  if (state === "playing") {
    state = "paused";
    cancelAnimationFrame(raf);
    keys.clear();
    draw();
    $("msg").textContent = "Paused. Taking a break is allowed.";
  } else if (state === "paused") {
    state = "playing";
    last = performance.now();
    raf = requestAnimationFrame(loop);
    $("msg").textContent = "Back to one thing at a time.";
    c.focus({ preventScroll: true });
  }
  sync();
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
  const protectedBefore = shield > 0;
  shield = remaining(shield, dt);
  cool = remaining(cool, dt);
  if (protectedBefore && !shield)
    $("msg").textContent =
      "Pings are back. Dodge until Do Not Disturb recharges.";
  feedback = feedback.filter((f) => (f.life -= dt) > 0);
  flash = Math.max(0, flash - dt);
  if (keys.has("arrowleft") || keys.has("a")) player -= 430 * dt;
  if (keys.has("arrowright") || keys.has("d")) player += 430 * dt;
  player = Math.max(45, Math.min(W - 45, player));
  spawn -= dt;
  if (spawn <= 0) {
    spawnCard();
    spawn += 0.65;
  }
  // Resolve simultaneous hits before rewards so zero focus always ends the run.
  const caught = [];
  items = items.filter((i) => {
    i.y += i.speed * dt;
    if (i.y > 360 && i.y < 410 && Math.abs(i.x - player) < 65) {
      caught.push(i);
      return false;
    }
    return i.y < 470;
  });
  for (const i of caught.filter((i) => !i.task)) {
    if (shield > 0) {
      blocked++;
      announce("Blocked", "#a6cfff");
      continue;
    }
    hits++;
    focus = Math.max(0, focus - 16);
    flash = 0.18;
    announce("−16 focus", "#ff9bab");
    $("msg").textContent =
      "A ping cost 16 focus. Catch the next step to recover.";
    if (focus <= 0) {
      finish(false);
      return;
    }
  }
  if (caught.some((i) => i.task)) {
    score++;
    focus = Math.min(100, focus + 7);
    announce(steps[score - 1] + " ✓", "#91f1cd");
    $("msg").textContent =
      steps[score - 1] +
      " done. Next up — " +
      (steps[score] || "complete") +
      ".";
  }
  if (score >= 8) finish(true);
  else sync();
}
function draw() {
  x.clearRect(0, 0, W, 440);
  x.fillStyle = flash > 0 ? "#392536" : "#142137";
  x.fillRect(0, 0, W, 440);
  x.strokeStyle = "#24344b";
  for (let i = 0; i < W; i += 80) {
    x.beginPath();
    x.moveTo(i, 0);
    x.lineTo(i, 440);
    x.stroke();
  }
  x.fillStyle = "#1b2d44";
  x.fillRect(0, 355, W, 85);
  x.fillStyle = shield ? "#95c9ff" : "#65958c";
  x.fillRect(player - 35, 353, 70, 2);
  x.fillStyle = "#ffffff17";
  for (let i = 20; i < W; i += 40)
    for (let j = 20; j < 355; j += 40) x.fillRect(i, j, 2, 2);
  for (const i of items) {
    x.globalAlpha = !i.task && shield > 0 ? 0.35 : 1;
    x.fillStyle = i.task ? "#91f1cd" : "#ff8395";
    x.beginPath();
    x.roundRect(i.x - 59, i.y - 19, 118, 38, 9);
    x.fill();
    x.fillStyle = "#142137";
    x.font = "bold 14px Arial";
    x.textAlign = "center";
    x.fillText(i.label, i.x, i.y + 5, 108);
  }
  x.globalAlpha = 1;
  if (shield > 0) {
    x.strokeStyle = "#98bfff";
    x.lineWidth = 3;
    x.beginPath();
    x.arc(player, 390, 49, 0, Math.PI * 2);
    x.stroke();
    x.lineWidth = 1;
  }
  x.fillStyle = "#91f1cd";
  x.beginPath();
  x.roundRect(player - 35, 371, 70, 38, 10);
  x.fill();
  x.fillStyle = "#142137";
  x.font = "bold 12px system-ui";
  x.textAlign = "center";
  x.fillText("FOCUS", player, 395);
  feedback.forEach((f, n) => {
    x.globalAlpha = Math.min(1, f.life * 4);
    x.fillStyle = "#101827";
    let y = 308 + f.life * 38 - n * 26;
    x.fillRect(f.x - 58, y - 17, 116, 24);
    x.fillStyle = f.color;
    x.font = "bold 15px Arial";
    x.fillText(f.text, f.x, y);
  });
  x.globalAlpha = 1;
  if (state === "paused") {
    x.fillStyle = "#0b1329db";
    x.fillRect(0, 0, W, 440);
    x.fillStyle = "#91f1cd";
    x.font = "bold 32px Arial";
    x.fillText("Paused", W / 2, 210);
    x.font = "18px Arial";
    x.fillText("Press P or tap Resume", W / 2, 250);
  }
  x.textAlign = "left";
}
function loop(now) {
  if (state !== "playing") return;
  let budget = Math.max(0, (now - last) / 1000);
  last = now;
  if (budget > 0.5) {
    pause();
    $("msg").textContent =
      "Paused after a long browser delay. Resume when ready.";
    return;
  }
  while (budget > 1e-8 && state === "playing") {
    const step = Math.min(1 / 60, budget);
    tick(step);
    budget -= step;
  }
  draw();
  if (state === "playing") raf = requestAnimationFrame(loop);
}
$("start").onclick = start;
$("pause").onclick = pause;
$("shield").onclick = boundary;
window.addEventListener("keydown", (e) => {
  let k = e.key.toLowerCase();
  if (e.target.tagName === "BUTTON" && (k === " " || k === "enter")) return;
  if (k === "p" && !e.repeat && !e.ctrlKey && !e.metaKey) {
    pause();
    return;
  }
  if (state !== "playing" || e.ctrlKey || e.metaKey || e.altKey) return;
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
  let r = c.getBoundingClientRect();
  player = Math.max(45, Math.min(W - 45, ((e.clientX - r.left) / r.width) * W));
}
c.addEventListener("pointerdown", (e) => {
  if (state !== "playing") return;
  c.focus({ preventScroll: true });
  c.setPointerCapture(e.pointerId);
  point(e);
});
c.addEventListener("pointermove", (e) => {
  if (e.buttons) point(e);
});
sync();
draw();
