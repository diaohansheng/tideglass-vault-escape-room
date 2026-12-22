// Achievements: eight milestones read straight off the real game state —
// no separate bookkeeping to drift. A banner celebrates each one the
// moment it lands; the inventory bar keeps the running count in sight.

export const ACHIEVEMENTS = [
  { id: "cross-referenced", title: "Cross-Referenced", detail: "two clues, one dial code", earned: (s) => s.drawerOpen },
  { id: "first-light", title: "First Light", detail: "candle and matches, combined", earned: (s) => s.inventory.includes("litCandle") || s.alcoveLit },
  { id: "clean-hands", title: "Clean Hands", detail: "an oily rag wipes the safe clean", earned: (s) => s.safeCleaned },
  { id: "lock-one", title: "Lock I Open", detail: "the brass key turns", earned: (s) => s.brassKeyUsed },
  { id: "lock-two", title: "Lock II Open", detail: "the mural's order, spoken in numbers", earned: (s) => s.keypadSolved },
  { id: "lock-three", title: "Lock III Open", detail: "the tide wheel gives", earned: (s) => s.wheelTurned },
  { id: "sea-glass", title: "Sea-Glass Collector", detail: "all five shards found", earned: (s) => s.seaGlass.length >= 5 },
  { id: "keepers-truth", title: "The Keeper's Truth", detail: "the hidden second ending", earned: (s) => s.escaped && s.seaGlass.length >= 5 },
];

export function earnedAchievements(state) {
  return ACHIEVEMENTS.filter((a) => a.earned(state));
}

export function achievementCount(state) {
  return earnedAchievements(state).length;
}
