import { Dialog } from '@angular/cdk/dialog';

import { EntryStore } from './entry-store';
import { EntryDialog } from './entry-dialog';
import { LossDialog } from './loss-dialog';

import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { EmptyState } from '../../shared/ui/empty-state';

import { Lot, Stock } from './stock';

@Component({
  standalone: true,
  imports: [DatePipe, EmptyState, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <div class="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <p class="text-sm font-medium text-accent">Estoque</p>
          <h1 class="mt-2 text-4xl font-semibold tracking-tight">Ingredientes e lotes</h1>
          <p class="mt-3 max-w-xl text-secondary">
            Encontre cada produto e confira primeiro o lote que vence antes.
          </p>
        </div>
        <button
          type="button"
          (click)="openEntry()"
          class="min-h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent hover:opacity-90"
        >
          Registrar entrada
        </button>
      </div>

      <p role="status" class="text-success">{{ notice() }}</p>
      @if (deleteError()) {
        <p role="alert" class="text-danger">{{ deleteError() }}</p>
      }
      <div class="mt-10 flex flex-col gap-3 sm:flex-row">
        <label
          class="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-line bg-surface px-4"
        >
          <span aria-hidden="true" class="text-secondary">⌕</span>
          <span class="sr-only">Buscar ingrediente, marca ou lote</span>
          <input
            [formControl]="search"
            placeholder="Buscar ingrediente, marca ou lote"
            class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </label>
        <label
          class="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm"
        >
          <span class="text-secondary">Validade</span>
          <select [formControl]="filter" class="min-h-10 bg-transparent text-ink outline-none">
            <option value="all">Todas</option>
            <option value="soon">Próximos 30 dias</option>
            <option value="expired">Vencidos</option>
          </select>
        </label>
      </div>

      <div class="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-secondary" aria-live="polite">
          {{ visibleLots().length }} lotes disponíveis
        </p>
        <button
          type="button"
          (click)="toggleSort()"
          class="min-h-11 rounded-lg px-3 text-sm text-secondary hover:bg-surface"
        >
          Vencimento
          {{ sortDirection() === 'asc' ? 'mais próximo primeiro' : 'mais distante primeiro' }}
        </button>
      </div>

      @if (visibleLots().length) {
        <ul class="mt-2 divide-y divide-line border-y border-line">
          @for (lot of visibleLots(); track lot.id) {
            <li class="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_9rem_8rem_auto] sm:items-center">
              <div class="min-w-0">
                <p class="font-semibold tracking-tight">{{ lot.ingredient }}</p>
                <p class="mt-1 text-sm text-secondary">
                  {{ lot.brand }} · Lote {{ lot.lot }} · {{ lot.category }}
                </p>
              </div>
              <p class="text-sm">
                <span class="text-muted">Saldo </span
                ><strong>{{ lot.quantity }} {{ lot.unit }}</strong>
              </p>
              <p class="text-sm" [class]="expiryClass(lot.expiresAt)">
                <span class="text-muted">Validade </span
                ><strong>{{ lot.expiresAt | date: 'dd/MM/yyyy' : '' : 'pt-BR' }}</strong>
              </p>
              <div class="flex flex-wrap items-center gap-1">
              <button
                type="button"
                class="justify-self-start rounded-xl border border-line px-3 py-2 hover:bg-surface"
                [attr.aria-label]="'Editar ' + lot.ingredient + ', lote ' + lot.lot"
                (click)="openEntry(lot.ingredient, lot.id)"
              >
                Editar
              </button>
              <button
                type="button"
                class="justify-self-start rounded-xl px-3 py-2 text-danger hover:bg-surface"
                (click)="openLoss(lot)"
              >
                Registrar perda
              </button>
              <button
                type="button"
                class="rounded-xl px-3 py-2 text-danger hover:bg-surface"
                [attr.aria-label]="'Excluir ' + lot.ingredient + ', lote ' + lot.lot"
                (click)="deleteLot(lot)"
              >
                Excluir
              </button>
              </div>
            </li>
          }
        </ul>
      } @else {
        <div class="mt-4">
          <app-empty-state
            title="Nenhum lote encontrado"
            description="Tente outro termo ou ajuste o filtro de validade."
          />
        </div>
      }

      <section class="mt-12 border-t border-line pt-6">
        <h2 class="text-sm font-semibold">Sugestões do catálogo</h2>
        <p class="mt-1 text-sm text-secondary">
          Ingredientes comuns para agilizar o primeiro cadastro.
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          @for (item of catalog; track item) {
            <button
              type="button"
              (click)="openEntry(item)"
              class="rounded-full border border-line bg-surface px-3 py-2 text-sm text-ink hover:border-accent hover:text-accent"
            >
              {{ item }}
            </button>
          }
        </div>
      </section>
    </section>
  `,
})
export class EstoquePage {
  readonly search = new FormControl('', { nonNullable: true });
  readonly filter = new FormControl('all', { nonNullable: true });
  readonly query = signal('');
  readonly selectedFilter = signal('all');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');

  private readonly initialCatalog = [
  ];

  private readonly dialog = inject(Dialog);
  private readonly store = inject(EntryStore);
  readonly notice = signal('');
  readonly deleteError = signal('');

  async deleteLot(lot: Lot): Promise<void> {
    this.notice.set('');
    this.deleteError.set('');

    if (!window.confirm(`Excluir do estoque o lote ${lot.lot} de ${lot.ingredient} (${lot.brand})? O histórico será preservado.`)) return;

    try {
      await this.stock.deleteLot(lot.id);
      this.notice.set(`Lote ${lot.lot} excluído do estoque.`);
    } catch (error) {
      this.deleteError.set(error instanceof Error ? error.message : 'Falha ao excluir o lote.');
    }
  }

  openLoss(lot: Lot): void {
    this.deleteError.set('');
    this.dialog
      .open<boolean>(LossDialog, {
        data: lot,
        ariaLabelledBy: 'loss-title',
        width: '28rem',
        maxWidth: '95vw',
      })
      .closed.subscribe((saved) => {
        if (saved) this.notice.set('Perda registrada. Saldo atualizado.');
      });
  }

  get catalog(): string[] {
    return [
      ...new Set([
        ...this.initialCatalog,
        ...this.store.entries().map((entry) => entry.ingredient),
      ]),
    ];
  }

  openEntry(initial = '', id?: string): void {
    this.deleteError.set('');
    this.notice.set('');
    const names = [
      ...new Set([...this.catalog, ...this.stock.lots().map((lot) => lot.ingredient)]),
    ];
    this.dialog
      .open<boolean>(EntryDialog, {
        data: { initial, names, original: id ? this.stock.original(id) : undefined },
        ariaLabelledBy: 'entry-title',
        width: '30rem',
        maxWidth: '100vw',
        panelClass: 'entry-sheet',
      })
      .closed.subscribe((saved) => {
        if (saved) {
          this.search.setValue('');
          this.filter.setValue('all');
          this.notice.set(id ? 'Lote atualizado.' : 'Entrada registrada.');
        }
      });
  }

  readonly stock = inject(Stock);

  readonly visibleLots = computed(() => {
    const query = this.query().trim().toLocaleLowerCase('pt-BR');
    const filter = this.selectedFilter();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.stock
      .lots()
      .filter((lot) => {
        if (lot.quantity <= 0) return false;

        const searchable = `${lot.ingredient} ${lot.brand} ${lot.lot}`.toLocaleLowerCase('pt-BR');
        const expiry = new Date(`${lot.expiresAt}T00:00:00`);
        const daysToExpiry = Math.ceil((expiry.getTime() - today.getTime()) / 86_400_000);
        const matchesExpiry =
          filter === 'all' ||
          (filter === 'soon' && daysToExpiry >= 0 && daysToExpiry <= 30) ||
          (filter === 'expired' && daysToExpiry < 0);

        return searchable.includes(query) && matchesExpiry;
      })
      .sort((a, b) => {
        const order = a.expiresAt.localeCompare(b.expiresAt);

        return this.sortDirection() === 'asc' ? order : -order;
      });
  });

  constructor() {
    this.search.valueChanges.subscribe((value) => this.query.set(value));
    this.filter.valueChanges.subscribe((value) => this.selectedFilter.set(value));
  }

  toggleSort(): void {
    this.sortDirection.update((direction) => (direction === 'asc' ? 'desc' : 'asc'));
  }

  expiryClass(date: string): string {
    const days = Math.ceil(
      (new Date(`${date}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000,
    );

    if (days < 0) return 'text-danger';

    if (days <= 30) return 'text-warning';

    return 'text-success';
  }
}
