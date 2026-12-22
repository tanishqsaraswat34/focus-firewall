# Verification report

## Fixed in this revision

- The deadline ran too slowly below 25 frames per second because each frame's elapsed time was capped. Fixed with small simulation steps that consume real frame time; browser stalls longer than half a second now pause the session.
- Dragging could reposition the player during pause. Pointer input now requires an active session.
- Start and Do Not Disturb could leave keyboard focus on buttons, making Space inconsistent. The canvas now accepts keyboard focus, and active gameplay returns focus to it.
- A final task could register after the deadline. Time expiry now ends the session before task collision processing.
- Mobile used a 960-unit playfield squeezed into a phone screen. It now uses a 480-unit playfield, making the cards and start panel larger.

## Automated checks

`npm test`: 18 passed, 0 failed.

Coverage: low-frame-rate timing, single animation chain after restart and pause/resume, paused pointer input, keyboard focus, cooldown, task recovery, ping damage, shield protection, win state, deadline expiry, focus depletion, background pause, movement boundaries, touch coordinate scaling, mobile canvas dimensions, browser-stall pause, and Space activation.

`npm run test:balance`: 200 seeded sessions with a scripted strategy that pursues tasks, dodges imminent pings, and activates protection when needed. Desktop: 100/100 wins. Mobile: 98/100 wins. These are bot results, not a claim about first-time human success or competition judging.

The actual canvas renderer was exercised at desktop and mobile widths and both rendered images were visually inspected. Game logic tests run the real game.js with simulated DOM events. Browser-driven interaction and full-page layout checks were unavailable because browser access was denied; this remains a validation limitation.

The public repository and GitHub Pages build are checked after publishing. The existing 90-second demo remains representative of the same controls and mechanics.
