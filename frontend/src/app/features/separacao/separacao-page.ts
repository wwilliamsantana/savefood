import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Stock } from '../estoque/stock';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="text-4xl font-semibold tracking-tight">Separação</h1>
    <p class="mt-3 text-secondary">Informe quanto precisa para conferir os lotes por validade.</p>
    <div class="my-8 grid gap-4 sm:grid-cols-2">
      <label class="grid gap-2">Ingrediente
        <select [formControl]="ingredient" class="rounded-xl border border-line bg-surface p-3">
          <option value="">Selecione um ingrediente</option>
          @for (name of names(); track name) { <option [value]="name">{{ name }}</option> }
        </select>
      </label>
      <label class="grid gap-2">Quantidade necessária
        <input type="number" step="0.001" min="0.001" [formControl]="quantity" class="rounded-xl border border-line bg-surface p-3">
      </label>
    </div>
    @if (suggestion(); as result) {
      <section aria-live="polite">
        <h2 class="text-xl font-semibold">Lotes sugeridos</h2>
        @for (row of result.rows; track row.lot.id) {
          <div class="mt-4 flex flex-wrap justify-between gap-3 border-t border-line py-4">
            <div><strong>{{ row.lot.brand }} · Lote {{ row.lot.lot }}</strong>
              <p class="text-secondary">Validade {{ row.lot.expiresAt | date:'dd/MM/yyyy' }}
                @if (row.lot.packageSize) { · Embalagem de {{ row.lot.packageSize }} {{ row.lot.unit }} }
              </p>
            </div>
            <p>Separar <strong>{{ row.take.toLocaleString('pt-BR') }} {{ row.lot.unit }}</strong></p>
          </div>
        }
        @if (result.missing) {
          <p class="mt-4 text-warning">Faltam {{ result.missing.toLocaleString('pt-BR') }} {{ result.unit }} para atender ao pedido.</p>
        }
      </section>
    }
  `,
})
export class SeparacaoPage {
  private readonly stock = inject(Stock);
  readonly names = computed(() => [...new Set(this.stock.lots().map(lot => this.label(lot)))].sort());
  readonly ingredient = new FormControl('', { nonNullable: true });
  readonly quantity = new FormControl<number | null>(null);
  private readonly selected = toSignal(this.ingredient.valueChanges);
  private readonly amount = toSignal(this.quantity.valueChanges);

  private label(lot: { ingredient: string; unit: string }): string {
    return `${lot.ingredient} (${lot.unit})`;
  }

  readonly suggestion = computed(() => {
    const amount = this.amount();
    const selected = this.selected();
    if (!selected || !amount || amount <= 0 || Number(amount.toFixed(3)) !== amount) return null;

    const today = new Date().toLocaleDateString('sv-SE');
    const matching = this.stock.lots().filter(lot => this.label(lot) === selected);
    const eligible = matching.filter(lot => lot.expiresAt >= today && lot.quantity > 0)
      .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
    let remaining = Math.round(amount * 1000);
    const rows = [];
    for (const lot of eligible) {
      if (!remaining) break;
      const take = Math.min(remaining, Math.round(lot.quantity * 1000));
      rows.push({ lot, take: take / 1000 });
      remaining -= take;
    }
    return { rows, missing: remaining / 1000, unit: matching[0]?.unit };
  });
}