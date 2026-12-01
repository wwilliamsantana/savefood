import { TestBed } from '@angular/core/testing';
import {
  costs,
  decimal,
  Ingredient,
  ingredientCost,
  money,
  RecipeDraft,
  RecipeUnit,
  Unit,
  validRecipe,
} from './recipe-cost';
import { RecipeStore } from './recipe-store';

function line(
  purchased: string,
  purchaseUnit: Unit,
  price: string,
  used: string,
  useUnit: RecipeUnit,
): Ingredient {
  return { name: 'Ingrediente', purchased, purchaseUnit, price, used, useUnit };
}

const draft: RecipeDraft = {
  name: 'Pão',
  description: '',
  servings: '20',
  yieldUnit: 'unidades',
  ingredients: [line('1', 'kg', '50', '1', 'kg')],
};

describe('custos da ficha', () => {
  it.each([
    [line('1', 'L', '6', '100', 'ml'), '0,60'],
    [line('1', 'kg', '7', '250', 'g'), '1,75'],
    [line('500', 'g', '15', '80', 'g'), '2,40'],
    [line('1', 'dz', '12', '3', 'un'), '3,00'],
    [line('500', 'g', '10', '1', 'kg'), '20,00'],
    [line('1', 'kg', '10', '1', 'Xícara (240 g)'), '2,40'],
    [line('500', 'g', '10', '0,5', 'Xícara (240 g)'), '2,40'],
  ])('calcula a parcela da compra', (item, expected) => {
    expect(money(ingredientCost(item))).toBe('R$ ' + expected);
  });
  it('divide o total pelo rendimento e conserva frações de centavo', () => {
    expect(money(costs(draft).perUnit)).toBe('R$ 2,50');
    const third = line('3', 'g', '1', '1', 'g');
    expect(money(costs({ ...draft, ingredients: [third, third, third] }).total)).toBe('R$ 1,00');
  });
  it('valida unidades, campos obrigatórios e números', () => {
    expect(ingredientCost(line('1', 'kg', '6', '100', 'ml'))).toBeNull();
    expect(ingredientCost(line('1', 'L', '6', '1', 'Xícara (240 g)'))).toBeNull();
    for (const value of ['', '0', '-1', 'NaN', 'Infinity']) {
      expect(decimal(value)).toBeNull();
      expect(ingredientCost(line(value, 'kg', '6', '1', 'g'))).toBeNull();
      expect(validRecipe({ ...draft, servings: value })).toBe(false);
    }
    expect(validRecipe({ ...draft, name: ' ' })).toBe(false);
    expect(validRecipe({ ...draft, ingredients: [] })).toBe(false);
    expect(validRecipe({ ...draft, ingredients: [{ ...draft.ingredients[0], name: '' }] })).toBe(
      false,
    );
    expect(ingredientCost(line('1', 'kg', '-1', '1', 'g'))).toBeNull();
    expect(money(ingredientCost(line('1', 'kg', '0', '1', 'g')))).toBe('R$ 0,00');
  });
});

it('salva, edita, duplica e exclui fichas independentes após reabrir', async () => {
  const key = 'savefood.recipes.v1';
  localStorage.removeItem(key);
  try {
    const store = TestBed.inject(RecipeStore);
    await store.save(draft);
    const original = store.recipes()[0];
    await store.duplicate(original);
    await store.save({ ...original, name: 'Pão integral' }, original);
    TestBed.resetTestingModule();
    const reopened = TestBed.inject(RecipeStore);
    const [copy, edited] = reopened.recipes();
    expect(copy.id).not.toBe(edited.id);
    expect(copy.name).toBe('Pão (cópia)');
    expect(edited.name).toBe('Pão integral');
    expect(edited.createdAt).toBe(original.createdAt);
    await reopened.remove(edited);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([copy]);
  } finally {
    localStorage.removeItem(key);
  }
});
