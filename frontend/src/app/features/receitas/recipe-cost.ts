export const units = {
  kg: { base: 'g', factor: 1000n },
  g: { base: 'g', factor: 1n },
  L: { base: 'ml', factor: 1000n },
  ml: { base: 'ml', factor: 1n },
  dz: { base: 'un', factor: 12n },
  un: { base: 'un', factor: 1n },
} as const;

export type Unit = keyof typeof units;
export const unitNames = Object.keys(units) as Unit[];

const recipeUnits = { ...units, 'Xícara (240 g)': { base: 'g', factor: 240n } } as const;
export type RecipeUnit = keyof typeof recipeUnits;
export const recipeUnitNames = Object.keys(recipeUnits) as RecipeUnit[];

export interface Ingredient {
  name: string;
  purchased: string;
  purchaseUnit: Unit;
  price: string;
  used: string;
  useUnit: RecipeUnit;
}

export interface RecipeDraft {
  name: string;
  description: string;
  servings: string;
  yieldUnit: string;
  ingredients: Ingredient[];
}

export interface Recipe extends RecipeDraft {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export function compatible(unit: Unit) {
  return recipeUnitNames.filter((other) => recipeUnits[other].base === units[unit].base);
}

interface Fraction {
  n: bigint;
  d: bigint;
}

function fraction(n: bigint, d: bigint): Fraction {
  let a = n,
    b = d;
  while (b) [a, b] = [b, a % b];
  return { n: n / a, d: d / a };
}

export function decimal(value: string, allowZero = false): Fraction | null {
  const raw = value.trim();
  if (!/^\d+(?:[.,]\d+)?$/.test(raw)) return null;
  const [whole, decimals = ''] = raw.split(/[.,]/);
  const n = BigInt(whole + decimals);
  return n || allowZero ? fraction(n, 10n ** BigInt(decimals.length)) : null;
}

export function ingredientCost(item: Ingredient): Fraction | null {
  const price = decimal(item.price, true),
    bought = decimal(item.purchased),
    used = decimal(item.used);
  if (!price || !bought || !used || !compatible(item.purchaseUnit).includes(item.useUnit))
    return null;

  return fraction(
    price.n * bought.d * used.n * recipeUnits[item.useUnit].factor,
    price.d * bought.n * used.d * units[item.purchaseUnit].factor,
  );
}

export function costs(recipe: RecipeDraft) {
  let total = fraction(0n, 1n);
  for (const item of recipe.ingredients) {
    const cost = ingredientCost(item);
    if (!cost) return { total: null, perUnit: null };
    total = fraction(total.n * cost.d + cost.n * total.d, total.d * cost.d);
  }

  const servings = decimal(recipe.servings);
  return {
    total: recipe.ingredients.length ? total : null,
    perUnit:
      servings && recipe.ingredients.length
        ? fraction(total.n * servings.d, total.d * servings.n)
        : null,
  };
}

export function money(value: Fraction | null): string {
  if (!value) return '—';
  const cents = (value.n * 200n + value.d) / (2n * value.d);
  return (
    'R$ ' +
    (cents / 100n).toLocaleString('pt-BR') +
    ',' +
    (cents % 100n).toString().padStart(2, '0')
  );
}

export function validRecipe(draft: RecipeDraft) {
  return !!(
    draft.name.trim() &&
    draft.yieldUnit.trim() &&
    costs(draft).perUnit &&
    draft.ingredients.every((item) => item.name.trim())
  );
}
