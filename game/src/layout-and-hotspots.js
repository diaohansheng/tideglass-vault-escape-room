// Room geometry: one fixed 1280x720 frame so the whole escape room —
// door, three locks, mural clue, keypad and inventory — reads at a glance.

export const VIEW = { width: 1280, height: 720 };
export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 58 };
export const INVENTORY_BAR = { x: 0, y: 624, w: 1280, h: 96 };

export const ROOM = {
  wallTop: 58,
  floorTop: 500,
  floorBottom: 624,
  bookshelf: { x: 56, y: 128, w: 190, h: 372 },
  clock: { cx: 372, cy: 158, r: 48 },
  desk: { x: 272, y: 372, w: 240, h: 140 },
  drawer: { x: 296, y: 424, w: 192, h: 68 },
  porthole: { cx: 640, cy: 198, r: 94 },
  tank: { x: 532, y: 348, w: 216, h: 164 },
  valve: { cx: 722, cy: 438, r: 31 },
  door: { x: 788, y: 118, w: 216, h: 394 },
  mural: { x: 788, y: 70, w: 216, h: 42 },
  tideWheel: { cx: 896, cy: 292, r: 64 },
  keyholePlate: { x: 806, y: 386, w: 52, h: 84 },
  doorKeypad: { x: 932, y: 378, w: 58, h: 96 },
  cabinet: { x: 1036, y: 128, w: 180, h: 180 },
  safe: { x: 1036, y: 332, w: 180, h: 160 },
  rug: { cx: 620, cy: 562, rx: 310, ry: 40 },
  tideGauge: { x: 746, y: 140, w: 22, h: 190 },
};

// Clickable regions of the room, in paint order. Labels appear on hover so
// a first-time player learns what can be touched without a tutorial wall.
export const ROOM_HOTSPOTS = [
  { id: "bookshelf", label: "Bookshelf — keeper's books", rect: { x: 56, y: 128, w: 190, h: 372 } },
  { id: "clock", label: "Stopped clock", rect: { x: 322, y: 108, w: 100, h: 100 } },
  { id: "tideChart", label: "Tide chart on the desk", rect: { x: 292, y: 352, w: 110, h: 52 } },
  { id: "drawer", label: "Desk drawer — 3 dials", rect: { x: 296, y: 424, w: 192, h: 68 } },
  { id: "porthole", label: "Porthole — the sea outside", rect: { x: 546, y: 104, w: 188, h: 188 } },
  { id: "tank", label: "Glass tide tank", rect: { x: 532, y: 348, w: 150, h: 164 } },
  { id: "valve", label: "Tank valve wheel", rect: { x: 688, y: 404, w: 68, h: 68 } },
  { id: "mural", label: "Brass mural above the door", rect: { x: 788, y: 66, w: 216, h: 50 } },
  { id: "tideWheel", label: "Lock III — tide wheel", rect: { x: 828, y: 224, w: 136, h: 136 } },
  { id: "keyhole", label: "Lock I — brass keyhole", rect: { x: 802, y: 380, w: 62, h: 96 } },
  { id: "keypad", label: "Lock II — keypad", rect: { x: 928, y: 372, w: 66, h: 108 } },
  { id: "door", label: "Vault door", rect: { x: 788, y: 118, w: 216, h: 394 } },
  { id: "cabinet", label: "Glass cabinet", rect: { x: 1036, y: 128, w: 180, h: 180 } },
  { id: "safe", label: "Wall safe — symbol buttons", rect: { x: 1036, y: 332, w: 180, h: 160 } },
  { id: "rug", label: "Shell rug", rect: { x: 330, y: 528, w: 580, h: 66 } },
  { id: "radio", label: "Old radio — static", rect: { x: 66, y: 138, w: 80, h: 46 } },
  { id: "shipLog", label: "Keeper's ship log", rect: { x: 400, y: 334, w: 76, h: 38 } },
  { id: "shellCollection", label: "Shell collection, labelled by year", rect: { x: 1046, y: 504, w: 168, h: 56 } },
  { id: "oldPhoto", label: "Photograph, 1909", rect: { x: 262, y: 150, w: 58, h: 74 } },
  { id: "barometer", label: "Barometer — falling", rect: { x: 262, y: 246, w: 58, h: 64 } },
  { id: "darkAlcove", label: "Dark alcove in the bookshelf", rect: { x: 146, y: 424, w: 84, h: 64 } },
  { id: "portrait", label: "Keeper portrait — E. Vane, 1911", rect: { x: 441, y: 91, w: 68, h: 86 } },
  { id: "fallenChair", label: "Fallen chair", rect: { x: 258, y: 516, w: 92, h: 84 } },
  { id: "unsentLetters", label: "Unsent letters", rect: { x: 350, y: 582, w: 120, h: 40 } },
  { id: "tideGauge", label: "Tide gauge", rect: { x: 742, y: 140, w: 30, h: 190 } },
];

// Five shards of glowing sea glass hide in plain sight around the room.
// Collecting them is optional depth: it never gates a lock, but the
// ending remembers how many you carried out.
export const SEA_GLASS_SPOTS = [
  { id: 0, x: 118, y: 112, hue: "#57e6c8" },
  { id: 1, x: 454, y: 110, hue: "#7ec8ff" },
  { id: 2, x: 566, y: 486, hue: "#a8e87e" },
  { id: 3, x: 1178, y: 112, hue: "#ffc46b" },
  { id: 4, x: 856, y: 554, hue: "#ff9ecb" },
];

for (const spot of SEA_GLASS_SPOTS) {
  ROOM_HOTSPOTS.push({
    id: `seaGlass:${spot.id}`,
    label: "Glowing sea glass — take it",
    rect: { x: spot.x - 20, y: spot.y - 20, w: 40, h: 40 },
  });
}

export function hotspotAt(x, y) {
  // Later entries are more specific (the door's locks sit inside the door),
  // so search from the end and let specific regions win over broad ones,
  // except the door itself which is checked after its locks.
  const order = [...ROOM_HOTSPOTS].sort((a, b) => {
    const areaA = a.rect.w * a.rect.h;
    const areaB = b.rect.w * b.rect.h;
    return areaA - areaB;
  });
  for (const spot of order) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

export const TOP_BUTTONS = [
  { id: "hint", label: "HINT", rect: { x: 986, y: 12, w: 82, h: 34 } },
  { id: "mute", label: "SOUND", rect: { x: 1078, y: 12, w: 82, h: 34 } },
  { id: "restart", label: "RESTART", rect: { x: 1170, y: 12, w: 96, h: 34 } },
];

export function inventorySlotRect(index) {
  return { x: 196 + index * 118, y: 636, w: 106, h: 72 };
}

export const INVENTORY_SLOTS = 6;
