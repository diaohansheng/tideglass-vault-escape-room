# tideglass-vault-escape-room

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/diaohansheng/tideglass-vault-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/diaohansheng/tideglass-vault-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Tideglass Vault** — a complete escape room game in a single room.
You are Wren, night keeper of a tidal observatory, sealed in by a storm
surge. The vault door holds three locks: a brass key, a four-digit keypad,
and the tide wheel. Every clue is hidden in plain sight — a stopped clock,
a brass mural, a shell rug, a book of the keeper's order — and the locks
chain together: drawer dials, a glass cabinet, a rusted valve, a draining
tide tank, and a symbol safe. Click to explore, collect items in the
inventory, and ask for a hint only once the room has truly stalled.
A storm presses on the glass: lightning, fog under the door, a portrait
whose eyes follow you, and the last keeper's log entry to explain none of it.
Five shards of glowing sea glass hide around the room for collectors;
carrying all five out unlocks a hidden second ending, the keeper's
truth. The chain now interlocks ten steps deep: the drawer dials need
the stopped clock cross-referenced with the ship log (the dials run an
hour fast), the safe's symbol order is the book's order corrected for
high water by the tide chart and shell labels, and two combinations
are mandatory — candle plus matches to light the dark alcove where the
wheel handle hides, and rag plus oil to clean the safe's grimed symbol
buttons. Decoy clues are planted with tells: a 1909 keypad code in
brown ink (the keypad was replaced in 1912) and a radio reading a
years-old forecast. Ten lore objects — radio, ship log, shell
collection, scratched photograph, falling barometer, unsent letters,
fallen chair, portrait, tide gauge, dark alcove — carry the story,
and graded hints (nudge, reasoning, answer) only arrive after a stall.
A synthesised suspense score plays underneath — a breathing minor-key
drone, sparse dissonant piano, a heartbeat that surfaces as each lock
falls, string-swell stingers on unlocks and lightning, and a brief
major-key dawn resolution at the escape — all WebAudio, no audio files,
starting on first click and silenced with M. The refined edition adds
brushed-brass panels with rivets, an aged-paper keeper's log, machined
keypad and symbol keys, wood grain and wall moulding, panel entrance
transitions, and a dawn wash as the door opens. Autosave, timer, and
an ending card included. The painterly edition lays a hand-painted
finish over the room: brush-stroke dabs and hairline cracks on damp
stone, salt bloom along the skirting, wet floorboard reflections under
the porthole moon and lanterns, contact shadows grounding every piece
of furniture, diagonal sheen on the tide-tank and cabinet glass,
verdigris patina freckling the vault-door brass, machined bevels with
worn edges on the close-up panels, and a split-tone grade with film
grain that keeps the door the focal point. Eight achievements track
the run live — Cross-Referenced, First Light, Clean Hands, one for
each of the three locks, Sea-Glass Collector, and The Keeper's Truth
for the hidden ending — each raising a banner the moment its real
game state lands, with the running tally beside the inventory.

## Systems at a glance

- 1 room, 3 locks (brass key, 4-digit keypad, tide wheel), 30
  clickable objects, 12 puzzle clues, 10 item types.
- 10-step interlocking chain; two mandatory item combinations
  (candle + matches, rag + oil); two decoy clues with tells.
- Two endings: plain escape, or the hidden keeper's truth with all
  5 sea-glass shards; ending rank by shards, time, clicks, hints.
- Graded hints (nudge, reasoning, answer) after a stall only;
  no timer pressure, no failure state, autosave to localStorage.
- 8 achievements, lock-progress padlocks, objective banner,
  synthesised suspense score and sound — all WebAudio, no files.
- Source split by responsibility under `game/src/`: room and door
  renderers, painterly finish, suspense atmosphere and music score,
  lore objects, item combining, puzzle logic, story and clues with
  the hint ladder, achievements, HUD, and overlay close-up panels.

Plays offline in a desktop browser from its own files; no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080/
```

Or serve the `game/` folder with any static file server and open
`game/index.html`. Node 22.18 or later runs the hand-in program:
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.

## How to play

- Click objects in the room to inspect and use them; hover names them.
- Found items go to the inventory along the bottom; click one to read
  it, click a second item to try combining the pair.
- Some clues are old and lie; check their dates and ink.
- Esc closes a close-up, H asks for a graded hint, M mutes, R restarts.
- The objective banner always names the next job; the padlocks at the
  bottom right track the door's three locks.
- Five sea-glass shards glow in plain sight; collect all five for the
  hidden ending. Fewer shards, and it knows your name.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
