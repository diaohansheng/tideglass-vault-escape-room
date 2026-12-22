// Item combining: click one inventory item, then click a second to try
// them together. Two real recipes hide in the room — a candle wants its
// matches, and a dry rag wants a little of the oil can's oil (the can
// itself stays in your pocket; the valve still needs it).

import { grantItem, removeItem, hasItem, markProgress, setToast } from "./game-state.js";
import { playPickup, playDenied } from "./sound-synth.js";

export const COMBINE_RECIPES = [
  {
    ingredients: ["candle", "matches"],
    result: "litCandle",
    consumes: ["candle", "matches"],
    toast: "The match flares. Candle lit — now the dark places have to answer.",
  },
  {
    ingredients: ["rag", "oilCan"],
    result: "oilyRag",
    consumes: ["rag"],
    toast: "You soak the rag in lamp oil. It will lift grime off anything brass — or varnished.",
  },
];

export function findCombineRecipe(itemA, itemB) {
  return COMBINE_RECIPES.find((recipe) =>
    recipe.ingredients.includes(itemA) && recipe.ingredients.includes(itemB) && itemA !== itemB);
}

// Returns true when the pair combined; false when they refuse each other.
export function tryCombineItems(state, itemA, itemB, fx) {
  const recipe = findCombineRecipe(itemA, itemB);
  if (!recipe || !hasItem(state, itemA) || !hasItem(state, itemB)) return false;
  for (const consumed of recipe.consumes) removeItem(state, consumed);
  grantItem(state, recipe.result);
  state.selectedItem = recipe.result;
  markProgress(state);
  setToast(state, recipe.toast);
  playPickup();
  if (fx) fx.burst(640, 640);
  return true;
}

export function refuseCombine(state, itemA, itemB, nameOf) {
  setToast(state, `The ${nameOf(itemA).toLowerCase()} and the ${nameOf(itemB).toLowerCase()} refuse each other. Some pairs work: think flame, think oil.`);
  playDenied();
}
