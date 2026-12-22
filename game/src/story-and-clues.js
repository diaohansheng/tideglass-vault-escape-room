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
  "Click objects to inspect; click two inventory items to combine them.",
  "Some clues are old, and old clues lie. Check their dates.",
  "Five sea-glass shards hide here. All five change the ending.",
  "Esc closes a close-up · H graded hint · M mute · R restart",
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
  rag: {
    name: "Dry rag",
    shortName: "Rag",
    examine: "A clean-ish rag from the fallen chair. Dry, it only smears grime around. Think oil.",
  },
  matches: {
    name: "Box of matches",
    shortName: "Matches",
    examine: "Keeper's matches, still dry. They want something worth lighting.",
  },
  candle: {
    name: "Stub candle",
    shortName: "Candle",
    examine: "A stub of tallow candle from the cabinet. Unlit, it is only a promise.",
  },
  litCandle: {
    name: "Lit candle",
    shortName: "Lit candle",
    examine: "A small, brave flame. Carry it to the dark alcove in the bookshelf.",
  },
  oilyRag: {
    name: "Oily rag",
    shortName: "Oily rag",
    examine: "Rag soaked in lamp oil. It will lift grime off the safe's symbol buttons — or a portrait.",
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
  "“And the STAR keeps the number 4.",
  "But mind the tide: the chart corrects",
  "the order on a high-water night.”",
];

export const TIDE_CHART_LINES = [
  "TIDE CHART — TONIGHT",
  "",
  "Low water ......... the vault rests",
  "High water ....... the vault groans",
  "Low water ......... the vault rests",
  "",
  "Scrawled in the margin, in fresh ink:",
  "“High water tonight — the vault groans.",
  "When it groans, WAVE shoulders",
  "before SHELL. The book is for low water.”",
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
  "",
  "But is 7:24 the drawer's number?",
  "The ship log on the desk keeps",
  "the keeper's habits. Cross-check it.",
];

export const SHIP_LOG_LINES = [
  "SHIP LOG — KEEPER'S HAND",
  "",
  "“Dials run one hour fast since the",
  "spring tide, and I never reset them.",
  "Whatever hour the clock shows,",
  "the drawer wants one more.”",
  "",
  "An older page, brown ink, dated 1909:",
  "“Keypad: 2 9 4 7.” — but the keypad",
  "was replaced in 1912. Old ink lies.",
];

export const RADIO_LINES = [
  "You turn the dial. Static, then a voice",
  "reading numbers through the storm:",
  "",
  "“…seven… two… four… seven… two…”",
  "",
  "A shipping forecast, years out of date,",
  "or the sea practising. Either way,",
  "it is not talking to you.",
];

export const SHELL_COLLECTION_LINES = [
  "Every shell labelled by year, in a",
  "hand that never hurried. The newest",
  "label, still pale, reads:",
  "",
  "“High-water year. WAVE before SHELL,",
  "as the chart says. Trust the chart",
  "over the book when the vault groans.”",
];

export const OLD_PHOTO_LINES = [
  "Two keepers before the vault door, 1909.",
  "One face has been scratched out with a pin,",
  "patiently, line by line.",
  "",
  "On the back, in pencil:",
  "“E. Vane and —. He answered it.",
  "We do not say his name in the room.”",
];

export const BAROMETER_LINES = [
  "The needle has fallen past STORM",
  "and taps the glass, asking to be let",
  "further down. High water, then —",
  "the chart's correction applies tonight.",
];

export const UNSENT_LETTERS_LINES = [
  "Letters tied with twine, none of them sent.",
  "The top one begins:",
  "",
  "“If the knocking starts again I will",
  "count the sea glass into the door and",
  "let the tide take the room instead—”",
  "",
  "It ends there. They all end there.",
];

export const PORTRAIT_LINES = [
  "E. VANE · 1911. The varnish is thick",
  "with lamp soot; his eyes follow you",
  "because the painter was very good.",
  "Probably because the painter was good.",
];

