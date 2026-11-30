import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EmptyState } from '../../shared/ui/empty-state';
import { EntryStore } from '../estoque/entry-store';
import { Withdrawals } from './withdrawals';
import { Stock } from '../estoque/stock';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, DecimalPipe, EmptyState, RouterLink, Withdrawals],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-6 text-4xl font-semibold tracking-tight">Histórico</h1>
    <div role="group" aria-label="Tipo de movimentação" class="mb-6 flex gap-2">
      @for (kind of kinds; track kind) {
        <button
          type="button"
          [attr.aria-pressed]="active() === kind"
          (click)="active.set(kind)"
          class="rounded-xl border border-line px-4 py-2 hover:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
        >
          {{ kind }}
        </button>
      }
    </div>
    @if (active() === 'Perdas') {
      <ul class="divide-y divide-line">
        @for (loss of stock.losses(); track loss.id) {
          <li class="grid gap-1 py-4">
            <strong
              >{{ loss.lot.ingredient }} · {{ loss.quantity | number: '1.0-3' : 'pt-BR' }}
              {{ loss.lot.unit }}</strong
            >
            <p>
              {{ loss.lot.brand }} · Lote {{ loss.lot.lot }} · {{ loss.date | date: 'dd/MM/yyyy' }}
            </p>
            <p class="text-secondary">{{ loss.reason }}</p>
          </li>
        } @empty {
          <li>
            <app-empty-state
              title="Nenhuma perda registrada"
              description="As perdas registradas no estoque aparecerão aqui."
            />
          </li>
        }
      </ul>
    } @else if (active() === 'Retiradas') {
      <app-withdrawals />
    } @else if (entries().length) {
      <div class="flex flex-wrap gap-4">
        <label class="grid gap-1 text-sm"
          >Ingrediente
          <select
            #ingredient
            class="rounded-xl border border-line bg-surface p-3"
            [value]="selected()"
            (change)="selected.set(ingredient.value)"
          >
            <option value="">Todos os ingredientes</option>
            @for (name of names(); track name) {
              <option [value]="name">{{ name }}</option>
            }
          </select>
        </label>
        <label class="grid gap-1 text-sm"
          >Mês da compra
          <select
            #month
            class="rounded-xl border border-line bg-surface p-3 "
            [value]="period()"
            (change)="period.set(month.value)"
          >
            <option value="">Todos os meses</option>
            @for (key of months(); track key) {
              <option class="capitalize" [value]="key">
                {{ key + '-01' | date: 'MMMM/yyyy' : undefined : 'pt-BR' }}
              </option>
            }
          </select>
        </label>
      </div>
      <ul class="mt-6 divide-y divide-line">
        @for (entry of filtered(); track entry.id) {
          <li class="flex flex-wrap items-start justify-between gap-4 border-line py-5">
            <div>
              <p class="text-sm text-secondary">{{ entry.receivedOn | date: 'dd/MM/yyyy' }}</p>
              <h2 class="mt-1 font-semibold">{{ entry.ingredient }}</h2>
              <p class="text-sm text-secondary">{{ entry.brand }} · Lote {{ entry.lot }}</p>
            </div>
            <div>
              <p>{{ entry.quantity | number: '1.0-3' : 'pt-BR' }} {{ entry.unit }}</p>
              @if (entry.totalCost !== null) {
                <p>
                  {{ entry.totalCost | currency: 'BRL' : 'symbol' : '1.2-2' : 'pt-BR' }} no total
                </p>
                <p class="text-sm text-secondary">
                  {{
                    entry.totalCost / entry.quantity
                      | currency: 'BRL' : 'symbol' : '1.2-4' : 'pt-BR'
                  }}
                  por {{ entry.unit }}
                </p>
              } @else {
                <p class="text-sm text-secondary">Sem valor informado</p>
              }
            </div>
          </li>
        } @empty {
          <li>
            <app-empty-state
              title="Nenhuma entrada neste filtro"
              description="Consulte outro mês ou ingrediente."
            >
              <button
                type="button"
                (click)="selected.set(''); period.set('')"
                class="rounded-xl px-3 py-2 text-accent hover:bg-canvas"
              >
                Limpar filtros
              </button>
            </app-empty-state>
          </li>
        }
      </ul>
    } @else {
      <app-empty-state
        title="Nenhuma entrada registrada"
        description="Registre uma compra no estoque para acompanhar os custos."
      >
        <a routerLink="/estoque" class="rounded-xl px-3 py-2 text-accent hover:bg-canvas"
          >Abrir estoque</a
        >
      </app-empty-state>
    }
  `,
})
export class HistoricoPage {
  protected readonly stock = inject(Stock);
  protected readonly kinds = ['Entradas', 'Retiradas', 'Perdas'] as const;
  protected readonly active = signal<(typeof this.kinds)[number]>('Entradas');
  protected readonly entries = inject(EntryStore).entries;
  protected readonly selected = signal('');
  protected readonly period = signal('');
  protected readonly months = computed(() =>
    [...new Set(this.entries().map((entry) => entry.receivedOn.slice(0, 7)))].sort().reverse(),
  );
  protected readonly names = computed(() =>
    [...new Set(this.entries().map((entry) => entry.ingredient))].sort((a, b) =>
      a.localeCompare(b, 'pt-BR'),
    ),
  );
  protected readonly filtered = computed(() =>
    this.entries()
      .filter(
        (entry) =>
          (!this.selected() || entry.ingredient === this.selected()) &&
          entry.receivedOn.startsWith(this.period()),
      )
      .sort((a, b) => b.receivedOn.localeCompare(a.receivedOn)),
  );
}
