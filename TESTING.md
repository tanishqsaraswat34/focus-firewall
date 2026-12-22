# Verification

Run from the repository root with Node.js. No npm packages are needed for these tests.

| Command | What it checks | Result |
| --- | --- | --- |
| `npm test` | Clock, controls, collisions, shields, session state, scoring, route replay and the demo comparison | 30 passed |
| `npm run test:balance` | The same tests and 100 seeded sessions for each playfield width | 100 desktop wins and 92 compact wins |

## Demo comparison

The regression suite runs the same automatic movement on desktop route 116 with two different responses to the chat warning. At the 18-second mark the player has 15% focus with no protection and 95% after using Do Not Disturb once. The first run ends at six files. The second uses protection again, collects all eight files and scores 1,580.

## Scope

The regression suite runs the game logic with simulated input, clock, drawing and audio interfaces. The balance player can read every card position and react immediately. Its results do not predict a human win rate.

Additional local checks loaded the HTML and scripts with jsdom, a native Canvas renderer and a simulated Web Audio context. They exercised the title, sound preference, help, pause, resize, restart, loss and replay. The art was rendered at both playfield widths. Physical phones, live browser layout and speaker playback were not manually tested.
