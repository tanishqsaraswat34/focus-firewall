// Offline browser tests. Fulfill only the project's own static files in disposable browser contexts.
const { chromium, webkit } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const { pathToFileURL } = require("node:url");
const origin = "https://isolated.invalid/";
const shots = process.env.GAME_TEST_SHOTS;
async function local(route) {
  const u = new URL(route.request().url());
  const file = path.resolve(root, "." + u.pathname);
  if (
    u.origin + "/" !== origin ||
    !file.startsWith(root + path.sep) ||
    !fs.existsSync(file)
  )
    return route.abort();
  return route.fulfill({ path: file });
}
async function run(engine, width, height, mobile) {
  const browser = await engine.launch({ headless: true });
  const label = engine.name() + width;
  const errors = [];
  try {
    const context = await browser.newContext({
      offline: true,
      serviceWorkers: "block",
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    });
    await context.route("**/*", local);
    const p = await context.newPage();
    p.setDefaultTimeout(5200);
    p.on("pageerror", (e) => errors.push(e.message));
    const shot = async (id) => {
      if (shots)
        await p.screenshot({
          path: path.join(shots, label + "-" + id + ".png"),
          fullPage: false,
          scale: "css",
        });
    };
    const hit = async (id) => {
      const target = p.locator("#" + id);
      await (mobile ? target.tap() : target.click());
    };
    const fit = async (id) => {
      const b = await p.locator("#" + id).boundingBox();
      const v = p.viewportSize();
      assert.ok(
        b &&
          b.x >= 0 &&
          b.y >= -1 &&
          b.x + b.width <= v.width + 1 &&
          b.y + b.height <= v.height + 1,
        id + " outside viewport " + JSON.stringify({ b, v }),
      );
    };
    const stable = async () => {
      await p.evaluate(() => document.fonts.ready);
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        true,
      );
    };
    await p.goto(origin + "index.html");
    await stable();
    await fit("start");
    await shot("title");
    await hit("help");
    await p.locator("dialog[open]").waitFor();
    if (width >= 320)
      assert.ok(
        await p
          .locator("#manual")
          .evaluate((d) => d.scrollHeight <= d.clientHeight + 1),
        "help scrolls at " + width,
      );
    await shot("help");
    await p.locator(".close").click();
    await hit("sound");
    await p.reload();
    assert.equal(
      await p.locator("#sound").getAttribute("aria-pressed"),
      "false",
    );
    await hit("sound");
    await hit("start");
    await p.waitForFunction(() => elapsed > 0.2);
    await fit("shield");
    await fit("pause");
    const first = await p.locator("#shield").boundingBox();
    const board = await p.locator("#g").boundingBox();
    if (mobile) {
      await p.touchscreen.tap(
        board.x + board.width * 0.19,
        board.y + board.height * 0.65,
      );
      assert.ok(
        await p.evaluate(() => Math.abs(player / W - 0.19) < 0.015),
        "touch movement",
      );
    } else {
      await p.keyboard.down("ArrowRight");
      await p.waitForFunction(() => player / W > 0.55);
      await p.keyboard.up("ArrowRight");
      await p.mouse.move(board.x + board.width * 0.85, board.y + 160);
      await p.mouse.down();
      await p.mouse.move(board.x + board.width * 0.25, board.y + 170, {
        steps: 5,
      });
      await p.mouse.up();
      assert.ok(
        await p.evaluate(() => Math.abs(player / W - 0.25) < 0.015),
        "drag movement",
      );
    }
    if (mobile) await hit("shield");
    else await p.keyboard.press("Space");
    assert.ok(
      await p.evaluate(() => shield > 0 && cool > 0),
      "shield activation",
    );
    const spacing = await p.evaluate(() => {
      const b = document.getElementById("g").getBoundingClientRect();
      const timerRight = b.left + ((W - (W === 480 ? 86 : 115)) * b.width) / W;
      return (
        document.getElementById("pause").getBoundingClientRect().left -
        timerRight
      );
    });
    assert.ok(spacing >= 4, "timer spacing " + spacing);
    await shot("play");
    await hit("pause");
    await fit("resume");
    const frozen = await p.evaluate(() => time);
    await p.waitForTimeout(150);
    assert.equal(await p.evaluate(() => time), frozen);
    if (mobile)
      assert.ok(
        Math.abs(first.y - (await p.locator("#shield").boundingBox()).y) < 2,
        "Shield moved during pause",
      );
    await hit("resume");
    if (mobile) {
      await p.setViewportSize({ width: height, height: width });
      await p.locator("#pauseMenu").waitFor();
      await shot("rotated");
      await hit("resume");
      await fit("pause");
      await fit("shield");
      await shot("landscape");
      await hit("pause");
      await hit("restart");
      assert.ok(await p.evaluate(() => shield === 0 && score === 0));
      await p.setViewportSize({ width, height });
      await p.locator("#pauseMenu").waitFor();
      await hit("resume");
    }
    await hit("help");
    await p.locator("dialog[open]").waitFor();
    await p.locator("dialog .play").click();
    await hit("resume");
    console.log(
      label,
      "navigation, controls, help, audio setting and pause OK",
    );
    // Use the physical local video file here. WebKit uses a media process that bypasses in-memory request fixtures.
    await context.unroute("**/*", local);
    await context.route(/^https?:/, (r) => r.abort());
    await p.goto(pathToFileURL(path.join(root, "demo.html")).href, {
      waitUntil: "domcontentloaded",
    });
    await stable();
    await shot("demo");
    const video = await p.locator("video").evaluate(async (v) => {
      const codecs = [
        v.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"'),
        v.canPlayType('video/webm; codecs="vp9,opus"'),
      ];
      v.muted = true;
      try {
        await Promise.race([
          v.play(),
          new Promise((_, reject) =>
            setTimeout(() => reject(Error("play timeout")), 8000),
          ),
        ]);
        await new Promise((r) => setTimeout(r, 500));
        return [v.duration, v.currentTime, v.videoWidth, codecs];
      } catch (e) {
        return [0, e.message, v.error?.message, codecs];
      }
    });
    console.log(label, "video", video);
    assert.ok(
      video[0] === 90 && video[1] > 0,
      "Video playback " + JSON.stringify(video),
    );
    await p.locator("a.play").click();
    await p.locator("#start").waitFor();
    await hit("start");
    assert.equal(await p.evaluate(() => route), 116);
    console.log(label, "native engine", browser.version(), "demo route OK");
    assert.deepEqual(errors, []);
    return { video };
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const arg of [
    [chromium, 1366, 768, false],
    [webkit, 390, 844, true],
    [chromium, 320, 568, true],
    [chromium, 412, 915, true],
    [webkit, 768, 1024, true],
  ]) {
    try {
      await run(...arg);
    } catch (e) {
      console.error(arg[0].name(), arg[1], e.stack);
      process.exitCode = 1;
    }
  }
})();
