export const diets = ["vegetarian", "egg", "vegan", "mixed"] as const;
export const allergens = [
  "milk",
  "egg",
  "fish",
  "shellfish",
  "peanut",
  "tree nut",
  "wheat",
  "soy",
  "sesame",
  "mustard",
  "gluten",
  "sulphites",
] as const;
export type Nutrition = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};
export type Product = {
  nutrients?: Nutrition;
  id: string;
  name: string;
  portion: string;
  source: string;
  licence: string;
  verified: boolean;
  ingredients: string[];
  diets: string[];
  allergens: string[] | null;
};
