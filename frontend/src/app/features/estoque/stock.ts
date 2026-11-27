import { computed, inject, Injectable } from '@angular/core';
import { EntryStore } from './entry-store';

type Lot = {
  id: string;
  ingredient: string;
  category: string;
  brand: string;
  lot: string;
  expiresAt: string;
  quantity: number;
  unit: string; packageSize?: number;
};

const samples: Lot[] = [
    { id: 'lot-2515-a', ingredient: 'Farinha de trigo', category: 'Farinhas', brand: 'Dona Benta', lot: '2515', expiresAt: '2026-12-08', quantity: 8, unit: 'kg' },
    { id: 'lot-2515-b', ingredient: 'Farinha de trigo', category: 'Farinhas', brand: 'Anaconda', lot: 'A9031', expiresAt: '2027-01-16', quantity: 25, unit: 'kg' },
    { id: 'lot-4390', ingredient: 'Chocolate em gotas', category: 'Chocolates', brand: 'Sicao', lot: '4390', expiresAt: '2026-12-19', quantity: 6, unit: 'kg' },
    { id: 'lot-8802', ingredient: 'Fermento biológico seco', category: 'Fermentos', brand: 'Fleischmann', lot: '8802', expiresAt: '2027-03-12', quantity: 1.5, unit: 'kg' },
    { id: 'lot-2218', ingredient: 'Açúcar refinado', category: 'Açúcares', brand: 'União', lot: '2218', expiresAt: '2027-02-08', quantity: 15, unit: 'kg' },
  ];

@Injectable({ providedIn: 'root' })
export class Stock {
  private readonly store = inject(EntryStore);
  readonly lots = computed<Lot[]>(() => [...samples, ...this.store.entries()]);
}
