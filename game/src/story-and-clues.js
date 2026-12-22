// Story text, clue wording, objective lines and the staged hint ladder.
// Every puzzle answer is derivable from words the player can read in the room.

export const GAME_TITLE = "THE TIDEGLASS VAULT";

export const INTRO_LINES = [
  "From the keeper's log, last entry, undated:",
  "“The tide is higher than the chart allows.",
  "Something knocked three times from inside the vault.",
  "I did not answer. God forgive me, I locked it in.”",
  "",
  "You are Wren, night keeper of the tidal observatory.",
  "A storm surge has slammed the vault door; three locks",
  "hold it: a brass key, a keypad, and the tide wheel.",
  "Everything you need is here — every clue in plain sight.",
];

export const HOW_TO_PLAY_LINES = [
  "Click objects to inspect and use them; found items collect below.",
  "Five shards of sea glass glow around the room — collect them all.",
  "Esc closes a close-up · H hint · M mute · R restart",
];

export const ITEM_CATALOG = {
  cabinetKey: {
    name: "Iron cabinet key",
    shortName: "Cabinet key",
    examine: "A small iron key, stamped with a wave. It should fit the glass cabinet.",
  },
  tornNote: {
    name: "Torn keeper's note",
    shortName: "Torn note",
    examine: "“The keypad listens in the mural's order. First, the MOON: 2.” The rest is torn away.",
  },
  oilCan: {
    name: "Oil can",
    shortName: "Oil can",
    examine: "Still half full. Rusted metal drinks this gladly.",
  },
  brassKey: {
    name: "Brass door key",
    shortName: "Brass key",
    examine: "Heavy, warm, and cut for the vault door's first lock.",
  },
  wheelHandle: {
    name: "Tide-wheel handle",
    shortName: "Wheel handle",
    examine: "A crank handle with a square socket — the missing grip of the tide wheel.",
  },
};

export const BOOK_LINES = [
  "THE KEEPER'S ORDER",
  "",
  "“When the sea knocks, answer in the order",
  "the tide taught us, and the safe will open:",
  "",
  "        STAR, then MOON,",
  "        then SHELL, then WAVE.”",
  "",
  "A second hand has pencilled beneath:",
  "“And the STAR keeps the number 4.”",
];

export const TIDE_CHART_LINES = [
  "TIDE CHART — TONIGHT",
  "",
  "Low water ......... the vault rests",
  "High water ....... the vault groans",
  "Low water ......... the vault rests",
  "",
  "Scrawled in the margin:",
  "“The drawer still remembers the hour",
  "the old clock stopped.”",
];

export const SAFE_INNER_LINES = [
  "Inside the safe: the brass door key,",
  "resting on a folded card.",
  "",
  "“STAR = 4. The mural above the door",
  "says in what order to speak them.”",
];

export const TANK_ETCHING_LINES = [
  "As the water falls, letters show through",
  "the glass, etched by a patient hand:",
  "",
  "        “WAVE = 7”",
];

export const RUG_LINES = [
  "The rug is woven with shells around a",
  "single pearl. You count them twice:",
  "",
  "        nine shells.",
  "",
  "Beneath the rug, a floorboard is carved:",
  "“SHELL = the count of me.”",
];

export const MURAL_LINES = [
  "Above the door, four brass symbols in a row:",
  "",
  "   MOON    WAVE    STAR    SHELL",
  "",
  "Under them, in the keeper's neat hand:",
  "“Speak the numbers in this order.”",
];

export const CLOCK_LINES = [
  "The observatory clock stopped long ago,",
  "its hands frozen at 7:24. The second hand",
  "still twitches, as if it remembers.",
];

export const ENDING_LINES = [
  "The tide wheel turns, the pressure sighs out,",
  "and the vault door swings open on a grey dawn.",
  "Gulls. Wet stone. The whole breathing sea.",
  "",
  "Behind you, the lantern still burns in the empty room,",
  "swinging gently — as if someone has just walked past it.",
  "You do not go back to put it out.",
  "",
  "You kept the observatory, Wren. You kept yourself.",
];

// One objective line per stage of the chain; the banner always shows the
// earliest unfinished job so a new player is never lost.
export function objectiveForState(state) {
  if (state.escaped) return "You are out. The sea kept its secrets; you kept yours.";
  const locks = lockProgress(state);
  if (locks.open === 3) return "All three locks are open — pull the vault door wide.";
  if (!state.drawerOpen) return "Objective: find a way into the desk drawer (its dials want 3 numbers).";
  if (!state.cabinetOpen) return "Objective: the iron key fits something glass. Look right.";
  if (!state.tankDrained) return "Objective: something rusted needs oil before it will turn.";
  if (!state.safeOpen) return "Objective: the wall safe wants four symbols in the keeper's order.";
  if (!state.brassKeyUsed) return "Objective: use the brass key on Lock I of the vault door.";
  if (!state.keypadSolved) return "Objective: speak four numbers to Lock II, in the mural's order.";
  if (!state.wheelTurned) return "Objective: fit the handle and turn the tide wheel, Lock III.";
  return "Objective: open the vault door.";
}

