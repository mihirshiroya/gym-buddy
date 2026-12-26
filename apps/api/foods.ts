import { readFileSync } from "node:fs";
import { z } from "zod";
import { allergens, diets } from "../../packages/contracts/foods";
const text = z.string().trim().min(1).max(100);
const amount = z.number().min(0).max(10000);
export const nutrition = z.strictObject({
  kcal: amount,
  proteinG: amount,
  carbsG: amount,
  fatG: amount,
});
const product = z.strictObject({
  id: text,
  name: text.max(60),
  portion: text.max(40),
  nutrients: nutrition.optional(),
  source: text,
  licence: text,
  verified: z.boolean(),
  ingredients: z.array(text).min(1),
  diets: z.array(z.enum(diets)).min(1),
  allergens: z.array(z.enum(allergens)).nullable(),
});
export function validateFoods(raw: unknown) {
  const products = z.array(product).max(10000).parse(raw);
  if (new Set(products.map((p) => p.id)).size !== products.length)
    throw Error("Duplicate food ID");
  return products.filter((p) => p.verified);
}
export function readFoods() {
  const path = process.env.FOOD_CATALOGUE_PATH;
  return path ? validateFoods(JSON.parse(readFileSync(path, "utf8"))) : [];
}
