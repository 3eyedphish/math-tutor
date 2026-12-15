// Nature's Numbers photos: ONE entry per photo. Adding a photo is a data-only change:
//   1. shrink it into img/:  python3 tools/photos.py src/class/photos/inbox/<file> <id>
//   2. add an entry below with the same id (see README.md in this folder).
// The build inlines every photo with show !== false, so the board still works offline.
//
// Fields
//   id       file name in img/ without ".jpg" (lowercase-with-dashes)
//   title    shown under the photo
//   where    which lessons show it: "count" (Count nature's spirals), "howto" (How to count
//            spirals), "gallery" (Spirals in nature photos)
//   count    optional { n, what }: n is the fill-in box the class answers, what is the words after it
//   ask      optional "Ask the class" question; answer is hidden behind "Show the answer"
//   reveal   optional id of another photo shown behind a button (e.g. the same thing, spirals drawn on)
//   revealLabel  button text for reveal
//   overlay  true when someone drew lines on top of the photo (shown with an "overlay" tag)
//   shape    "square" (cropped to a square) or "whole" (shown whole, for wide/tall pictures)
//   lab      optional Thinking Lab question that shows this photo (same fields as a Lab item:
//            text, answerType, answer, choices / template, hint, steps)
//   credit   short credit shown on the card
//   source   where it came from (a URL, or who sent it)
//   license  "CC0", "Public domain", "CC BY-SA 4.0"..., or "Unknown"
//   free     true = checked free to use (CC0 / public domain / open licence, credit given),
//            false = known NOT free (stock watermark, site credit), null = not checked yet
//   show     false keeps the photo out of the app (it is not built in at all)
export const PHOTOS = [
  // ── Count nature's spirals (PR #32, all CC0 / public domain from Wikimedia Commons) ──
  { id: "trillium", title: "Trillium", where: ["count"], count: { n: 3, what: "petals" }, credit: "Cbaile19, CC0", source: "https://commons.wikimedia.org/wiki/File:Trillium_grandiflorum,_fading_to_pink,_2022-05-12,_Trillium_Trail,_02.jpg", license: "CC0", free: true },
  { id: "buttercup", title: "Buttercup", where: ["count"], count: { n: 5, what: "petals" }, credit: "Cbaile19, CC0", source: "https://commons.wikimedia.org/wiki/File:Ranunculus_repens,_2024-05-04,_Beechview.jpg", license: "CC0", free: true },
  { id: "cosmos", title: "Cosmos", where: ["count"], count: { n: 8, what: "petals, often" }, credit: "Kryesmin, CC0", source: "https://commons.wikimedia.org/wiki/File:Cosmos_bipinnatus_(flowers)_01.jpg", license: "CC0", free: true },
  { id: "black-eyed-susan", title: "Black-eyed Susan", where: ["count"], count: { n: 13, what: "petals, often" }, credit: "E. Tramontana/USFWS, public domain", source: "https://commons.wikimedia.org/wiki/File:Lake_Woodruff_NWR_Rudbeckia_hirta_23_July_2013.png", license: "Public domain", free: true },
  { id: "pinecone", title: "Pinecone", where: ["count"], count: { n: 8, what: "spirals one way, 13 the other (often)" }, reveal: "pinecone-8-13", revealLabel: "Show one spiral of each set", credit: "RoRo, CC0", source: "https://commons.wikimedia.org/wiki/File:Pine_cone_detail_1.jpg", license: "CC0", free: true },
  { id: "pineapple", title: "Pineapple", where: ["count"], count: { n: 8, what: "spirals one way, 13 the other (often)" }, credit: "Wilfredo Rodríguez, CC0", source: "https://commons.wikimedia.org/wiki/File:Pineapple_fruit_2.jpg", license: "CC0", free: true },
  { id: "sunflower", title: "Sunflower head", where: ["count"], count: { n: 34, what: "spirals one way, 55 the other (often)" }, reveal: "sunflower-two-spirals", revealLabel: "Show one spiral each way", credit: "Morgan Sessions, CC0", source: "https://commons.wikimedia.org/wiki/File:Seeding_sunflower_(Unsplash).jpg", license: "CC0", free: true },

  // ── Sent by Evan, 2026-12-15 ──
  {
    id: "sunflower-two-spirals", title: "One spiral each way", where: ["howto"],
    ask: "The red seeds make one spiral, the yellow seeds another. Which way does each one turn?", answer: "They turn opposite ways. Every seed sits on one spiral of each set, so you count each set separately.",
    lab: { text: "The red seeds are one spiral. The yellow seeds are one spiral going the other way.\nSay you count 34 spirals like the red one. The other set is usually the next Fibonacci number.\nHow many spirals like the yellow one?", answerType: "number", answer: "55", hint: "Fibonacci numbers: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89…", steps: ["Find 34 in 1, 1, 2, 3, 5, 8, 13, 21, 34…", "The next one is 21 + 34 = 55"] },
    credit: "thesmarthappyproject.com (on the picture)", source: "Sent by Evan; credit printed on the image", license: "Unknown", free: false,
  },
  {
    id: "pinecone-8-13", title: "Pinecone: 8 and 13", where: ["howto"], shape: "whole",
    ask: "The pink spiral is the 8th of its set and the blue one is the 13th of the other set. Are 8 and 13 next to each other in the Fibonacci numbers?", answer: "Yes: 5 + 8 = 13. Pinecones usually have neighbouring Fibonacci numbers of spirals.",
    lab: { text: "This pinecone has 8 spirals one way (pink) and 13 the other way (blue).\nDivide the bigger count by the smaller one.", answerType: "blanks", template: [{ pre: "13 ÷ 8 = ", label: "?", post: "" }, { pre: ". ", label: "?", post: "…" }], answer: ["1", "6"], hint: "8 goes into 13 once with 5 left. 5 ones = 50 tenths. How many 8s fit in 50?", steps: ["8 × 1 = 8, leaving 5", "50 tenths ÷ 8 = 6 (and a bit)", "13 ÷ 8 = 1.6…, close to the golden ratio 1.618"] },
    credit: "Source not known", source: "Sent by Evan", license: "Unknown", free: null,
  },
  {
    id: "spiral-aloe", title: "Spiral aloe", where: ["gallery"], count: { n: 5, what: "spiral rows of leaves" },
    ask: "Is 5 a Fibonacci number? What are the Fibonacci numbers just before and just after it?", answer: "Yes. 3, 5, 8: 2 + 3 = 5 and 3 + 5 = 8.",
    lab: { text: "This spiral aloe grows its leaves in 5 spiral rows.\n5 is a Fibonacci number. Which Fibonacci numbers come just before and just after it?", answerType: "blanks", template: [{ pre: "Before: ", label: "?", post: "" }, { pre: "After: ", label: "?", post: "" }], answer: ["3", "8"], hint: "1, 1, 2, 3, 5, … each is the two before added.", steps: ["1, 1, 2, 3, 5, 8, 13…", "Just before 5 is 3; just after is 3 + 5 = 8"] },
    credit: "Source not known", source: "Sent by Evan", license: "Unknown", free: null,
  },
  {
    id: "romanesco", title: "Romanesco", where: ["gallery"],
    ask: "Look closely at one bump. What does it look like?", answer: "A tiny copy of the whole head, and it is made of even tinier copies. A shape built from smaller copies of itself is called a fractal. The bumps also line up in spirals: count them on a real one!",
    credit: "Source not known", source: "Sent by Evan", license: "Unknown", free: null,
  },
  {
    id: "fern-fiddlehead", title: "Fern fiddlehead", where: ["gallery"],
    ask: "A young fern uncurls as it grows. Which part of the curl is the newest?", answer: "The tight middle. The fern grows at the tip, so the newest part is rolled up in the centre and the oldest part has already unrolled.",
    credit: "Source not known", source: "Sent by Evan", license: "Unknown", free: null,
  },
  {
    id: "galaxy-golden-overlay", title: "Galaxy with a golden spiral drawn on", where: ["gallery"], overlay: true, shape: "whole",
    ask: "Someone drew a golden spiral on top of this galaxy. Does a drawing on top prove the galaxy is a golden spiral?", answer: "No. It fits in some places and not in others. Galaxy arms really are spirals, but when astronomers measure them they are not exact golden spirals. To check a claim, measure.",
    lab: { text: "Someone drew a golden spiral on top of a photo of a galaxy.\nDoes that prove the galaxy is a golden spiral?", answerType: "choice", choices: ["Yes, the lines are on it", "No, you have to measure it"], answer: "No, you have to measure it", hint: "A drawing shows what someone thinks. A measurement checks it.", steps: ["The spiral was drawn on afterwards", "It fits some arms and misses others", "Scientists measure galaxy arms: they are spirals, but not exact golden spirals"] },
    credit: "Galaxy: NASA/ESA Hubble (M51). Spiral drawn by someone unknown", source: "Sent by Evan", license: "Unknown", free: null,
  },
  {
    id: "hurricane-golden-overlay", title: "Hurricane with a golden spiral drawn on", where: ["gallery"], overlay: true,
    ask: "Does the drawn spiral follow the clouds all the way round?", answer: "Only roughly. Hurricanes spin into spiral bands, but nobody counts Fibonacci numbers in a storm. This one is a fun drawing, not a measurement.",
    credit: "Satellite picture (likely NOAA). Spiral drawn by someone unknown", source: "Sent by Evan", license: "Unknown", free: null,
  },
  // Off until swapped or licensed: both show a stock-photo watermark.
  {
    id: "cone-fibonacci-overlay", title: "Cone with Fibonacci squares drawn on", where: ["gallery"], overlay: true, shape: "whole",
    ask: "The squares are labelled 5, 1, 2, 5, 8. Is that the Fibonacci order?", answer: "No! It should be 1, 1, 2, 3, 5, 8. Even a pretty picture can have a mistake. Check it.",
    credit: "iStock preview, ID 1569059771 (watermarked)", source: "Sent by Evan", license: "Stock (not licensed)", free: false, show: false,
  },
  {
    id: "daisy", title: "Daisy", where: ["count"],
    ask: "Count the petals. Is it a Fibonacci number?", answer: "Daisies often have 21 or 34 petals, but plenty don't. Count and see!",
    credit: "Stock preview, ID 83858997 (watermarked)", source: "Sent by Evan", license: "Stock (not licensed)", free: false, show: false,
  },
];

export const shown = (where) => PHOTOS.filter((p) => p.show !== false && (!where || p.where.includes(where)));
export const byId = (id) => PHOTOS.find((p) => p.id === id);
