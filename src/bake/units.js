// Baker track: the single source of truth for kitchen units and conversions.
// Pure data and helpers, no UI. Spec: /mnt/project-files/baker-track/SPEC.md section 2.
//
// Rule of thumb for items that use these tables: inside one system the sign is "=" (3 tsp = 1 tbsp).
// Between systems it is always "about" or "≈", except the exact 1 in = 2.54 cm.
//
// Ingredient weights per US cup: King Arthur ingredient weight chart,
// https://www.kingarthurbaking.com/learn/ingredient-weight-chart (checked 2026-12-15).

// Exact by definition (US customary is defined from the metric system).
export const EXACT = {
  in_cm: 2.54,
  oz_g: 28.349523125,
  lb_g: 453.59237,
  cup_ml: 236.5882365,
  tbsp_ml: 236.5882365 / 16,
  tsp_ml: 236.5882365 / 48,
  floz_ml: 236.5882365 / 8,
};

// What the app teaches. Every one is approximate (except that 2.5 is the mental-math cousin of 2.54).
// Self-consistent on purpose: 3 x 5 = 15, 16 x 15 = 240, 2 x 15 = 30.
export const KITCHEN = { in_cm: 2.5, oz_g: 28, lb_g: 450, kg_lb: 2.2, cup_ml: 240, tbsp_ml: 15, tsp_ml: 5, floz_ml: 30 };

// US volume in teaspoons (exact), US weight in oz, metric in the smallest unit of each family.
export const US_VOLUME = { tsp: 1, tbsp: 3, floz: 6, cup: 48, pint: 96, quart: 192, gallon: 768 };
export const US_WEIGHT = { oz: 1, lb: 16 };
export const METRIC = { mL: 1, L: 1000, g: 1, kg: 1000, mm: 1, cm: 10, m: 1000 };

export const GRAMS_PER_CUP = {
  flour: 120, wwflour: 113, sugar: 200, brownSugar: 213, powderedSugar: 113,
  butter: 227, milk: 240, water: 240, cocoa: 84, oats: 113, chips: 170,
};
export const PER_UNIT = { egg: 50, butterStick: 113, honeyTbsp: 21, bakingPowderTsp: 4, bakingSodaTsp: 6, saltTsp: 6, yeastPacket: 7 };

// [oven dial in °F, the °C a real dial uses]
export const OVEN = [[300, 150], [325, 160], [350, 180], [375, 190], [400, 200], [425, 220], [450, 230]];

export const cToF = (c) => (c * 9) / 5 + 32;
export const fToC = (f) => ((f - 32) * 5) / 9;

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

// 56 tsp -> "1 cup + 2 tbsp + 2 tsp"
export function usVolume(qtyInTsp) {
  let r = Math.round(qtyInTsp);
  if (r <= 0) return "0 tsp";
  const parts = [];
  for (const [u, name, plural] of [["cup", "cup", "cups"], ["tbsp", "tbsp", "tbsp"], ["tsp", "tsp", "tsp"]]) {
    const k = Math.floor(r / US_VOLUME[u]);
    if (k) { parts.push(`${k} ${k === 1 ? name : plural}`); r -= k * US_VOLUME[u]; }
  }
  return parts.join(" + ");
}

// Text form used inside problem text: "1 1/2", "3/4", "2". ASCII on purpose (the fraction checker parses it).
export function fracText(n, d = 1) {
  const g = gcd(n, d) || 1; n /= g; d /= g;
  const whole = Math.floor(n / d), rem = n - whole * d;
  if (!rem) return String(whole);
  return whole ? `${whole} ${rem}/${d}` : `${rem}/${d}`;
}

const GLYPH = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/6": "⅙", "5/6": "⅚", "1/8": "⅛", "3/8": "⅜", "5/8": "⅝", "7/8": "⅞" };
// Picture form (recipe cards, cups): "1½", "¾". Falls back to "2/5" for fractions with no glyph.
export function fracGlyph(n, d = 1) {
  const g = gcd(n, d) || 1; n /= g; d /= g;
  const whole = Math.floor(n / d), rem = n - whole * d;
  if (!rem) return String(whole);
  const f = GLYPH[`${rem}/${d}`] || `${rem}/${d}`;
  return whole ? `${whole}${f}` : f;
}

// Teaspoons -> a reduced fraction of a cup, {n, d}. 36 tsp -> 3/4, 16 tsp -> 1/3.
export function toCups(tsp) {
  const g = gcd(tsp, US_VOLUME.cup) || 1;
  return { n: tsp / g, d: US_VOLUME.cup / g };
}
