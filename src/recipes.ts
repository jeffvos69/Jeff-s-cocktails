import { bottle, dashes, intoBottle, qty, yieldLine, type BatchSize, batchMultiplier } from "./scale";
import type { CustomRecipe } from "./store";

export type ShopItem = { key: string; label: string };

type BuiltInBase = {
  kind: "builtin";
  id: string;
  title: string;
  baseSpirit: string;
  spiritTags: string[];
  style: string;
  styleTags: string[];
  saved: string;
  sourceName: string;
  sourceUrl?: string;
  published?: string;
  photo: string;
  subtitle: string;
  searchText: string;
};

export type BatchRecipe = BuiltInBase & {
  scalable: true;
  sourceUrl: string;
  published: string;
  timeMin: number;
  method: string;
  pour?: string;
  serve: string;
  supplies: (mult: number) => string[];
  syrup: string[];
  batch: (mult: number) => string[];
  steps: (mult: number) => string[];
  tips: string[];
  shop: (mult: number) => ShopItem[];
  yieldText: (mult: number) => string;
};

export type SimpleRecipe = BuiltInBase & {
  ingredients: string[];
  steps: string[];
  tips?: string[];
  shop: ShopItem[];
};

export type BuiltInRecipe = BatchRecipe | SimpleRecipe;

export type AnyRecipe = BuiltInRecipe | (CustomRecipe & { kind: "custom"; spiritTags: string[]; styleTags: string[]; subtitle: string; photo?: string });

export function isBatchRecipe(recipe: BuiltInRecipe): recipe is BatchRecipe {
  return "scalable" in recipe && recipe.scalable === true;
}

export const SPIRIT_CHIPS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "bourbon", label: "Bourbon" },
  { id: "rye", label: "Rye" },
  { id: "aperol", label: "Aperol" },
  { id: "rum", label: "Rum" },
  { id: "banana-liqueur", label: "Banana liqueur" },
];

export const STYLE_CHIPS: { id: string; label: string }[] = [
  { id: "all", label: "All" },
  { id: "batched", label: "Batched" },
  { id: "stirred", label: "Stirred" },
  { id: "shaken", label: "Shaken" },
  { id: "built", label: "Built" },
  { id: "smoked", label: "Smoked" },
];

