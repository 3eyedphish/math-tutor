// Baker track: the Bakery chapters as missions. Spec section 3.
// Each chapter is a normal MISSIONS entry (so stations, the finale and recording all work as before),
// with track: "bakery" so the picker groups them under "<Name>'s Bakery".
// Station kinds: "quiz" (five items from the skill, generic card) and "game" (own puzzle component).
// `levels` keeps a station inside a range of the skill's levels.
const common = { track: "bakery", scene: "bakery", buddy: { name: "Levi", kind: "starter" }, home: "Bakery", rank: "Head Baker", go: "Open the oven 🔥", doneLabel: "Done ✓" };

export const BAKE_MISSIONS = [
  {
    ...common, id: "bake1", chapter: 1, title: "Opening Day", unit: "Chapter 1 · Measuring", recipe: "ccc",
    headline: "Opening Day at the Bakery!",
    story: (name) => `The oven is hot and the first customers are lining up outside ${name}'s Bakery. Levi the sourdough starter is bubbling with excitement. Head Baker ${name}, measure everything exactly right for the chocolate chip cookies!`,
    finale: (name) => `Head Baker ${name} sold out by noon! Levi is so proud he bubbled over the jar.`,
    allDone: "The cookies are baked! Want to play a station again?",
    stations: [
      { id: "cups", title: "Measuring Cup Puzzle", emoji: "🥄", skill: "measure", kind: "game", blurb: "Pour the right measures to fill the cup exactly." },
      { id: "pantry", title: "Pantry Check", emoji: "🧺", skill: "measure", kind: "quiz", levels: [1, 3], blurb: "Spoons, ounces, pounds and cups: how many of one fit in the other?" },
      { id: "fizz", title: "Why Do Cookies Puff?", emoji: "🧪", skill: "bakeScience", kind: "quiz", levels: [1, 2], blurb: "Bubbles, acids and the chemistry inside the dough." },
    ],
  },
  {
    ...common, id: "bake2", chapter: 2, title: "The Big Party Order", unit: "Chapter 2 · Scaling recipes", recipe: "muffins",
    headline: "A huge party order just came in!",
    story: (name) => `The school needs 72 cookies and a sheet cake by Friday. That is a lot more than one batch! Head Baker ${name}, scale the recipes up and pick the right pan. Levi will help, but the math is up to you.`,
    finale: (name) => `72 cookies and a sheet cake, right on time. The whole school says thank you, Head Baker ${name}!`,
    allDone: "The party order is ready! Want to play a station again?",
    stations: [
      { id: "scaler", title: "Recipe Scaler", emoji: "⚖️", skill: "scale", kind: "quiz", levels: [1, 3], blurb: "Make more, or less, by changing every ingredient the same way." },
      { id: "eggs", title: "Egg Trouble", emoji: "🥚", skill: "scale", kind: "quiz", levels: [4, 5], blurb: "One and a half batches? That means half an egg-sized problem." },
      { id: "pan", title: "Pan Planner", emoji: "🍫", skill: "pans", kind: "quiz", levels: [1, 3], blurb: "Which pan, how many pieces, how much ribbon." },
    ],
  },
  {
    ...common, id: "bake3", chapter: 3, title: "A Letter from Paris", unit: "Chapter 3 · Metric and US", recipe: "madeleines",
    headline: "A letter came all the way from Paris!",
    story: (name) => `A baker friend in Paris sent the recipe for her famous madeleines, all in grams and degrees Celsius. ${name}'s measuring cups and oven are American. Head Baker ${name}, translate the recipe, with Levi's help.`,
    finale: (name) => `Merci, Head Baker ${name}! The madeleines came out golden, even though the recipe crossed an ocean.`,
    allDone: "The madeleines are baked! Want to play a station again?",
    stations: [
      { id: "card", title: "Convert the Card", emoji: "🌍", skill: "convert", kind: "quiz", levels: [1, 3], blurb: "Spoons, cups and ounces: Paris numbers into kitchen numbers." },
      { id: "oven", title: "Set the Oven", emoji: "🔥", skill: "convert", kind: "game", blurb: "Turn the dial to the right temperature, in °F and °C." },
      { id: "weigh", title: "Weigh It", emoji: "⚖️", skill: "convert", kind: "quiz", levels: [3, 3], blurb: "Why bakers weigh: a cup of flour and a cup of sugar are not the same." },
    ],
  },
  {
    ...common, id: "bake4", chapter: 4, title: "Bake Sale Saturday", unit: "Chapter 4 · Time and money", recipe: "brownies",
    headline: "Bake Sale Saturday!",
    story: (name) => `${name} has a stall at the school bake sale, and everything has to be ready by 10:00. The money goes to the class trip. Head Baker ${name}, plan the morning, set the prices and count the profit.`,
    finale: () => "The bake sale made $48.00 for the class trip. Best stall at the sale!",
    allDone: "The stall is a hit! Want to play a station again?",
    stations: [
      { id: "timeline", title: "Ready by 10!", emoji: "⏰", skill: "bakeTime", kind: "quiz", levels: [1, 3], blurb: "Plan backward from 10:00 so everything is ready on time." },
      { id: "prices", title: "Price Tags", emoji: "🏷️", skill: "bakeShop", kind: "quiz", levels: [1, 2], blurb: "How much for a bag, and what does one cookie cost?" },
      { id: "profit", title: "Count the Profit", emoji: "💰", skill: "bakeShop", kind: "quiz", levels: [3, 4], blurb: "Money in, minus ingredients: how much is left for the class trip?" },
    ],
  },
];
export const BAKE_CHAPTER_IDS = BAKE_MISSIONS.map((m) => m.id);
