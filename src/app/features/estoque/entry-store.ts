import { Injectable, signal } from '@angular/core';

export interface StockEntry {
  id: string;
  deletedAt?: string;
  ingredient: string;
  category: string;
  brand: string;
  lot: string;
  expiresAt: string;
  quantity: number;
  unit: string;
  packageSize: number;
  packages: number;
  receivedOn: string;
  totalCost: number | null;
}

@Injectable({ providedIn: 'root' })
export class EntryStore {
  private readonly key = 'savefood.entries.v1';
  private readonly records = signal(this.read());
  readonly entries = this.records.asReadonly();

  private read(): StockEntry[] {
    const raw = localStorage.getItem(this.key);

    return raw ? JSON.parse(raw) : [];
  }

  add(entry: StockEntry): void {
    const next = [...this.read(), entry];
    localStorage.setItem(this.key, JSON.stringify(next));
    this.records.set(next);
  }

  refresh(): void {
    this.records.set(this.read());
  }

  update(entry: StockEntry): void {
    const next = this.read().map((current) => (current.id === entry.id ? entry : current));
    localStorage.setItem(this.key, JSON.stringify(next));
    this.records.set(next);
  }
}
