# Focus Firewall

One task. Too many pings. A 60-second browser game about protecting attention from notification overload, made for LARPATHON on December 22, 2026.

## Play
Play now: https://tanishqsaraswat34.github.io/focus-firewall/

Or open index.html directly; no installation, server, account, tracking, or external assets required.

Catch 8 mint TASK cards before 60 seconds elapse. Move with arrow keys or A/D; on mobile drag across the game. Coral pings cost 16 focus when they hit you; let them pass by dodging. Each task restores 7 focus. Press Space or the Do Not Disturb button for 6 seconds of protection, available every 16 seconds. P pauses/resumes; switching tabs automatically pauses.

## Real problem and mechanics
The problem is notifications interrupting an important project. The focus meter models limited attention; task cards reward returning to meaningful work; Do Not Disturb models deliberately setting a boundary. Winning requires eight steps of progress rather than simply collecting points.

## Run and deploy
This is plain HTML, CSS, and JavaScript. GitHub Pages can serve the main branch root. Pages is enabled at https://tanishqsaraswat34.github.io/focus-firewall/.

## Devpost: two sentences
Notification overload fragments attention when someone needs to finish one important task. Focus Firewall makes that pressure playable through dodging pings, catching task cards, and activating Do Not Disturb to protect enough focus to finish before the deadline.

Personalize the problem sentence to reflect your own real experience before submitting.

## Demo video: 90-second capture plan
0–10s: Show the title. Explain the real problem: notifications interrupting an important task.
10–25s: Start; use arrows or touch to catch mint task cards. Explain the eight-step goal and deadline.
25–40s: Let a coral ping hit the player and show the loss of focus. Dodge the next ping.
40–55s: Catch another task and point out focus recovery.
55–70s: Activate Do Not Disturb; show the protective ring, faded pings, and cooldown.
70–85s: Show the outcome, then restart to demonstrate the repeatable session.
85–90s: Explain the real response: protect attention, set boundaries, and return to one task.

## Submission status
The public repository was created at 11:56 AM IST on December 22, 2026. GitHub Pages is live. `demo-90s.mp4` is a 90-second captioned demonstration rendered from the actual game engine with automated player movement. It has no narration. Upload it to your preferred video host for a Devpost video link. Devpost submission remains to be completed before 6 PM IST.

## Verification
Run `npm test` for 18 regression checks and `npm run test:balance` for 200 seeded strategy simulations. No dependency installation is needed. See TESTING.md for findings and limitations.
