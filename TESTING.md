# Verification for 2.0.1

## Browser results

The final browser suite passed all five profiles with no uncaught page errors. Each test uses a fresh headless browser context with external connections blocked. The game runs from the local release files and the demo plays from the packaged MP4.

| Engine | Viewport in CSS pixels | Controls | Result |
| --- | --- | --- | --- |
| Chromium 161 | 1366 × 768 | Keyboard, mouse drag | Passed |
| Chromium 161 | 320 × 568 and 568 × 320 | Emulated touch | Passed |
| Chromium 161 | 412 × 915 and 915 × 412 | Emulated touch | Passed |
| WebKit 27.2 | 390 × 844 and 844 × 390 | Emulated touch | Passed |
| WebKit 27.2 | 768 × 1024 and 1024 × 768 | Emulated touch | Passed |

The tests cover starting, moving, muting, sound preferences after reload, opening and closing help, pausing, resuming, changing orientation on mobile, restarting, video playback and launching the demo route. They check that controls fit, the instructions fit in the dialog, and the shield stays in position.

Additional real-time browser playthroughs used keyboard input on desktop and touch taps in the phone layout to follow the files on route 116. Chromium completed all eight steps with 1,580 points. WebKit completed them with 1,425 points. Both successfully retried the route. An unprotected desktop run lost focus and reached the retry screen.

These checks use real browser engines with emulated mobile viewports. They do not certify physical devices, hardware speaker output or the public hosting environment.

## Reproduce

Node.js 20 or later is needed for the optional Playwright browser checks. Run from the repository root.

```sh
npm ci
npx playwright install chromium webkit
npm run test:browser
```

Set `GAME_TEST_SHOTS` to an output folder for screenshots. Capturing a large image on a busy machine can trigger the game's automatic pause after a frame delay longer than half a second.

## Engine checks

The game logic tests use Node.js built-ins and need no package installation.

| Command | Coverage | Result |
| --- | --- | --- |
| `npm test` | Timing, inputs, collisions, shields, scoring, route replay and the demo comparison | 30 passed |
| `npm run test:balance` | The same tests and 100 seeded sessions at each width | 100 desktop wins and 92 compact wins |

The scripted strategy reads card positions every frame. Its win rate is not an estimate of human difficulty.

The deterministic comparison follows the same desktop route twice. At 18 seconds, the player has 15% focus with chat on and 95% after one mute. The second run blocks eight messages and finishes with 1,580 points.
