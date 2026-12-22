"use strict";
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../game.js"), "utf8");
function setup(seed = 1, mobile = false) {
  const events = {},
    elements = {},
    frames = new Map();
  let serial = 0,
    now = 0;
  const math = Object.create(Math);
  math.random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const ctx = new Proxy({}, { get: () => () => {} });
  const document = {
    hidden: false,
    activeElement: null,
    addEventListener: (k, f) => (events["doc:" + k] = f),
    getElementById: (id) =>
      (elements[id] ??= {
        id,
        tagName: id === "g" ? "CANVAS" : "BUTTON",
        textContent: "",
        style: {},
        classList: { add() {}, remove() {} },
        getContext: () => ctx,
        focus() {
          document.activeElement = this;
        },
        setPointerCapture() {},
        getBoundingClientRect: () => ({ left: 0, width: 960 }),
        addEventListener: (k, f) => (events[id + ":" + k] = f),
      }),
  };
  const box = {
    Art: { scene() {}, logo() {}, kitty() {}, icon() {}, box() {} },
    Sound: { unlock() {}, play() {}, toggle() {} },
    Math: math,
    Set,
    document,
    performance: { now: () => now },
    window: {
      matchMedia: (query) => ({
        matches: mobile && query.includes("max-width"),
      }),
      addEventListener: (k, f) => (events[k] = f),
    },
    requestAnimationFrame: (f) => {
      frames.set(++serial, f);
      return serial;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  };
  vm.createContext(box);
  vm.runInContext(source, box);
  return {
    read: (code) => vm.runInContext(code, box),
    events,
    elements,
    document,
    frames,
    advance(ms) {
      now += ms;
      const next = [...frames.values()];
      frames.clear();
      next.forEach((f) => f(now));
    },
  };
}
let count = 0,
  failed = 0;
function test(name, fn) {
  try {
    fn();
    count++;
    console.log("PASS " + name);
  } catch (e) {
    failed++;
    console.log("FAIL " + name + ": " + e.message);
  }
}

test("60-second deadline follows elapsed time at 10 fps", () => {
  const g = setup();
  g.read("start()");
  for (let i = 0; i < 100; i++) g.advance(100);
  assert.ok(Math.abs(g.read("time") - 50) < 0.01);
});
test("restart keeps exactly one animation chain", () => {
  const g = setup();
  g.read("start();start();start()");
  assert.equal(g.frames.size, 1);
  g.advance(16);
  assert.equal(g.frames.size, 1);
});
test("rapid pause and resume keeps one animation chain", () => {
  const g = setup();
  g.read("start();pause()");
  assert.equal(g.frames.size, 0);
  g.read("pause()");
  assert.equal(g.frames.size, 1);
  g.advance(16);
  assert.equal(g.frames.size, 1);
});
test("paused simulation does not change state from pointer input", () => {
  const g = setup();
  g.read("start();pause()");
  const old = g.read("player");
  g.events["g:pointerdown"]({ clientX: 900, pointerId: 1 });
  assert.equal(g.read("player"), old);
});
test("start moves keyboard focus to the playable canvas", () => {
  const g = setup();
  g.document.activeElement = g.elements.start;
  g.read("start()");
  assert.equal(g.document.activeElement, g.elements.g);
});
test("Do Not Disturb returns keyboard focus to the game", () => {
  const g = setup();
  g.read("start()");
  g.document.activeElement = g.elements.shield;
  g.read("boundary()");
  assert.equal(g.document.activeElement, g.elements.g);
});
test("shield cannot be activated again during cooldown", () => {
  const g = setup();
  g.read("start();boundary();shield=2;boundary()");
  assert.equal(g.read("shield"), 2);
  assert.equal(g.read("cool"), 16);
});
test("tasks recover focus without exceeding 100", () => {
  const g = setup();
  g.read("start();items=[{x:480,y:365,speed:0,task:true}];tick(.01)");
  assert.equal(g.read("score"), 1);
  assert.equal(g.read("focus"), 100);
});
test("pings damage focus and shield blocks them", () => {
  const g = setup();
  g.read("start();items=[{x:480,y:365,speed:0,task:false}];tick(.01)");
  assert.ok(g.read("focus") < 85);
  g.read("boundary();items=[{x:480,y:365,speed:0,task:false}];tick(.01)");
  assert.ok(g.read("focus") > 83);
});
test("final task wins and ended sessions cannot resume", () => {
  const g = setup();
  g.read(
    "start();score=7;items=[{x:480,y:365,speed:0,task:true}];tick(.01);pause()",
  );
  assert.equal(g.read("state"), "ended");
  assert.match(g.elements.title.textContent, /complete/);
});
test("expired deadline cannot be rescued by a late task", () => {
  const g = setup();
  g.read(
    "start();score=7;time=.001;items=[{x:480,y:365,speed:0,task:true}];tick(.01)",
  );
  assert.equal(g.read("score"), 7);
  assert.doesNotMatch(g.elements.title.textContent, /complete/);
});
test("focus depletion ends session", () => {
  const g = setup();
  g.read("start();focus=.001;tick(.01)");
  assert.equal(g.read("state"), "ended");
});
test("window blur and hidden tabs pause the game", () => {
  const g = setup();
  g.read("start()");
  g.events.blur();
  assert.equal(g.read("state"), "paused");
  g.read("pause()");
  g.document.hidden = true;
  g.events["doc:visibilitychange"]();
  assert.equal(g.read("state"), "paused");
});
test("movement respects edges and key release", () => {
  const g = setup();
  g.read('start();keys.add("arrowleft")');
  for (let i = 0; i < 200; i++) g.read("tick(.01)");
  assert.equal(g.read("player"), 45);
  g.events.keyup({ key: "ArrowLeft" });
  assert.equal(g.read("keys.size"), 0);
});
test("touch coordinates scale to canvas width", () => {
  const g = setup();
  g.read("start()");
  g.elements.g.getBoundingClientRect = () => ({ left: 10, width: 480 });
  g.events["g:pointerdown"]({ clientX: 250, pointerId: 1 });
  assert.equal(g.read("player"), 480);
});
test("mobile canvas uses a readable 480-unit playfield", () => {
  const g = setup(1, true);
  assert.equal(g.read("W"), 480);
  g.read("start()");
  assert.equal(g.read("player"), 240);
  g.elements.g.getBoundingClientRect = () => ({ left: 0, width: 320 });
  g.events["g:pointerdown"]({ clientX: 160, pointerId: 1 });
  assert.equal(g.read("player"), 240);
});
test("long browser stalls pause instead of skipping the deadline", () => {
  const g = setup();
  g.read("start()");
  g.advance(3000);
  assert.equal(g.read("state"), "paused");
  assert.equal(g.read("time"), 60);
});
test("space activates the boundary through the real keyboard handler", () => {
  const g = setup();
  g.read("start()");
  let prevented = false;
  g.events.keydown({
    key: " ",
    target: g.elements.g,
    repeat: false,
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(g.read("shield"), 6);
  assert.equal(prevented, true);
});

test("simultaneous last task and lethal hit cannot revive a player", () => {
  for (const first of [true, false]) {
    const g = setup();
    g.read(
      "start();score=7;focus=10;items=[" +
        first +
        "," +
        !first +
        "].map(task=>({task,x:480,y:370,speed:0}));tick(.01)",
    );
    assert.equal(g.read("state"), "ended");
    assert.equal(g.read("score"), 7);
    assert.equal(g.read("focus"), 0);
  }
});
test("rotation pauses and scales the player and incoming tasks", () => {
  const g = setup();
  g.read(
    "start();items=[{x:480,y:80,task:true,speed:115}];window.matchMedia=query=>({matches:query.includes('max-width')})",
  );
  g.events.resize();
  assert.equal(g.read("state"), "paused");
  assert.equal(g.read("W"), 480);
  assert.equal(g.read("items[0].x"), 240);
  assert.equal(g.read("player"), 240);
});
test("shield expires at six seconds and recharges at sixteen", () => {
  const g = setup();
  g.read("start();boundary();spawn=100;for(let j=0;j<360;j++)tick(1/60)");
  assert.equal(g.read("shield"), 0);
  assert.equal(g.elements.shield.disabled, true);
  g.read("for(let j=0;j<600;j++)tick(1/60)");
  assert.equal(g.elements.shield.disabled, false);
});
test("a missed step returns and the player cannot run out of tasks from bad luck", () => {
  const g = setup();
  g.read(
    "start();elapsed=10;random=()=>.999;spawnCard();spawnCard();spawnCard()",
  );
  assert.equal(g.read("items.filter(i=>i.task).length"), 1);
  assert.match(g.read("items[2].label"), /Outline/);
});
test("the result reports shield blocks and restart clears them", () => {
  const g = setup();
  g.read(
    "start();boundary();items=[{x:480,y:365,task:false,speed:0}];tick(.01);finish(false)",
  );
  assert.match(g.elements.desc.textContent, /1 blocked/);
  g.read("start()");
  assert.equal(g.read("blocked"), 0);
});
test("retry restores the drops even after missing the first step", () => {
  const g = setup(941);
  const sample = (mode) =>
    g.read(`(()=>{
   start(${mode}); const log=[];const spawnOriginal=spawnCard;
   spawnCard=()=>{spawnOriginal();const card=items.at(-1);log.push([card.task,card.x,elapsed])};
   for(let i=0;i<720;i++){if(${mode})player=items.find(i=>i.task)?.x||player;tick(1/60)}
   spawnCard=spawnOriginal;return JSON.stringify(log)})()`);
  const a = sample(false),
    b = sample(true);
  assert.equal(a, b);
  assert.notEqual(a, sample(false));
});
test("the demo route reproduces both results shown in the film", () => {
  const g = setup();
  function attempt(mute) {
    return JSON.parse(
      g.read(`(()=>{
   route=116; start(true);let snapshot;
   for(let n=0;n<3600&&state==='playing';n++){
    const target=items.find(i=>i.task);keys.clear();
    if(target&&Math.abs(target.x-player)>10)keys.add(target.x<player?'a':'d');
    if(${mute}&&incoming()&&cool<=0)boundary();
    tick(1/60); if(n===1079)snapshot=Math.ceil(focus)
   }
   return JSON.stringify([snapshot,score,blocked,hits,points])
  })()`),
    );
  }
  assert.deepEqual(attempt(false), [15, 6, 0, 8, 600]);
  assert.deepEqual(attempt(true), [95, 8, 8, 2, 1580]);
});
test("different display refresh rates leave the same route at the same point", () => {
  const simulate = (hz) => {
    const g = setup(45);
    g.read("start();keys.add('d')");
    for (let i = 0; i < hz * 5; i++) g.advance(1000 / hz);
    return g.read("JSON.stringify({player,items,focus,time,score})");
  };
  assert.equal(simulate(30), simulate(144));
});
test("the game works even if saving a personal best fails", () => {
  const g = setup();
  g.read(
    'globalThis.localStorage={setItem(){throw Error("private")}};start();score=8;time=23;focus=70;finish(true)',
  );
  assert.equal(g.read("best"), 1380);
  g.read("start();score=8;time=10;focus=30;finish(true)");
  assert.equal(g.read("best"), 1380);
});
test("a second pointer cannot take control until the first is released", () => {
  const g = setup();
  g.read("start()");
  g.events["g:pointerdown"]({ clientX: 100, pointerId: 1 });
  g.events["g:pointerdown"]({ clientX: 600, pointerId: 2 });
  g.events["g:pointermove"]({ clientX: 700, pointerId: 2, buttons: 1 });
  assert.equal(g.read("player"), 100);
  g.events["g:pointercancel"]({ pointerId: 1 });
  g.events["g:pointerdown"]({ clientX: 600, pointerId: 2 });
  assert.equal(g.read("player"), 600);
});
test("the quiet window covers the whole first wave when used at the warning", () => {
  const g = setup();
  g.read("start();spawn=100;for(let i=0;i<511;i++)tick(1/60)");
  assert.ok(g.read("incoming()"));
  g.read("boundary();for(let i=0;i<345;i++)tick(1/60)");
  assert.ok(g.read("elapsed>14.2&&shield>0"));
});
test("the help dialog cannot accidentally resume play", () => {
  const g = setup();
  g.read("start();pause()");
  g.document.getElementById("manual").open = true;
  g.events.keydown({ key: "p", target: g.elements.pause });
  assert.equal(g.read("state"), "paused");
  g.elements.manual.open = false;
  g.elements.resume.onclick();
  assert.equal(g.read("state"), "playing");
});
console.log(`\n${count} passed, ${failed} failed`);
if (failed) process.exitCode = 1;
module.exports = { setup };
