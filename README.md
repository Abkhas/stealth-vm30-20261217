# THE ECLIPSE IS A DOOR

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm30-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm30-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Amber floor is sunlight — you are seen. The indigo band is
the eclipse lane — safe, and it moves. Red cones are warden
eyes.** A moon crosses the sun over a desert sundial market,
so the only safe ground is a lane of shadow sweeping east.
WAIT 4s for the lane (priced: −$24 sun-coins and your par
medal pace), or dash 2.1s in sunlight and Captain Soraya
Vane names you +85% for the $720 Sun Coin. No free move.

A top-down stealth game: **240 levels (40 markets × 6
eclipse hours), 720 medals, 15 kinds of cover, 10 warden
kinds, 1,197 warden shifts, 2,280 hides, $151,920 of Sun
Coins** — every count summed from the campaign data by
`tools/verify.mjs`. Each warden carries state in the world:
a name tag anchored to the warden with a readable timer
("SORAYA VANE · SUSPICIOUS 84% · turns in 0.7s", "OLD TAMER ·
DOZING · wakes in 4.0s", "NIA · ? 18% losing interest ·
looks away in 1.4s"). Detection is a ladder by light:
sunlight fills fast, penumbra crawls, eclipse cools.
Peaking at 70–99% is a **near miss**: the banner fires, the
dashed ghost marks where she thinks you are, a brass scale
clinks (heard, not seen), and hiding in the eclipse 5s
cools her 84% to 14%.

Three priced options sit under the scene, each with a loss:
WAIT (seen +0%, lose coins/par), DASH (Soraya +85%), BRASS
MIRROR (seen +40%, noise 4 tiles). Six tools each carry a
loss in one strip. A headless bot playing the patience
route — wait under the entry arch, ride the lane, never
dash — finishes **all 240 levels unseen, worst peak
12.8%**, measured by `tools/verify.mjs`. Sound (footsteps,
clink, near-miss bell, eclipse hush) is synthesized.

Play: WASD/arrows move, SPACE wait (advance the eclipse,
−$6/s), Shift sprint, 1–6 tools, R retry, click to step.
Serve the folder and open `game/index.html` in a desktop
browser; no network, no build. Verify with
`node tools/verify.mjs`; re-render screenshots with
`python3 tools/render-screenshots.py`. Screens: live
near-miss cover at 42% progress, totality recovery, the
warden almanac with the 240-level grid, graded UNSEEN
results.