export const BUILTIN: BuiltInRecipe[] = [
  {
    kind: "builtin",
    scalable: true,
    id: "freezer-door",
    title: "Batched Freezer Door Old Fashioned",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon"],
    style: "Stirred/batched",
    styleTags: ["batched", "stirred"],
    timeMin: 30,
    method: "Stirred/batched",
    saved: "Nov 15, 2026",
    sourceName: "The G&M Kitchen, Pate Giltner",
    sourceUrl: "https://thegandmkitchen.com/batched-freezer-door-old-fashioned/",
    published: "Nov 22, 2025",
    photo: "/photos/freezer-door.jpg",
    pour: "2.5 oz",
    serve: "Pour 2.5 oz over ice and garnish with a Luxardo cherry and an orange peel.",
    subtitle: "Bourbon · About 12 drinks · 30 min",
    searchText:
      "batched freezer door old fashioned bourbon old forester whiskey row brown sugar syrup luxardo cherry angostura orange peel freezer stirred batched",
    supplies: (mult) => [bottle("airtight, freezer-safe", mult), "Funnel"],
    syrup: ["1 cup water", "1 cup brown sugar"],
    batch: (mult) => [
      `${qty(3.25, "cups", mult)} bourbon (author’s pick: Old Forester 1870 or 1910 / Whiskey Row series)`,
      `${qty(0.5, "cup", mult)} brown sugar syrup`,
      `${qty(1, "oz", mult)} syrup from a Luxardo cherry jar`,
      `${dashes(25, mult)} Angostura aromatic bitters`,
      `${qty(1, "oz", mult)} water`,
    ],
    steps: (mult) => [
      "Make the syrup: heat the water and brown sugar in a small saucepan over medium until dissolved. Let cool, then strain.",
      `Funnel the bourbon, ${qty(0.5, "cup", mult)} syrup, cherry syrup, bitters and water ${intoBottle("airtight, freezer-safe", mult)}.`,
      "Seal and shake to mix. Store in the freezer.",
      "To serve, pour 2.5 oz over ice and garnish with a Luxardo cherry and an orange peel.",
    ],
    tips: [
      "Use a bourbon you really love.",
      "Don’t skip the cherry syrup. It adds depth without making it sweet.",
      "The water pre-dilutes the batch so it isn’t too hot straight from the freezer.",
      "To dress it up, add orange or cherry bitters.",
    ],
    shop: (mult) => [
      { key: "bourbon", label: `${qty(3.25, "cups", mult)} bourbon` },
      { key: "brown-sugar", label: "1 cup brown sugar (for the syrup)" },
      { key: "luxardo-syrup", label: `${qty(1, "oz", mult)} Luxardo cherry syrup` },
      { key: "angostura", label: `${dashes(25, mult)} Angostura aromatic bitters` },
    ],
    yieldText: (mult) => yieldLine(mult),
  },
  {
    kind: "builtin",
    scalable: true,
    id: "banana-bread",
    title: "Batched Banana Bread Old Fashioned",
    baseSpirit: "Bourbon + banana liqueur",
    spiritTags: ["bourbon", "banana-liqueur"],
    style: "Batched",
    styleTags: ["batched"],
    timeMin: 35,
    method: "Batched",
    saved: "Nov 15, 2026",
    sourceName: "The G&M Kitchen, Pate Giltner",
    sourceUrl: "https://thegandmkitchen.com/batched-banana-bread-old-fashioned/",
    published: "Nov 2, 2025",
    photo: "/photos/banana-bread.jpg",
    serve: "Pour over ice and garnish with shaved chocolate and a banana chip.",
    subtitle: "Bourbon + banana liqueur · About 12 drinks · 35 min",
    searchText:
      "batched banana bread old fashioned bourbon banana liqueur giffard drillaud old forester brown sugar syrup chocolate bitters black walnut bitters shaved chocolate banana chip portland syrups freezer door",
    supplies: (mult) => [bottle("sealable", mult), "Funnel"],
    syrup: ["1 cup water", "1 cup brown sugar"],
    batch: (mult) => [
      `${qty(3, "cups", mult)} bourbon (author’s pick: Old Forester 1910 or 1870). Up to ${qty(0.25, "cup", mult)} more if the bottle has room.`,
      `${qty(2, "oz", mult)} brown sugar syrup`,
      `${qty(1, "cup", mult)} banana liqueur (author’s picks: Giffard or Drillaud)`,
      `${dashes(25, mult)} chocolate bitters`,
      `${dashes(20, mult)} black walnut bitters`,
    ],
    steps: (mult) => [
      "Make the syrup: cook the brown sugar and water over medium until the sugar melts, then let it cool.",
      `Funnel the bourbon ${intoBottle("sealable", mult)}.`,
      `Add the ${qty(2, "oz", mult)} syrup, then top with the banana liqueur.`,
      "Add both bitters, plus the extra bourbon if you’re using it. Seal and shake.",
      "Store in the freezer door.",
      "To serve, pour over ice and garnish with shaved chocolate and a banana chip.",
    ],
    tips: [
      "Don’t overdo the banana liqueur. This ratio keeps it a cocktail instead of candy.",
      "Keep the batch cold so it’s ready to pour.",
      "It makes a good hostess gift if you bottle and label it.",
      "Swap idea: try Portland Syrups Banana Bread syrup in place of some of the brown sugar syrup. (Not part of the original recipe.)",
    ],
    shop: (mult) => [
      { key: "bourbon", label: `${qty(3, "cups", mult)} bourbon` },
      { key: "brown-sugar", label: "1 cup brown sugar (for the syrup)" },
      { key: "banana-liqueur", label: `${qty(1, "cup", mult)} banana liqueur` },
      { key: "chocolate-bitters", label: `${dashes(25, mult)} chocolate bitters` },
      { key: "black-walnut-bitters", label: `${dashes(20, mult)} black walnut bitters` },
    ],
    yieldText: (mult) => yieldLine(mult),
  },
  {
    kind: "builtin",
    id: "banana-old-fashioned",
    title: "Banana Old-Fashioned",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon", "banana-liqueur"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/banana-old-fashioned.png",
    subtitle: "Bourbon · Stirred",
    searchText: "banana old-fashioned bourbon stirred 3 dashes chocolate bitters 1/4 oz cinnamon syrup 1/2 oz giffard banana liqueur 1/2 oz tempus fugit crème de banane 1/2 oz golden falernum 2 oz old forester bourbon add all ingredients to a mixing glass with ice. stir well for 20–30 seconds until well chilled. strain over a large ice cube into a rocks glass. garnish with an orange peel.",
    ingredients: [
      "3 dashes chocolate bitters",
      "1/4 oz cinnamon syrup",
      "1/2 oz Giffard Banana Liqueur",
      "1/2 oz Tempus Fugit Crème de Banane",
      "1/2 oz golden falernum",
      "2 oz Old Forester Bourbon"
    ],
    steps: [
      "Add all ingredients to a mixing glass with ice.",
      "Stir well for 20–30 seconds until well chilled.",
      "Strain over a large ice cube into a rocks glass. Garnish with an orange peel."
    ],
    shop: [
      { key: "chocolate-bitters", label: "3 dashes chocolate bitters" },
      { key: "cinnamon-syrup", label: "1/4 oz cinnamon syrup" },
      { key: "banana-liqueur", label: "1/2 oz Giffard Banana Liqueur" },
      { key: "creme-de-banane", label: "1/2 oz Tempus Fugit Crème de Banane" },
      { key: "falernum", label: "1/2 oz golden falernum" },
      { key: "bourbon", label: "2 oz Old Forester Bourbon" }
    ],
  },
  {
    kind: "builtin",
    id: "king-kong",
    title: "King Kong Cocktail",
    baseSpirit: "Bourbon + rum",
    spiritTags: ["bourbon", "rum", "banana-liqueur"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/king-kong.png",
    subtitle: "Bourbon + rum · Stirred",
    searchText: "king kong cocktail bourbon + rum stirred 1 1/2 oz bourbon (e.g. old grand-dad bonded 100 proof) 1/2 oz jamaican / funky pot-still rum (e.g. smith & cross) 1/2 oz banana liqueur (e.g. giffard banane du brésil) 3 dashes angostura bitters 1 lemon peel, for garnish combine the bourbon, rum, banana liqueur, and bitters in a mixing glass with ice. stir for 20–30 seconds until well chilled. strain into a rocks glass over a large ice cube. express the lemon peel over the drink and drop it in.",
    ingredients: [
      "1 1/2 oz bourbon (e.g. Old Grand-Dad Bonded 100 Proof)",
      "1/2 oz Jamaican / funky pot-still rum (e.g. Smith & Cross)",
      "1/2 oz banana liqueur (e.g. Giffard Banane du Brésil)",
      "3 dashes Angostura bitters",
      "1 lemon peel, for garnish"
    ],
    steps: [
      "Combine the bourbon, rum, banana liqueur, and bitters in a mixing glass with ice.",
      "Stir for 20–30 seconds until well chilled.",
      "Strain into a rocks glass over a large ice cube. Express the lemon peel over the drink and drop it in."
    ],
    shop: [
      { key: "bourbon", label: "1 1/2 oz bourbon (e.g. Old Grand-Dad Bonded 100 Proof)" },
      { key: "rum", label: "1/2 oz Jamaican / funky pot-still rum (e.g. Smith & Cross)" },
      { key: "banana-liqueur", label: "1/2 oz banana liqueur (e.g. Giffard Banane du Brésil)" },
      { key: "angostura", label: "3 dashes Angostura bitters" },
      { key: "lemon-peel", label: "1 lemon peel, for garnish" }
    ],
  },
  {
    kind: "builtin",
    id: "classic-monte-carlo",
    title: "Classic Monte Carlo",
    baseSpirit: "Rye",
    spiritTags: ["rye"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/classic-monte-carlo.png",
    subtitle: "Rye · Stirred",
    searchText: "classic monte carlo rye stirred 2 oz rye whiskey 1/2 oz bénédictine liqueur 2 dashes angostura bitters 1 large ice cube, for serving 1 lemon twist, for garnish fill a mixing glass with ice. add the rye whiskey, bénédictine, and angostura bitters. stir for 20–30 seconds until well chilled. strain into a rocks glass over the large ice cube. express the lemon twist over the drink and garnish.",
    ingredients: [
      "2 oz rye whiskey",
      "1/2 oz Bénédictine liqueur",
      "2 dashes Angostura bitters",
      "1 large ice cube, for serving",
      "1 lemon twist, for garnish"
    ],
    steps: [
      "Fill a mixing glass with ice.",
      "Add the rye whiskey, Bénédictine, and Angostura bitters.",
      "Stir for 20–30 seconds until well chilled.",
      "Strain into a rocks glass over the large ice cube.",
      "Express the lemon twist over the drink and garnish."
    ],
    shop: [
      { key: "rye", label: "2 oz rye whiskey" },
      { key: "benedictine", label: "1/2 oz Bénédictine liqueur" },
      { key: "angostura", label: "2 dashes Angostura bitters" },
      { key: "ice-cube", label: "1 large ice cube, for serving" },
      { key: "lemon-peel", label: "1 lemon twist, for garnish" }
    ],
  },
  {
    kind: "builtin",
    id: "paper-plane",
    title: "Paper Plane",
    baseSpirit: "Bourbon + Aperol",
    spiritTags: ["bourbon", "aperol"],
    style: "Shaken",
    styleTags: ["shaken"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/paper-plane.png",
    subtitle: "Bourbon + Aperol · Shaken",
    searchText: "paper plane bourbon + aperol shaken 3/4 oz bourbon 3/4 oz aperol 3/4 oz amaro nonino 3/4 oz fresh lemon juice add all ingredients to a shaker with ice. shake vigorously for about 15 seconds until well chilled. double strain into a chilled coupe glass.",
    ingredients: [
      "3/4 oz bourbon",
      "3/4 oz Aperol",
      "3/4 oz Amaro Nonino",
      "3/4 oz fresh lemon juice"
    ],
    steps: [
      "Add all ingredients to a shaker with ice.",
      "Shake vigorously for about 15 seconds until well chilled.",
      "Double strain into a chilled coupe glass."
    ],
    shop: [
      { key: "bourbon", label: "3/4 oz bourbon" },
      { key: "aperol", label: "3/4 oz Aperol" },
      { key: "amaro-nonino", label: "3/4 oz Amaro Nonino" },
      { key: "lemon-juice", label: "3/4 oz fresh lemon juice" }
    ],
  },
  {
    kind: "builtin",
    id: "aperol-spritz",
    title: "Aperol Spritz",
    baseSpirit: "Aperol",
    spiritTags: ["aperol"],
    style: "Built",
    styleTags: ["built"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/aperol-spritz.png",
    subtitle: "Aperol · Built",
    searchText: "aperol spritz aperol built 3 oz aperol 3 oz prosecco 1 oz sparkling water (or club soda) 1 orange slice, for garnish 3 ice cubes fill a wine glass with the ice cubes. pour in the aperol. top with the prosecco. add a splash of sparkling water. stir gently and garnish with the orange slice.",
    ingredients: [
      "3 oz Aperol",
      "3 oz Prosecco",
      "1 oz sparkling water (or club soda)",
      "1 orange slice, for garnish",
      "3 ice cubes"
    ],
    steps: [
      "Fill a wine glass with the ice cubes.",
      "Pour in the Aperol.",
      "Top with the Prosecco.",
      "Add a splash of sparkling water.",
      "Stir gently and garnish with the orange slice."
    ],
    shop: [
      { key: "aperol", label: "3 oz Aperol" },
      { key: "prosecco", label: "3 oz Prosecco" },
      { key: "sparkling-water", label: "1 oz sparkling water (or club soda)" },
      { key: "orange-slice", label: "1 orange slice, for garnish" },
      { key: "ice-cube", label: "3 ice cubes" }
    ],
  },
  {
    kind: "builtin",
    id: "bourbon-and-blood",
    title: "Bourbon and Blood",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon"],
    style: "Shaken",
    styleTags: ["shaken"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/bourbon-and-blood.png",
    subtitle: "Bourbon · Shaken",
    searchText: "bourbon and blood bourbon shaken 2 oz bourbon 1 1/2 oz blood orange juice, freshly squeezed 1 oz rich simple syrup (or 3/4 oz regular 1:1 simple syrup) 1/4 oz lemon juice 2 dashes angostura bitters 1 blood orange slice or charred orange peel, for garnish add the bourbon, blood orange juice, simple syrup, lemon juice, and bitters to a shaker with ice. shake well for about 15 seconds. strain into a rocks glass over fresh ice. garnish with a blood orange slice or charred orange peel.",
    ingredients: [
      "2 oz bourbon",
      "1 1/2 oz blood orange juice, freshly squeezed",
      "1 oz rich simple syrup (or 3/4 oz regular 1:1 simple syrup)",
      "1/4 oz lemon juice",
      "2 dashes Angostura bitters",
      "1 blood orange slice or charred orange peel, for garnish"
    ],
    steps: [
      "Add the bourbon, blood orange juice, simple syrup, lemon juice, and bitters to a shaker with ice.",
      "Shake well for about 15 seconds.",
      "Strain into a rocks glass over fresh ice.",
      "Garnish with a blood orange slice or charred orange peel."
    ],
    shop: [
      { key: "bourbon", label: "2 oz bourbon" },
      { key: "blood-orange-juice", label: "1 1/2 oz blood orange juice, freshly squeezed" },
      { key: "simple-syrup", label: "1 oz rich simple syrup (or 3/4 oz regular 1:1 simple syrup)" },
      { key: "lemon-juice", label: "1/4 oz lemon juice" },
      { key: "angostura", label: "2 dashes Angostura bitters" },
      { key: "blood-orange", label: "1 blood orange slice or charred orange peel, for garnish" }
    ],
  },
  {
    kind: "builtin",
    id: "classic-old-fashioned",
    title: "Classic Old Fashioned",
    baseSpirit: "Bourbon or rye",
    spiritTags: ["bourbon", "rye"],
    style: "Built",
    styleTags: ["built"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/classic-old-fashioned.png",
    subtitle: "Bourbon or rye · Built",
    searchText: "classic old fashioned bourbon or rye built 2 oz bourbon or rye whiskey 1 sugar cube (or 1 tsp sugar) 3 dashes angostura bitters 1 tsp water 1 orange peel 1 maraschino cherry (optional) place the sugar cube in an old-fashioned glass, saturate with the bitters, and add the water. muddle until the sugar is mostly dissolved. add the bourbon or rye and a large ice cube, then stir well. express the orange peel over the drink, drop it in, and garnish with a cherry if desired.",
    ingredients: [
      "2 oz bourbon or rye whiskey",
      "1 sugar cube (or 1 tsp sugar)",
      "3 dashes Angostura bitters",
      "1 tsp water",
      "1 orange peel",
      "1 maraschino cherry (optional)"
    ],
    steps: [
      "Place the sugar cube in an old-fashioned glass, saturate with the bitters, and add the water.",
      "Muddle until the sugar is mostly dissolved.",
      "Add the bourbon or rye and a large ice cube, then stir well.",
      "Express the orange peel over the drink, drop it in, and garnish with a cherry if desired."
    ],
    shop: [
      { key: "bourbon", label: "2 oz bourbon or rye whiskey" },
      { key: "sugar", label: "1 sugar cube (or 1 tsp sugar)" },
      { key: "angostura", label: "3 dashes Angostura bitters" },
      { key: "water", label: "1 tsp water" },
      { key: "orange-peel", label: "1 orange peel" },
      { key: "maraschino-cherry", label: "1 maraschino cherry (optional)" }
    ],
  },
  {
    kind: "builtin",
    id: "peach-old-fashioned-manhattan",
    title: "Peach Old Fashioned, Manhattan Style",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/peach-old-fashioned-manhattan.png",
    subtitle: "Bourbon · Stirred",
    searchText: "peach old fashioned, manhattan style bourbon stirred 2 oz bourbon 1/2 oz clarified peach syrup 2 dashes angostura bitters 1 large clear ice cube 2 ripe yellow peaches, peeled 1/2 cup water 1/2 cup sugar 1/2 lemon, juiced (optional) make the peach syrup: blend the peeled peaches with the water and sugar, then double-strain through cheesecloth and a coffee filter until clear. combine the bourbon, 1/2 oz of the clarified peach syrup, and bitters in a mixing glass with ice. stir for 20–30 seconds until well chilled. strain over the large clear ice cube into a rocks glass. add a few drops of lemon juice if desired, and garnish as you like.",
    ingredients: [
      "2 oz bourbon",
      "1/2 oz clarified peach syrup",
      "2 dashes Angostura bitters",
      "1 large clear ice cube",
      "2 ripe yellow peaches, peeled",
      "1/2 cup water",
      "1/2 cup sugar",
      "1/2 lemon, juiced (optional)"
    ],
    steps: [
      "Make the peach syrup: blend the peeled peaches with the water and sugar, then double-strain through cheesecloth and a coffee filter until clear.",
      "Combine the bourbon, 1/2 oz of the clarified peach syrup, and bitters in a mixing glass with ice.",
      "Stir for 20–30 seconds until well chilled.",
      "Strain over the large clear ice cube into a rocks glass.",
      "Add a few drops of lemon juice if desired, and garnish as you like."
    ],
    shop: [
      { key: "bourbon", label: "2 oz bourbon" },
      { key: "peach-syrup", label: "1/2 oz clarified peach syrup" },
      { key: "angostura", label: "2 dashes Angostura bitters" },
      { key: "ice-cube", label: "1 large clear ice cube" },
      { key: "peaches", label: "2 ripe yellow peaches, peeled" },
      { key: "water", label: "1/2 cup water" },
      { key: "sugar", label: "1/2 cup sugar" },
      { key: "lemon", label: "1/2 lemon, juiced (optional)" }
    ],
  },
  {
    kind: "builtin",
    id: "smoked-peach-old-fashioned",
    title: "Smoked Peach Old Fashioned",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon"],
    style: "Smoked",
    styleTags: ["smoked", "stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/smoked-peach-old-fashioned.png",
    subtitle: "Bourbon · Smoked",
    searchText: "smoked peach old fashioned bourbon smoked 2 oz bourbon 1 1/2 oz simple syrup 4 dashes peach bitters 1 large orange or peach slice, for garnish 1 handful cherry wood chips, for smoking smoke a rocks glass by burning the cherry wood chips and capturing the smoke under an inverted glass for 30–60 seconds. add the bourbon, simple syrup, and peach bitters to a mixing glass with ice. stir for 20–30 seconds until well chilled. uncover the smoked glass and strain the drink over a large ice cube. garnish with an orange or peach slice.",
    ingredients: [
      "2 oz bourbon",
      "1 1/2 oz simple syrup",
      "4 dashes peach bitters",
      "1 large orange or peach slice, for garnish",
      "1 handful cherry wood chips, for smoking"
    ],
    steps: [
      "Smoke a rocks glass by burning the cherry wood chips and capturing the smoke under an inverted glass for 30–60 seconds.",
      "Add the bourbon, simple syrup, and peach bitters to a mixing glass with ice.",
      "Stir for 20–30 seconds until well chilled.",
      "Uncover the smoked glass and strain the drink over a large ice cube.",
      "Garnish with an orange or peach slice."
    ],
    shop: [
      { key: "bourbon", label: "2 oz bourbon" },
      { key: "simple-syrup", label: "1 1/2 oz simple syrup" },
      { key: "peach-bitters", label: "4 dashes peach bitters" },
      { key: "peach-or-orange", label: "1 large orange or peach slice, for garnish" },
      { key: "cherry-wood-chips", label: "1 handful cherry wood chips, for smoking" }
    ],
  },
  {
    kind: "builtin",
    id: "carpano-manhattan",
    title: "Carpano Manhattan",
    baseSpirit: "Bourbon or rye",
    spiritTags: ["bourbon", "rye"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/carpano-manhattan.png",
    subtitle: "Bourbon or rye · Stirred",
    searchText: "carpano manhattan bourbon or rye stirred 2 1/2 oz bourbon or rye 3/4 oz carpano antica formula 2 dashes angostura bitters 1 dash orange bitters (if you have them) 1 luxardo cherry, for garnish add the bourbon or rye, carpano antica, and both bitters to a mixing glass with ice. stir for 20–30 seconds until well chilled. strain into a chilled coupe or over a large ice cube in a rocks glass. garnish with the luxardo cherry.",
    ingredients: [
      "2 1/2 oz bourbon or rye",
      "3/4 oz Carpano Antica Formula",
      "2 dashes Angostura bitters",
      "1 dash orange bitters (if you have them)",
      "1 Luxardo cherry, for garnish"
    ],
    steps: [
      "Add the bourbon or rye, Carpano Antica, and both bitters to a mixing glass with ice.",
      "Stir for 20–30 seconds until well chilled.",
      "Strain into a chilled coupe or over a large ice cube in a rocks glass.",
      "Garnish with the Luxardo cherry."
    ],
    shop: [
      { key: "bourbon", label: "2 1/2 oz bourbon or rye" },
      { key: "carpano-antica", label: "3/4 oz Carpano Antica Formula" },
      { key: "angostura", label: "2 dashes Angostura bitters" },
      { key: "orange-bitters", label: "1 dash orange bitters (if you have them)" },
      { key: "luxardo-syrup", label: "1 Luxardo cherry, for garnish" }
    ],
  },
  {
    kind: "builtin",
    id: "maple-walnut-old-fashioned",
    title: "Jeff's Maple-Walnut Old Fashioned",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/maple-walnut-old-fashioned.png",
    subtitle: "Bourbon · Stirred",
    searchText: "jeff's maple-walnut old fashioned bourbon stirred 2 1/2 oz wild turkey 101 bourbon (top pick; also excellent: old forester 100; milder: buffalo trace) 1/8 oz real maple syrup, preferably dark/robust 2 dashes angostura bitters 2 dashes black walnut bitters 1 orange peel 1 luxardo cherry (optional) add the bourbon, maple syrup, and both bitters to a mixing glass with ice. stir for 25–30 seconds until well chilled. strain over one large ice cube in a rocks glass. express the orange peel over the drink, rub it around the rim, and drop it in. add the luxardo cherry if desired.",
    ingredients: [
      "2 1/2 oz Wild Turkey 101 Bourbon (top pick; also excellent: Old Forester 100; milder: Buffalo Trace)",
      "1/8 oz real maple syrup, preferably dark/robust",
      "2 dashes Angostura bitters",
      "2 dashes black walnut bitters",
      "1 orange peel",
      "1 Luxardo cherry (optional)"
    ],
    steps: [
      "Add the bourbon, maple syrup, and both bitters to a mixing glass with ice.",
      "Stir for 25–30 seconds until well chilled.",
      "Strain over one large ice cube in a rocks glass.",
      "Express the orange peel over the drink, rub it around the rim, and drop it in. Add the Luxardo cherry if desired."
    ],
    shop: [
      { key: "bourbon", label: "2 1/2 oz Wild Turkey 101 Bourbon (top pick; also excellent: Old Forester 100; milder: Buffalo Trace)" },
      { key: "maple-syrup", label: "1/8 oz real maple syrup, preferably dark/robust" },
      { key: "angostura", label: "2 dashes Angostura bitters" },
      { key: "black-walnut-bitters", label: "2 dashes black walnut bitters" },
      { key: "orange-peel", label: "1 orange peel" },
      { key: "luxardo-syrup", label: "1 Luxardo cherry (optional)" }
    ],
  },
  {
    kind: "builtin",
    id: "banana-bread-old-fashioned",
    title: "Banana Bread Old Fashioned",
    baseSpirit: "Bourbon",
    spiritTags: ["bourbon"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "Jeff's cocktail recipe file",
    photo: "/photos/banana-bread-old-fashioned.png",
    subtitle: "Bourbon · Stirred",
    searchText: "banana bread old fashioned bourbon stirred 2 oz favorite 100-proof bourbon 1/4 oz banana bread syrup (portland syrups) 3 dashes fee brothers brown butter fat wash 2 dashes black walnut bitters banana chip and/or cinnamon, for garnish add the bourbon, banana bread syrup, brown butter fat wash, and black walnut bitters to a mixing glass with ice. stir for 20–30 seconds until well chilled. strain over a large ice cube in a rocks glass. garnish with a banana chip and/or a dusting of cinnamon.",
    ingredients: [
      "2 oz favorite 100-proof bourbon",
      "1/4 oz Banana Bread Syrup (Portland Syrups)",
      "3 dashes Fee Brothers Brown Butter Fat Wash",
      "2 dashes black walnut bitters",
      "Banana chip and/or cinnamon, for garnish"
    ],
    steps: [
      "Add the bourbon, banana bread syrup, brown butter fat wash, and black walnut bitters to a mixing glass with ice.",
      "Stir for 20–30 seconds until well chilled.",
      "Strain over a large ice cube in a rocks glass.",
      "Garnish with a banana chip and/or a dusting of cinnamon."
    ],
    shop: [
      { key: "bourbon", label: "2 oz favorite 100-proof bourbon" },
      { key: "banana-bread-syrup", label: "1/4 oz Banana Bread Syrup (Portland Syrups)" },
      { key: "brown-butter-fat-wash", label: "3 dashes Fee Brothers Brown Butter Fat Wash" },
      { key: "black-walnut-bitters", label: "2 dashes black walnut bitters" },
      { key: "banana-chip", label: "Banana chip and/or cinnamon, for garnish" }
    ],
  },
  {
    kind: "builtin",
    id: "sazerac",
    title: "Sazerac",
    baseSpirit: "Rye",
    spiritTags: ["rye"],
    style: "Stirred",
    styleTags: ["stirred"],
    saved: "Dec 1, 2026",
    sourceName: "@drinky.snaps Instagram post. Measurements are the classic spec",
    photo: "/photos/sazerac.png",
    subtitle: "Rye · Stirred",
    searchText: "sazerac rye stirred classic spec 2 oz rye whiskey 1/4 oz simple syrup (1:1) 3 dashes peychaud's bitters absinthe, about 1/4 oz, for the rinse lemon peel, for garnish chill a rocks glass. rinse it with absinthe and discard the excess. stir the rye, syrup and bitters with ice until well chilled, then strain into the glass with no ice. express the lemon peel over the top, then garnish or discard it. drinky.snaps old fashioned",
    ingredients: [
      "2 oz rye whiskey",
      "1/4 oz simple syrup (1:1)",
      "3 dashes Peychaud's bitters",
      "Absinthe, about 1/4 oz, for the rinse",
      "Lemon peel, for garnish"
    ],
    steps: [
      "Chill a rocks glass.",
      "Rinse it with absinthe and discard the excess.",
      "Stir the rye, syrup and bitters with ice until well chilled, then strain into the glass with no ice.",
      "Express the lemon peel over the top, then garnish or discard it."
    ],
    shop: [
      { key: "rye", label: "2 oz rye whiskey" },
      { key: "simple-syrup", label: "1/4 oz simple syrup (1:1)" },
      { key: "peychauds", label: "3 dashes Peychaud's bitters" },
      { key: "absinthe", label: "Absinthe, about 1/4 oz, for the rinse" },
      { key: "lemon-peel", label: "Lemon peel, for garnish" }
    ],
  },
  {
    kind: "builtin",
    id: "pbj-whiskey-sour",
    title: "Peanut Butter & Jelly Whiskey Sour",
    baseSpirit: "Peanut butter whiskey + rye bourbon",
    spiritTags: ["rye", "bourbon"],
    style: "Shaken",
    styleTags: ["shaken"],
    saved: "Dec 1, 2026",
    sourceName: "@shltr and @itscocktailhour_ Instagram post (mix·o·lo·gy, “Drinks with a Sense of Style”)",
    photo: "/photos/pbj-whiskey-sour.png",
    subtitle: "Peanut butter whiskey + rye bourbon · Shaken",
    searchText: "peanut butter & jelly whiskey sour pb&j pbj whiskey sour shaken rye bourbon peanut butter whiskey raspberry liqueur lemon juice raspberry jam egg white mini sandwich garnish shltr itscocktailhour mixology consider this your pb&j, all grown up dry shake",
    ingredients: [
      "3/4 oz peanut butter whiskey",
      "3/4 oz rye bourbon",
      "1/2 oz raspberry liqueur",
      "3/4 oz lemon juice",
      "1 spoonful (1/2 tbsp) raspberry jam",
      "1 egg white",
      "Garnish: mini PB&J sandwich on a pick (as pictured)"
    ],
    steps: [
      "Add all ingredients to a shaker with ice.",
      "Shake hard.",
      "Strain and enjoy!"
    ],
    tips: [
      "A dry shake (without ice) first gives a better egg-white foam."
    ],
    shop: [
      { key: "peanut-butter-whiskey", label: "3/4 oz peanut butter whiskey" },
      { key: "rye-bourbon", label: "3/4 oz rye bourbon" },
      { key: "raspberry-liqueur", label: "1/2 oz raspberry liqueur" },
      { key: "lemon-juice", label: "3/4 oz lemon juice" },
      { key: "raspberry-jam", label: "1 spoonful (1/2 tbsp) raspberry jam" },
      { key: "egg-white", label: "1 egg white" },
      { key: "pbj-sandwich", label: "Garnish: mini PB&J sandwich on a pick (as pictured)" }
    ],
  },
];


export function asAny(custom: CustomRecipe): AnyRecipe {
  const style = custom.style.trim() || "Batched";
  const spirit = custom.baseSpirit.trim() || "Other";
  const tags: string[] = [];
  const lower = `${spirit} ${style}`.toLowerCase();
  if (lower.includes("bourbon")) tags.push("bourbon");
  if (lower.includes("rye")) tags.push("rye");
  if (lower.includes("aperol")) tags.push("aperol");
  if (lower.includes("rum")) tags.push("rum");
  if (lower.includes("banana")) tags.push("banana-liqueur");
  const styleTags: string[] = [];
  if (lower.includes("batch")) styleTags.push("batched");
  if (lower.includes("stir")) styleTags.push("stirred");
  if (lower.includes("shake")) styleTags.push("shaken");
  if (lower.includes("built")) styleTags.push("built");
  if (lower.includes("smoke")) styleTags.push("smoked");
  const parts = [spirit, custom.yieldText, custom.timeText].filter(Boolean);
  return {
    ...custom,
    kind: "custom",
    spiritTags: tags,
    styleTags: styleTags.length ? styleTags : ["batched"],
    subtitle: parts.join(" · "),
  };
}

export function allRecipes(custom: CustomRecipe[]): AnyRecipe[] {
  return [...BUILTIN, ...custom.map(asAny)];
}

export function findRecipe(id: string, custom: CustomRecipe[]): AnyRecipe | undefined {
  return allRecipes(custom).find((recipe) => recipe.id === id);
}

export { batchMultiplier, type BatchSize };

export type RecipeSummary = {
  id: string;
  title: string;
  baseSpirit: string;
  style: string;
  ingredients: string[];
};

/** Compact catalog sent to the Grok suggest function. */
export function summarizeRecipe(recipe: AnyRecipe): RecipeSummary {
  const ingredients =
    recipe.kind === "custom" ? recipe.ingredients : isBatchRecipe(recipe) ? recipe.batch(1) : recipe.ingredients;
  return {
    id: recipe.id,
    title: recipe.title,
    baseSpirit: recipe.baseSpirit,
    style: recipe.style,
    ingredients,
  };
}

export function catalogForSuggest(custom: CustomRecipe[]): RecipeSummary[] {
  return allRecipes(custom).map(summarizeRecipe);
}
