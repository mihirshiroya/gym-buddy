type Food = {
  verified: boolean;
  diets: string[];
  ingredients: string[];
  allergens: string[] | null;
};
export function allowedFood(
  f: Food,
  diet: string,
  allergies: string[],
  excluded: string[],
) {
  const conflicts = (items: string[], banned: string[]) =>
    items.some((i) =>
      banned.some((x) => x.trim().toLowerCase() === i.trim().toLowerCase()),
    );
  return (
    f.verified === true &&
    f.diets.includes(diet) &&
    f.ingredients.length > 0 &&
    !conflicts(f.ingredients, [...excluded, ...allergies]) &&
    (!allergies.length || (!!f.allergens && !conflicts(f.allergens, allergies)))
  );
}
export function targets(p: {
  sex: "male" | "female" | null;
  age: number;
  kg: number;
  cm: number;
  activity: number;
  pregnancy: boolean;
  positive: boolean;
  hidden: boolean;
}) {
  if (
    !p.sex ||
    p.age < 18 ||
    p.hidden !== false ||
    p.positive !== false ||
    p.pregnancy !== false ||
    ![p.age, p.kg, p.cm, p.activity].every(Number.isFinite) ||
    p.cm <= 0 ||
    p.kg / (p.cm / 100) ** 2 < 18.5 ||
    p.activity < 1 ||
    p.activity > 2.5
  )
    return null;
  const bmr =
    10 * p.kg + 6.25 * p.cm - 5 * p.age + (p.sex === "male" ? 5 : -161);
  if (bmr <= 0) return null;
  return {
    bmr,
    energy: Math.ceil(Math.max(bmr, 0.8 * bmr * p.activity)),
    protein: [1.2 * p.kg, 1.6 * p.kg],
  };
}

type Label = { kcal: number; proteinG: number; carbsG: number; fatG: number };
export function totals(entries: { label?: { nutrients: Label } }[]) {
  const result = { count: 0, kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  for (const { label } of entries) {
    if (!label) continue;
    result.count++;
    for (const key of ["kcal", "proteinG", "carbsG", "fatG"] as const)
      result[key] += label.nutrients[key];
  }
  return result;
}
