import { Injectable, signal } from '@angular/core';

export type HistoryKind = 'Entradas' | 'Retiradas' | 'Perdas';

@Injectable({ providedIn: 'root' })
export class HistoryVisibility {
  private readonly prefix = 'savefood.history.hidden.v1.';
  private readonly revision = signal(0);

  constructor() {
    window.addEventListener('storage', ({ key }) => {
      if (key === null || key.startsWith(this.prefix)) this.revision.update((value) => value + 1);
    });
  }

  visible<T extends { id: string }>(kind: HistoryKind, records: readonly T[]): T[] {
    this.revision();
    const hidden = this.read(kind);
    return records.filter((record) => !hidden.has(record.id));
  }

  async hide(kind: HistoryKind, ids: string[]): Promise<void> {
    const key = this.prefix + kind;
    const save = () => {
      const hidden = this.read(kind);
      for (const id of ids) hidden.add(id);
      localStorage.setItem(key, JSON.stringify([...hidden]));
      this.revision.update((value) => value + 1);
    };

    if (navigator.locks) await navigator.locks.request(key, save);
    else save();
  }

  private read(kind: HistoryKind): Set<string> {
    return new Set(JSON.parse(localStorage.getItem(this.prefix + kind) ?? '[]'));
  }
}
