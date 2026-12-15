// Baker track: the story recipes (for math problems, not "bake it for real" cards).
// Spec section 12. Amounts in both systems. Volume amounts are stored in teaspoons (`tsp`) so
// the tests can re-derive grams from GRAMS_PER_CUP; counted things use `count` + PER_UNIT.
// Ingredient fields: name, us (display text), tsp | count, key (GRAMS_PER_CUP / PER_UNIT key), g, ml.
import { usVolume } from "./units.js";

const cup = (n, d = 1) => Math.round((48 * n) / d);

export const RECIPES = [
  {
    id: "ccc", name: "Chocolate chip cookies", emoji: "🍪", makes: 24, unit: "cookies", oven: { f: 375, c: 190 }, minutes: [9, 11],
    ingredients: [
      { name: "flour", us: "2 1/4 c", tsp: cup(9, 4), key: "flour", g: 270 },
      { name: "butter (2 sticks)", us: "1 c", tsp: cup(1), key: "butter", g: 227 },
      { name: "sugar", us: "3/4 c", tsp: cup(3, 4), key: "sugar", g: 150 },
      { name: "brown sugar", us: "3/4 c", tsp: cup(3, 4), key: "brownSugar", g: 160 },
      { name: "eggs", us: "2", count: 2, key: "egg", g: 100 },
      { name: "baking soda", us: "1 tsp", count: 1, key: "bakingSodaTsp", g: 6 },
      { name: "salt", us: "1 tsp", count: 1, key: "saltTsp", g: 6 },
      { name: "vanilla", us: "2 tsp", ml: 10 },
      { name: "chocolate chips", us: "2 c", tsp: cup(2), key: "chips", g: 340 },
    ],
  },
  {
    id: "pancakes", name: "Pancakes", emoji: "🥞", makes: 8, unit: "pancakes", griddle: true,
    ingredients: [
      { name: "flour", us: "1 c", tsp: cup(1), key: "flour", g: 120 },
      { name: "sugar", us: "1 tbsp", tsp: 3 },
      { name: "baking powder", us: "2 tsp" },
      { name: "salt", us: "1/4 tsp" },
      { name: "milk", us: "1 c", tsp: cup(1), key: "milk", g: 240, ml: 240 },
      { name: "egg", us: "1", count: 1, key: "egg", g: 50 },
      { name: "melted butter", us: "2 tbsp", tsp: 6, key: "butter", g: 28 },
    ],
  },
  {
    id: "muffins", name: "Banana muffins", emoji: "🧁", makes: 12, unit: "muffins", oven: { f: 350, c: 180 }, minutes: [20, 25],
    ingredients: [
      { name: "flour", us: "2 c", tsp: cup(2), key: "flour", g: 240 },
      { name: "sugar", us: "3/4 c", tsp: cup(3, 4), key: "sugar", g: 150 },
      { name: "baking soda", us: "1 tsp", count: 1, key: "bakingSodaTsp", g: 6 },
      { name: "bananas", us: "3" },
      { name: "melted butter", us: "1/3 c", tsp: cup(1, 3), key: "butter", g: 75 },
      { name: "egg", us: "1", count: 1, key: "egg", g: 50 },
    ],
  },
  {
    id: "sheetcake", name: "Party sheet cake", emoji: "🍰", makes: 1, unit: "9 × 13 inch cake", pan: { w: 9, h: 13 }, oven: { f: 350, c: 180 }, minutes: [30, 35],
    ingredients: [
      { name: "flour", us: "2 1/2 c", tsp: cup(5, 2), key: "flour", g: 300 },
      { name: "sugar", us: "1 1/2 c", tsp: cup(3, 2), key: "sugar", g: 300 },
      { name: "milk", us: "1 c", tsp: cup(1), key: "milk", g: 240, ml: 240 },
      { name: "butter", us: "1/2 c", tsp: cup(1, 2), key: "butter", g: 114 },
      { name: "eggs", us: "3", count: 3, key: "egg", g: 150 },
      { name: "baking powder", us: "2 1/2 tsp", count: 2.5, key: "bakingPowderTsp", g: 10 },
    ],
  },
  {
    id: "brownies", name: "Brownies", emoji: "🍫", makes: 16, unit: "brownies", pan: { w: 8, h: 8 }, oven: { f: 350, c: 180 }, minutes: [20, 25],
    ingredients: [
      { name: "butter", us: "1/2 c", tsp: cup(1, 2), key: "butter", g: 114 },
      { name: "sugar", us: "1 c", tsp: cup(1), key: "sugar", g: 200 },
      { name: "eggs", us: "2", count: 2, key: "egg", g: 100 },
      { name: "cocoa", us: "1/3 c", tsp: cup(1, 3), key: "cocoa", g: 28 },
      { name: "flour", us: "1/2 c", tsp: cup(1, 2), key: "flour", g: 60 },
    ],
  },
  {
    // The "Paris card": metric only. 4 g baking powder is 1 tsp.
    id: "madeleines", name: "Paris madeleines", emoji: "🥐", makes: 24, unit: "madeleines", oven: { f: 400, c: 200 }, minutes: [10, 10], metricOnly: true,
    ingredients: [
      { name: "flour", g: 100 },
      { name: "sugar", g: 100 },
      { name: "butter", g: 100 },
      { name: "eggs", count: 2, key: "egg", g: 100 },
      { name: "baking powder", count: 1, key: "bakingPowderTsp", g: 4 },
    ],
  },
  {
    id: "shortbread", name: "1-2-3 shortbread", emoji: "🍪", makes: 16, unit: "cookies", oven: { f: 325, c: 160 }, minutes: [20, 25], metricOnly: true,
    ingredients: [
      { name: "sugar", g: 100 },
      { name: "butter", g: 200 },
      { name: "flour", g: 300 },
      { name: "salt", us: "a pinch" },
    ],
  },
  {
    // Baker's percentages: flour is 100%.
    id: "bread", name: "Levi's bread", emoji: "🍞", makes: 1, unit: "loaf", oven: { f: 450, c: 230 }, minutes: [30, 35], metricOnly: true,
    ingredients: [
      { name: "bread flour", g: 500, pct: 100 },
      { name: "water", g: 325, pct: 65 },
      { name: "salt", g: 10, pct: 2 },
      { name: "instant yeast (1 packet)", g: 7, count: 1, key: "yeastPacket" },
    ],
  },
];

export const RECIPE = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

// "2 1/4 c" etc. for any teaspoon amount: "1 cup + 2 tbsp".
export const ingredientUs = (ing) => (ing.tsp ? usVolume(ing.tsp) : ing.us || "");