export const PORTRAIT_CLEANED_LINES = [
  "The oily rag lifts forty years of soot.",
  "Under the varnish, scratched into the",
  "paint with a pin, small and steady:",
  "",
  "“Five pieces of the tide, carried out",
  "together, and it cannot follow you.",
  "Fewer, and it knows your name. — E.V.”",
];

export const ALCOVE_DARK_LINES = [
  "An arched alcove in the bookshelf's lowest shelf,",
  "black as the inside of a shell.",
  "Something in there has a handle's shape.",
  "You need a flame to reach it safely.",
];

export const LAST_LOG_PAGE_LINES = [
  "THE LAST LOG PAGE",
  "",
  "“I hid the wheel handle in the alcove",
  "where only candlelight goes, and the",
  "safe's buttons under grime, so that",
  "whoever opens this room must work",
  "for it slowly, the way I did.”",
  "",
  "Beneath the page: the tide-wheel handle.",
];

export const TIDE_GAUGE_LINES = [
  "The tide gauge stands at the red line:",
  "high water, the vault groaning under",
  "the pressure of the whole sea.",
  "Tonight, the chart outranks the book.",
];

export const HIDDEN_ENDING_LINES = [
  "Five shards of sea glass, carried out together,",
  "and the knocking stops mid-knock —",
  "as if the tide has counted them and is satisfied.",
  "",
  "On the wet stone you find a sixth thing:",
  "the last log page, dry, in a hand you know.",
  "“You kept the observatory, Wren. Now it keeps",
  "its distance.” The lantern behind you goes out,",
  "gently, like an eye closing in sleep.",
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
  if (!state.drawerOpen) return "Objective: the drawer dials want 3 numbers — clock and ship log together.";
  if (!state.cabinetOpen) return "Objective: the iron key fits something glass. Look right.";
  if (!state.tankDrained) return "Objective: something rusted needs oil before it will turn.";
  if (!state.alcoveLit) return "Objective: the dark alcove hides something. It wants a flame.";
  if (!state.safeCleaned) return "Objective: grime hides the safe's symbols. A rag, some oil…";
  if (!state.safeOpen) return "Objective: four symbols — the book's order, corrected for high water.";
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
      "The drawer dials want three numbers. Something stopped at a memorable moment — but the keeper had a habit about it.",
      "The clock stopped at 7:24. The ship log on the desk says the dials run one hour fast. Cross-reference them.",
      "7:24 plus one hour: set the drawer dials to 8 - 2 - 4. (The radio's numbers are a decoy.)",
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
  if (!state.alcoveLit) {
    return [
      "The alcove in the bookshelf is too dark to reach into. The cabinet and the drawer each held half of a flame.",
      "Combine the candle with the matches: click one in the inventory, then click the other.",
      "Light the candle, then click the dark alcove. The tide-wheel handle is inside.",
    ];
  }
  if (!state.safeCleaned) {
    return [
      "Grime covers the safe's symbol buttons. Something soft, something oily.",
      "Take the rag from the fallen chair and combine it with the oil can in the inventory.",
      "Click the rag, then the oil can, to make an oily rag. Then click the wall safe to clean it.",
    ];
  }
  if (!state.safeOpen) {
    return [
      "The safe wants symbols in the keeper's order — but tonight is high water, and the book was written for low.",
      "The book says STAR, MOON, SHELL, WAVE. The tide chart and shell labels correct it: on a groaning night, WAVE shoulders before SHELL.",
      "Press STAR, MOON, WAVE, SHELL on the wall safe.",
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
      "MOON 2, WAVE 7, STAR 4, SHELL 9 — enter 2 7 4 9. (The log's 1909 code, 2947, is a decoy.)",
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
  drawerOpen: "The drawer sighs open: an iron key, a torn note, and dry matches.",
  cabinetLocked: "Locked. Behind the glass, an oil can glints.",
  cabinetOpen: "The cabinet opens. You take the oil can and a stub candle.",
  valveRusted: "The valve will not budge. Rust has it by the throat.",
  valveOiled: "Oil creeps into the rust. Now — turn.",
  tankDrained: "Water rushes out. In the shallows: etched letters, and no handle — it is hidden elsewhere.",
  safeLocked: "Four symbol buttons under forty years of grime. Clean them first.",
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