export function lockProgress(state) {
  const parts = [
    { id: "brass", label: "Lock I · Brass key", open: state.brassKeyUsed },
    { id: "keypad", label: "Lock II · Keypad", open: state.keypadSolved },
    { id: "wheel", label: "Lock III · Tide wheel", open: state.wheelTurned },
  ];
  return { parts, open: parts.filter((p) => p.open).length };
}

// Hints are staged: a nudge first, the reasoning second, the answer last.
// They are only offered after the room has stalled (see game-state).
export function hintLadderForState(state) {
  if (!state.drawerOpen) {
    return [
      "The drawer dials want three numbers. Something in this room stopped at a memorable moment.",
      "Look at the clock above the desk — and read the tide chart beside the lamp.",
      "The clock stopped at 7:24. Set the drawer dials to 7 - 2 - 4.",
    ];
  }
  if (!state.cabinetOpen) {
    return [
      "You are carrying a small iron key. Which lock in the room is small and iron?",
      "The glass cabinet on the right wall has exactly that keyhole.",
      "Click the glass cabinet; the iron key turns by itself.",
    ];
  }
  if (!state.tankDrained) {
    return [
      "The tank's valve wheel is rusted stiff. You found something for rust.",
      "Oil the valve first, then turn it. Watch what the falling water reveals.",
      "Click the valve: the oil can frees it, and the tank drains to show a handle and a number.",
    ];
  }
  if (!state.safeOpen) {
    return [
      "The safe wants symbols, not numbers. The keeper wrote the order down somewhere.",
      "A book on the shelf is titled The Keeper's Order. Read it, then press the safe's symbols.",
      "Press STAR, MOON, SHELL, WAVE on the wall safe.",
    ];
  }
  if (!state.brassKeyUsed) {
    return [
      "The brass key is heavy in your pocket. The door has been waiting for it.",
      "Click Lock I on the vault door, the round brass keyhole.",
      "Click the brass keyhole on the left side of the door.",
    ];
  }
  if (!state.keypadSolved) {
    return [
      "Four numbers, spoken in the mural's order: MOON, WAVE, STAR, SHELL. You have met all four.",
      "MOON is on the torn note, WAVE was etched in the tank, STAR in the book, SHELL counted on the rug.",
      "MOON 2, WAVE 7, STAR 4, SHELL 9 — enter 2 7 4 9 on the keypad.",
    ];
  }
  if (!state.wheelTurned) {
    return [
      "One lock left, and it is missing its grip. You are carrying the grip.",
      "Fit the wheel handle to the tide wheel at the door's centre, then turn.",
      "Click the tide wheel; the handle seats and three turns bleed the pressure away.",
    ];
  }
  return ["The door is ready. Click it and step into the dawn."];
}

export const FEEDBACK = {
  drawerLocked: "Three brass dials. They want a number the room remembers.",
  drawerWrong: "The dials click… and hold. That is not the number.",
  drawerOpen: "The drawer sighs open: an iron key and a torn note.",
  cabinetLocked: "Locked. Behind the glass, an oil can glints.",
  cabinetOpen: "The cabinet opens. You take the oil can.",
  valveRusted: "The valve will not budge. Rust has it by the throat.",
  valveOiled: "Oil creeps into the rust. Now — turn.",
  tankDrained: "Water rushes out. In the shallows: a crank handle, and etched letters.",
  safeLocked: "Four symbol buttons: moon, wave, star, shell. An order, then.",
  safeWrong: "A dull thunk. The safe resets its symbols.",
  safeOpen: "The safe swings open on the brass door key.",
  keypadLocked: "The keypad wakes. Four digits, in the mural's order.",
  keypadWrong: "A flat buzz. The keypad clears itself.",
  keypadSolved: "Four soft chimes. Lock II lets go.",
  brassUsed: "The brass key turns like it was never away. Lock I opens.",
  wheelNoHandle: "The tide wheel has no handle — only a square, empty socket.",
  wheelFitted: "The handle seats with a clunk. Turn it. Turn it again.",
  wheelTurned: "Pressure sighs through the pipes. Lock III is open.",
  doorStillLocked: "The door holds. Count the locks still shut.",
  escaped: "Dawn, gulls, and the whole breathing sea.",
};
