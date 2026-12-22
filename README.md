# Focus Firewall

[**Play in your browser**](https://tanishqsaraswat34.github.io/focus-firewall/) · [Watch the 90-second demo](https://tanishqsaraswat34.github.io/focus-firewall/demo.html) · [Try the demo route](https://tanishqsaraswat34.github.io/focus-firewall/index.html?run=116)

[![Focus Firewall. A cat at a laptop overlooks a city at night.](cover.png)](https://tanishqsaraswat34.github.io/focus-firewall/)

Your game is due in one minute. The group chat just woke up.

Move a headphone-wearing cat along a rooftop to finish eight small steps. The first file is Outline. The last one is Submit. Each notification you catch costs 16 focus, and each completed step gives back up to seven. Working slowly drains attention too. Missed steps come around again.

## The choice that matters

You can dodge a stray message. When the whole group starts typing, pressing Space gives you six seconds of quiet. You can use it again 16 seconds after activation. If you mute too early, the next burst can reach you before the shield is ready.

The demo follows the same path twice. In the first attempt the player loses focus after six files. In the second, two well-timed mutes block eight messages and the player submits with 28 full seconds left. The side-by-side replay starts at 1:12.

## Controls

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Move | Left and right arrows or A and D | Drag on the playfield |
| Mute the chat | Space | Do Not Disturb |
| Pause or resume | P | Pause or Resume |
| Toggle sound effects | M | Speaker button |

After a run, **Retry route** repeats the sequence so you can change one decision and see the difference. **New route** gives you a fresh pattern.

A completed game earns 800 points, plus 10 for each full second left and 5 for each remaining focus percentage point rounded up. An unfinished run earns 100 points per completed step. Your best winning score and sound preference stay in this browser when storage is available.

## Run locally

Open `index.html` with the game files and `assets` folder alongside it. The game needs no server, downloads, or account. The demo is a separate video and only loads on its own page.

The game uses HTML, CSS, Canvas and Web Audio. Original pixel artwork is drawn in `art.js`, the sound effects are synthesized in `audio.js`, and `game.js` runs the fixed-step simulation. Space Grotesk and IBM Plex Mono are bundled with their licenses in `assets`.

Run `npm test` for the regression suite or `npm run test:balance` to include 200 simulated sessions. The optional browser suite uses Playwright with separate Chromium and WebKit builds. See [verification notes](TESTING.md) for setup and coverage.
