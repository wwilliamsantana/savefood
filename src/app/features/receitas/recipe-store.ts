import { Injectable, signal } from '@angular/core';
import { Recipe, RecipeDraft, validRecipe } from './recipe-cost';

@Injectable({ providedIn: 'root' })
export class RecipeStore {
  private readonly key = 'savefood.recipes.v1';
  private readonly records = signal(this.read());
  readonly recipes = this.records.asReadonly();

  constructor() {
    window.addEventListener('storage', (event) => {
      if (!event.key || event.key === this.key) this.records.set(this.read());
    });
  }

  private read(): Recipe[] {
    return JSON.parse(localStorage.getItem(this.key) ?? '[]');
  }

  private async change(update: (items: Recipe[]) => Recipe[]) {
    const commit = () => {
      const next = update(this.read());
      localStorage.setItem(this.key, JSON.stringify(next));
      this.records.set(next);
    };
    if (navigator.locks) await navigator.locks.request(this.key, commit);
    else commit();
  }

  private current(items: Recipe[], original: Recipe) {
    const current = items.find((item) => item.id === original.id);
    if (current?.updatedAt !== original.updatedAt)
      throw new Error('A ficha mudou em outra aba. Reabra a receita.');
    return current;
  }

  async save(draft: RecipeDraft, original?: Recipe) {
    if (!validRecipe(draft)) throw new Error('Confira os campos da ficha.');
    await this.change((items) => {
      if (original) this.current(items, original);
      const now = new Date().toISOString();
      const recipe: Recipe = {
        ...structuredClone(draft),
        name: draft.name.trim(),
        id: original?.id ?? crypto.randomUUID(),
        createdAt: original?.createdAt ?? now,
        updatedAt: now,
      };
      return original
        ? items.map((item) => (item.id === original.id ? recipe : item))
        : [recipe, ...items];
    });
  }

  async duplicate(recipe: Recipe) {
    await this.save({ ...recipe, name: recipe.name + ' (cópia)' });
  }

  async remove(recipe: Recipe) {
    await this.change((items) => {
      this.current(items, recipe);
      return items.filter((item) => item.id !== recipe.id);
    });
  }
}
