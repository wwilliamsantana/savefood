import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';

import { PickSheet, Stock } from '../estoque/stock';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="print:hidden">
      <h1 class="text-4xl font-semibold tracking-tight">Separação</h1>
      <p class="mt-3 text-secondary">Informe quanto precisa para conferir os lotes por validade.</p>
      <div class="my-8 grid gap-4 sm:grid-cols-2">
        <label class="grid gap-2"
          >Ingrediente
          <select [formControl]="ingredient" class="rounded-xl border border-line bg-surface p-3">
            <option value="">Selecione um ingrediente</option>
            @for (name of names(); track name) {
              <option [value]="name">{{ name }}</option>
            }
          </select>
        </label>
        <label class="grid gap-2"
          >Quantidade necessária
          <input
            type="number"
            step="0.001"
            min="0.001"
            [formControl]="quantity"
            class="rounded-xl border border-line bg-surface p-3"
          />
        </label>
      </div>
      @if (suggestion(); as result) {
        <section aria-live="polite">
          <h2 class="text-xl font-semibold">Lotes sugeridos</h2>
          @for (row of result.rows; track row.lot.id) {
            <div class="mt-4 flex flex-wrap justify-between gap-3 border-t border-line py-4">
              <div>
                <strong>{{ row.lot.brand }} · Lote {{ row.lot.lot }}</strong>
                <p class="text-secondary">
                  Validade {{ row.lot.expiresAt | date: 'dd/MM/yyyy' }}
                  @if (row.lot.packageSize) {
                    · Embalagem de {{ row.lot.packageSize }} {{ row.lot.unit }}
                  }
                </p>
              </div>
              <p>
                Separar <strong>{{ row.take.toLocaleString('pt-BR') }} {{ row.lot.unit }}</strong>
              </p>
            </div>
          }
          @if (result.missing) {
            <p class="mt-4 text-warning">
              Faltam {{ result.missing.toLocaleString('pt-BR') }} {{ result.unit }} para atender ao
              pedido.
            </p>
          } @else {
            <button
              class="rounded-xl bg-accent px-4 py-3 text-on-accent"
              [disabled]="busy()"
              (click)="issue()"
            >
              Emitir folha e reservar
            </button>
          }
        </section>
      }
      <p role="status" class="my-3">{{ message() }}</p>
    </div>
    @for (sheet of stock.visibleSheets(); track sheet.id) {
      <article
        class="my-6 rounded-xl border border-line bg-surface p-5 print:border-0"
        [class.print-hidden-sheet]="printing() !== sheet.id"
      >
        <h2 class="text-xl font-semibold">Folha de separação · {{ sheet.id.slice(0, 8) }}</h2>
        <p class="text-sm text-secondary">
          Emitida em {{ sheet.issued | date: 'dd/MM/yyyy HH:mm' }}
        </p>
        @if (sheet.confirmedAt) {
          <p class="text-success">
            Retirada confirmada em {{ sheet.confirmedAt | date: 'dd/MM/yyyy HH:mm' }}
          </p>
        }
        @for (row of sheet.lines; track row.lot.id) {
          <div class="my-4 border-t border-line pt-3">
            <strong
              >{{ row.lot.ingredient }} · {{ row.take.toLocaleString('pt-BR') }}
              {{ row.lot.unit }}</strong
            >
            <p>
              {{ row.lot.brand }} · Lote {{ row.lot.lot }} · Validade
              {{ row.lot.expiresAt | date: 'dd/MM/yyyy' }}
            </p>
            @if (row.lot.packageSize) {
              <p>Embalagem de {{ row.lot.packageSize }} {{ row.lot.unit }}</p>
            }
            @if (row.withdrawn !== undefined) {
              <p>Retirado: {{ row.withdrawn.toLocaleString('pt-BR') }} {{ row.lot.unit }}</p>
            } @else if (editing() === sheet.id) {
              <label class="mt-2 grid gap-1 print:hidden"
                >Quantidade retirada do lote {{ row.lot.lot }} ({{ row.lot.unit }})
                <input
                  #actual
                  type="number"
                  min="0"
                  [max]="row.take"
                  step="0.001"
                  [value]="row.take"
                  (input)="amounts.set(row.lot.id, actual.valueAsNumber)"
                  class="rounded-xl border border-line bg-surface p-2"
                />
              </label>
            }
          </div>
        }
        <div class="flex flex-wrap gap-4 print:hidden">
          <button class="rounded-xl border border-line px-4 py-2" (click)="print(sheet.id)">
            Imprimir folha
          </button>
          @if (!sheet.confirmedAt) {
            @if (editing() === sheet.id) {
              <button
                class="rounded-xl bg-accent px-4 py-2 text-on-accent"
                [disabled]="busy()"
                (click)="confirm(sheet.id)"
              >
                Confirmar retirada
              </button>
              <button (click)="editing.set('')">Voltar</button>
            } @else {
              <button class="rounded-xl bg-accent px-4 py-2 text-on-accent" (click)="review(sheet)">
                Conferir retirada
              </button>
              <button class="rounded-xl px-4 py-2 text-secondary" (click)="cancel(sheet.id)">
                Cancelar reserva
              </button>
            }
          } @else {
            <button
              type="button"
              class="rounded-xl px-4 py-2 text-danger"
              (click)="deleteSheet(sheet.id)"
            >
              Excluir folha
            </button>
          }
        </div>
      </article>
    }
  `,
})
export class SeparacaoPage {
  protected readonly stock = inject(Stock);
  protected readonly busy = signal(false);
  protected readonly message = signal('');
  protected readonly printing = signal('');
  protected readonly editing = signal('');
  protected amounts = new Map<string, number>();

  review(sheet: PickSheet): void {
    this.amounts = new Map(sheet.lines.map((line) => [line.lot.id, line.take]));
    this.editing.set(sheet.id);
  }

  async confirm(id: string): Promise<void> {
    if (this.busy()) return;

    this.busy.set(true);

    try {
      await this.stock.confirm(id, this.amounts);
      this.editing.set('');
      this.message.set('Retirada registrada. Saldo atualizado.');
    } catch (error) {
      this.message.set(
        error instanceof Error ? error.message : 'Não foi possível confirmar a retirada.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  async issue(): Promise<void> {
    const result = this.suggestion();

    if (this.busy() || !result?.rows.length || result.missing) return;

    this.busy.set(true);

    try {
      await this.stock.issue(result.rows);
      this.quantity.reset();
      this.message.set('Folha emitida. Quantidades reservadas.');
    } catch (error) {
      this.message.set(
        error instanceof Error && error.message.startsWith('O saldo')
          ? error.message
          : 'Não foi possível salvar a reserva neste navegador.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  async deleteSheet(id: string): Promise<void> {
    if (
      !window.confirm(
        `Excluir a folha ${id.slice(0, 8)} da lista de separação? A retirada continuará no Histórico.`,
      )
    )
      return;

    try {
      await this.stock.deleteConfirmed(id);
      this.message.set('Folha excluída da lista de separação.');
    } catch {
      this.message.set('Não foi possível excluir a folha.');
    }
  }

  async cancel(id: string): Promise<void> {
    try {
      await this.stock.cancel(id);
      this.message.set('Reserva cancelada. Quantidades liberadas.');
    } catch {
      this.message.set('Não foi possível cancelar a reserva.');
    }
  }

  print(id: string): void {
    this.printing.set(id);
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  }

  readonly names = computed(() =>
    [...new Set(this.stock.lots().map((lot) => this.label(lot)))].sort(),
  );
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
    const matching = this.stock.lots().filter((lot) => this.label(lot) === selected);
    const eligible = matching
      .filter((lot) => lot.expiresAt >= today && lot.quantity > 0)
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
