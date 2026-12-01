import { Dialog } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { EmptyState } from '../../shared/ui/empty-state';
import { Recipe, costs, ingredientCost, money } from './recipe-cost';
import { RecipeEditor } from './recipe-editor';
import { RecipeStore } from './recipe-store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EmptyState, DatePipe],
  templateUrl: './receitas-page.html',
})
export class ReceitasPage {
  private readonly store = inject(RecipeStore);
  private readonly dialog = inject(Dialog);
  readonly query = signal('');
  readonly expanded = signal('');
  readonly notice = signal('');
  readonly money = money;
  readonly ingredientCost = ingredientCost;
  readonly matches = computed(() =>
    this.store
      .recipes()
      .filter((recipe) =>
        recipe.name
          .toLocaleLowerCase('pt-BR')
          .includes(this.query().trim().toLocaleLowerCase('pt-BR')),
      )
      .map((recipe) => ({ recipe, summary: costs(recipe) })),
  );

  edit(recipe?: Recipe) {
    this.dialog
      .open<boolean>(RecipeEditor, {
        data: recipe ?? null,
        ariaLabelledBy: 'recipe-heading',
        width: '64rem',
        maxWidth: '96vw',
      })
      .closed.subscribe((saved) => {
        if (saved) {
          this.query.set('');
          this.notice.set('Ficha técnica salva.');
        }
      });
  }

  async act(recipe: Recipe, action: 'duplicate' | 'remove') {
    if (action === 'remove' && !window.confirm(`Excluir a receita “${recipe.name}”?`)) return;
    try {
      await this.store[action](recipe);
      this.notice.set(action === 'remove' ? 'Receita excluída.' : 'Cópia criada.');
    } catch (error) {
      this.notice.set(error instanceof Error ? error.message : 'Falha ao atualizar as receitas.');
    }
  }
}
