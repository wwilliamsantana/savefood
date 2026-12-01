import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { EmptyState } from '../../shared/ui/empty-state';
import type { PickSheet } from '../estoque/stock';

@Component({
  selector: 'app-withdrawals',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, EmptyState],
  template: `
    @if (rows().length) {
      <label class="grid max-w-sm gap-1 text-sm"
        >Buscar pelo número do lote
        <input
          #search
          type="search"
          [value]="query()"
          (input)="query.set(search.value)"
          class="rounded-xl border border-line bg-surface p-3"
        />
      </label>
      <ul class="mt-6 divide-y divide-line">
        @for (row of filtered(); track row.key) {
          <li class="flex flex-wrap items-start justify-between gap-4 py-5">
            <div>
              <p class="text-sm text-secondary">{{ row.date | date: 'dd/MM/yyyy HH:mm' }}</p>
              <h2 class="font-semibold">{{ row.lot.ingredient }}</h2>
              <p>{{ row.lot.brand }} · Lote {{ row.lot.lot }}</p>
            </div>
            <div>
              <p>Retirado: {{ row.quantity | number: '1.0-3' : 'pt-BR' }} {{ row.lot.unit }}</p>
              <p class="text-sm text-secondary">Folha {{ row.sheetId.slice(0, 8) }}</p>
            </div>
          </li>
        } @empty {
          <li>
            <app-empty-state
              title="Nenhuma retirada para este lote"
              description="Confira o número ou limpe a busca."
            >
              <button type="button" (click)="query.set('')" class="px-3 py-2 text-accent">
                Limpar busca
              </button>
            </app-empty-state>
          </li>
        }
      </ul>
    } @else {
      <app-empty-state
        title="Nenhuma retirada registrada"
        description="As quantidades retiradas aparecem aqui após a confirmação na folha de separação."
      />
    }
  `,
})
export class Withdrawals {
  readonly sheets = input.required<PickSheet[]>();
  protected readonly query = signal('');
  protected readonly rows = computed(() =>
    this.sheets()
      .flatMap((sheet) => {
        const date = sheet.confirmedAt;

        if (!date) return [];

        return sheet.lines.flatMap(({ lot, withdrawn }) =>
          withdrawn !== undefined && withdrawn > 0
            ? [{ key: sheet.id + '/' + lot.id, sheetId: sheet.id, date, lot, quantity: withdrawn }]
            : [],
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date)),
  );

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();

    return this.rows().filter((row) => row.lot.lot.toLowerCase().includes(query));
  });
}
