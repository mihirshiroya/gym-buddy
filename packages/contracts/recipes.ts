import type { Nutrition } from "./foods";
// Approximate generic values per 100 g of edible food. Not verified product labels.
export const ingredients: Record<string, [number, number, number, number]> = {
  "Chicken breast": [165, 31, 0, 3.6],
  Salmon: [206, 22, 0, 12],
  Tuna: [116, 26, 0, 1],
  Egg: [155, 13, 1, 11],
  "Greek yogurt": [73, 10, 4, 2],
  Paneer: [265, 18, 2, 21],
  Tofu: [144, 17, 3, 9],
  Chickpeas: [164, 9, 27, 3],
  "Black beans": [132, 9, 24, 0.5],
  Rajma: [127, 9, 23, 0.5],
  Lentils: [116, 9, 20, 0.4],
  Edamame: [121, 12, 9, 5],
  Quinoa: [120, 4, 21, 2],
  "Brown rice": [123, 3, 26, 1],
  Rice: [130, 3, 28, 0.3],
  Roti: [300, 10, 50, 7],
  Oats: [379, 13, 68, 7],
  "Wholegrain toast": [250, 12, 43, 4],
  "Sweet potato": [90, 2, 21, 0.2],
  Potato: [87, 2, 20, 0.1],
  Pasta: [158, 6, 31, 1],
  Spinach: [23, 3, 4, 0.4],
  Tomato: [18, 1, 4, 0.2],
  Cucumber: [15, 0.7, 4, 0.1],
  Broccoli: [35, 2, 7, 0.4],
  Carrot: [41, 1, 10, 0.2],
  Peas: [84, 5, 16, 0.2],
  Avocado: [160, 2, 9, 15],
  Banana: [89, 1, 23, 0.3],
  Apple: [52, 0.3, 14, 0.2],
  Mango: [60, 0.8, 15, 0.4],
  Berries: [50, 0.7, 12, 0.3],
  Milk: [61, 3, 5, 3],
  Almonds: [579, 21, 22, 50],
  "Peanut butter": [588, 25, 20, 50],
  "Chia seeds": [486, 17, 42, 31],
  "Olive oil": [884, 0, 0, 100],
  Walnuts: [654, 15, 14, 65],
  Corn: [96, 3, 21, 1],
  Hummus: [166, 8, 14, 10],
  "Bell pepper": [31, 1, 6, 0.3],
  Mushrooms: [28, 4, 5, 0.5],
  Lemon: [29, 1, 9, 0.3],
  Coffee: [1, 0, 0, 0],
};
export type Portion = { name: string; grams: number };
export function nutrients(parts: Portion[], factor = 1): Nutrition {
  const values = [0, 0, 0, 0];
  for (const { name, grams } of parts) {
    if (!Object.hasOwn(ingredients, name) || !(grams > 0 && grams <= 2000))
      throw Error("Check ingredient and portion");
    ingredients[name].forEach((n, i) => (values[i] += (n * grams) / 100));
  }
  if (!Number.isFinite(factor) || factor <= 0 || factor > 10)
    throw Error("Check servings");
  const [kcal, proteinG, carbsG, fatG] = values.map(
    (n) => Math.round(n * factor * 10) / 10,
  );
  return { kcal, proteinG, carbsG, fatG };
}
export type Recipe = {
  id: string;
  title: string;
  category: string;
  minutes: number;
  parts: Portion[];
  method: string;
  vegan: boolean;
  vegetarian: boolean;
};
const list: [string, string, number, string, string][] = [
  [
    "Harvest chicken bowl",
    "Lunch",
    25,
    "Chicken breast:110,Quinoa:110,Avocado:50,Chickpeas:40,Spinach:30,Tomato:65,Lemon:10",
    "Layer quinoa and greens. Add sliced chicken, chickpeas, tomato and avocado. Squeeze lemon over the bowl.",
  ],
  [
    "Green quinoa bowl",
    "Lunch",
    15,
    "Quinoa:150,Chickpeas:85,Avocado:45,Spinach:60,Lemon:10",
    "Toss quinoa with chickpeas and spinach. Finish with avocado and lemon.",
  ],
  [
    "Avocado toast",
    "Breakfast",
    10,
    "Wholegrain toast:65,Avocado:65,Tomato:50,Lemon:10",
    "Mash avocado with lemon. Spread on toast and top with tomatoes.",
  ],
  [
    "Apple oat bites",
    "Snacks",
    10,
    "Apple:75,Oats:35,Peanut butter:15",
    "Grate the apple, combine with oats and nut butter, roll into bites and chill.",
  ],
  [
    "Espresso oats",
    "Breakfast",
    10,
    "Oats:45,Milk:140,Coffee:30,Banana:80",
    "Pour cooled espresso and milk over oats. Chill overnight and top with banana.",
  ],
  [
    "Mango lassi bowl",
    "Breakfast",
    5,
    "Greek yogurt:180,Mango:140,Almonds:15",
    "Blend half the mango with yogurt. Add diced mango and chopped almonds.",
  ],
  [
    "Masala oats",
    "Breakfast",
    15,
    "Oats:55,Peas:45,Carrot:60,Tomato:60,Olive oil:5",
    "Toast oats in oil. Add diced vegetables, water and spices to taste. Simmer until tender.",
  ],
  [
    "Banana chia pudding",
    "Breakfast",
    5,
    "Banana:90,Milk:170,Chia seeds:20",
    "Mash banana, whisk into milk with chia and refrigerate overnight.",
  ],
  [
    "Egg breakfast wrap",
    "Breakfast",
    12,
    "Egg:100,Roti:65,Tomato:55,Spinach:35",
    "Chop boiled eggs with tomato. Roll in a warm roti with spinach.",
  ],
  [
    "Peanut banana toast",
    "Snacks",
    5,
    "Wholegrain toast:40,Peanut butter:18,Banana:70",
    "Spread nut butter on toast and top with banana slices.",
  ],
  [
    "Yogurt berry parfait",
    "Snacks",
    5,
    "Greek yogurt:150,Berries:100,Walnuts:15",
    "Layer berries and yogurt in a glass. Sprinkle with crushed walnuts.",
  ],
  [
    "Hummus crunch plate",
    "Snacks",
    5,
    "Hummus:60,Carrot:100,Cucumber:100",
    "Slice vegetables into sticks. Serve with hummus.",
  ],
  [
    "Chana chaat",
    "Snacks",
    10,
    "Chickpeas:130,Tomato:60,Cucumber:70,Lemon:10",
    "Dice vegetables and toss with chickpeas, lemon and optional chaat masala.",
  ],
  [
    "Paneer roll",
    "Lunch",
    15,
    "Paneer:90,Roti:65,Bell pepper:70,Spinach:30",
    "Sear paneer and pepper in a dry pan. Wrap with greens in warm roti.",
  ],
  [
    "Lentil khichdi",
    "Dinner",
    20,
    "Lentils:150,Rice:130,Carrot:50,Peas:40",
    "Simmer rice and lentils with water, carrots and peas until soft.",
  ],
  [
    "Sweet potato wedges",
    "Snacks",
    25,
    "Sweet potato:180,Olive oil:5,Greek yogurt:50",
    "Brush wedges with oil. Roast until crisp and serve with chilled yogurt.",
  ],
  [
    "Berry oat shake",
    "Breakfast",
    5,
    "Milk:180,Berries:90,Oats:35,Banana:70",
    "Blend oats into a fine powder, add remaining ingredients and blend until smooth.",
  ],
  [
    "Mushroom egg toast",
    "Breakfast",
    12,
    "Mushrooms:90,Egg:100,Wholegrain toast:70,Olive oil:4",
    "Sauté mushrooms in oil. Top toast with mushrooms and sliced boiled eggs.",
  ],
  [
    "Apple walnut bowl",
    "Snacks",
    5,
    "Apple:150,Walnuts:15,Greek yogurt:100",
    "Chop apple and walnuts, fold into yogurt and serve cold.",
  ],
  [
    "Edamame corn salad",
    "Snacks",
    8,
    "Edamame:110,Corn:65,Lemon:10,Cucumber:50",
    "Combine cooled edamame and corn with diced cucumber and lemon.",
  ],
  [
    "Tofu scramble",
    "Breakfast",
    10,
    "Tofu:150,Spinach:60,Tomato:60,Olive oil:5",
    "Crumble tofu into a warm oiled pan. Stir in diced tomatoes and wilt spinach.",
  ],
  [
    "Mango chia oats",
    "Breakfast",
    8,
    "Oats:45,Chia seeds:10,Mango:100,Greek yogurt:140",
    "Mix oats, chia, yogurt and a splash of water. Refrigerate overnight and add diced mango.",
  ],
  [
    "Chickpea hummus toast",
    "Snacks",
    8,
    "Wholegrain toast:45,Chickpeas:50,Hummus:25,Lemon:5",
    "Mash chickpeas with lemon and spread over hummus toast.",
  ],
  [
    "Cucumber raita",
    "Snacks",
    5,
    "Greek yogurt:160,Cucumber:100",
    "Grate and drain the cucumber. Fold into yogurt with optional toasted cumin.",
  ],
];
for (const protein of [
  "Rajma",
  "Tofu",
  "Chicken breast",
  "Lentils",
  "Salmon",
  "Paneer",
  "Black beans",
  "Edamame",
  "Tuna",
  "Chickpeas",
]) {
  list.push(
    [
      protein + " rice bowl",
      "Dinner",
      20,
      protein + ":120,Brown rice:145,Broccoli:90,Carrot:55,Olive oil:5",
      "Warm the rice and " +
        protein.toLowerCase() +
        ". Sauté chopped carrots and broccoli in oil until tender. Serve together.",
    ],
    [
      protein + " salad wrap",
      "Lunch",
      12,
      protein + ":100,Roti:65,Cucumber:45,Tomato:55,Hummus:25",
      "Warm the roti and spread with hummus. Add " +
        protein.toLowerCase() +
        ", chopped cucumber and tomato. Fold and roll tightly.",
    ],
    [
      protein + " power salad",
      "Lunch",
      15,
      protein + ":105,Quinoa:95,Spinach:40,Bell pepper:55,Corn:45,Lemon:10",
      "Cool the quinoa, toss with spinach, sliced pepper and corn. Add " +
        protein.toLowerCase() +
        " and dress with lemon.",
    ],
  );
}
export const recipes: Recipe[] = list.map(
  ([title, category, minutes, raw, method]) => {
    const parts = raw.split(",").map((v) => {
      const [name, g] = v.split(":");
      return { name, grams: +g };
    });
    const vegetarian = !parts.some((p) =>
      ["Chicken breast", "Salmon", "Tuna", "Egg"].includes(p.name),
    );
    const vegan =
      vegetarian &&
      !parts.some((p) => ["Greek yogurt", "Paneer", "Milk"].includes(p.name));
    return {
      title,
      id: title.toLowerCase().replaceAll(" ", "-"),
      category,
      minutes,
      parts,
      method,
      vegetarian,
      vegan,
    };
  },
);
