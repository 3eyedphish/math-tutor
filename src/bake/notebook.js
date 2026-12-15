// Baker track: Baker's Notebook, kid-level kitchen chemistry. Spec section 7.
// `unlock` = the chapter that earns the page. Every page: text <= 400 chars, a tryIt line "with a grown-up".
// Accuracy: say "about" for temperatures; baking powder is not baking soda; Maillard is not caramelizing.
export const NOTEBOOK = [
  {
    id: "weigh", unlock: "bake3", emoji: "⚖️", title: "Cups or grams?",
    text: "A cup measures space. A gram measures weight. Flour can be fluffy or packed, so one cup can hold anywhere from about 110 to 150 grams. Bakers weigh flour so every batch comes out the same.",
    tryIt: "Try it with a grown-up: scoop a cup of flour, then spoon a cup of flour, and weigh both on a kitchen scale.",
  },
  {
    id: "bubbles", unlock: "bake1", emoji: "🫧", title: "Bubbles make it rise",
    text: "Baking soda is a base. When it meets an acid (lemon juice, buttermilk, yogurt, vinegar), they make carbon dioxide gas bubbles. Baking powder is baking soda with a dry acid already mixed in. Double-acting powder bubbles once when wet and again in the hot oven.",
    tryIt: "Try it with a grown-up: stir a spoon of baking soda into a little vinegar in a cup and watch it fizz.",
  },
  {
    id: "acids", unlock: "bake1", emoji: "🍋", title: "Acids and bases",
    text: "Lemon juice is sour because it is an acid. Baking soda tastes bitter and soapy because it is a base. Too much soda makes cookies taste soapy and turn browner. Bakers measure soda carefully: just enough to meet the acid.",
    tryIt: "Try it with a grown-up: taste a tiny drop of lemon juice, then smell a pinch of baking soda. Which is the acid?",
  },
  {
    id: "yeast", unlock: "bake5", emoji: "🦠", title: "Yeast is alive",
    text: "Yeast is a tiny living fungus. It eats sugar and breathes out carbon dioxide. It likes warm, not hot: about 75 to 95 °F (24 to 35 °C). It stops working at about 140 °F (60 °C). Levi is full of wild yeast!",
    tryIt: "Try it with a grown-up: stir a pinch of yeast and sugar into warm water and watch the foam grow.",
  },
  {
    id: "gluten", unlock: "bake5", emoji: "🕸️", title: "Gluten is a stretchy net",
    text: "Flour has two proteins that link up with water and mixing into gluten, a stretchy net that traps bubbles. Lots of kneading makes chewy bread. Gentle mixing makes tender muffins.",
    tryIt: "Try it with a grown-up: knead a little dough for a minute, then pull it. Feel it get stretchier.",
  },
  {
    id: "browning", unlock: "bake4", emoji: "🍞", title: "Why toast is brown",
    text: "When proteins and sugars get hot (fastest at about 280 to 330 °F, 140 to 165 °C), they make new flavors and a golden-brown color. That is the Maillard reaction. Sugar alone browns at an even higher heat: that is caramelizing. Wet dough stays at about 212 °F (100 °C) inside, so the crust browns and the middle stays soft.",
    tryIt: "Try it with a grown-up: toast bread for different times and compare the colors.",
  },
  {
    id: "ratios", unlock: "bake2", emoji: "🥣", title: "Why ratios matter",
    text: "A recipe is a balance. Flour builds, eggs hold things together, fat makes it tender, sugar sweetens, and leaveners lift. Double only the flour and you get a brick. To scale a recipe, multiply everything by the same number.",
    tryIt: "Try it with a grown-up: make a half batch of pancakes and halve every ingredient.",
  },
  {
    id: "steam", unlock: "bake2", emoji: "♨️", title: "Melting and steam",
    text: "Butter melts at about 90 to 95 °F (32 to 35 °C). Cold butter in pie crust makes flaky layers, because the water in it turns to steam and puffs the layers apart. Steam is a leavener too!",
    tryIt: "Try it with a grown-up: compare a pie crust made with cold butter and one made with melted butter.",
  },
];

export const NOTE = Object.fromEntries(NOTEBOOK.map((n) => [n.id, n]));
export const notesFor = (chapterId) => NOTEBOOK.filter((n) => n.unlock === chapterId);
