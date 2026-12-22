# Game verification

Run `npm test` with Node.js to exercise the game engine and simulated keyboard, pointer, visibility and resize events. Run `npm run test:balance` to include desktop and mobile strategy simulations. Neither command needs external packages.

The 23 regression tests cover the clock, restarts, pausing, keyboard focus, movement, touch scaling, collisions, deadline and focus loss, the shield, mobile rotation, task availability and the results screen.

The scripted player won 100 of 100 desktop sessions and 100 of 100 mobile sessions. It reads card positions every frame and reacts immediately. These numbers measure whether a strategy can win, not the difficulty for a first-time player.

An additional local check loaded the HTML in jsdom with a native canvas renderer and exercised Start, Space, resizing to phone width and Resume. Physical device and full browser layout checks remain unverified.
