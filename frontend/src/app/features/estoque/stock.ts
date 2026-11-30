import { computed, inject, Injectable, signal } from '@angular/core';

import { EntryStore, StockEntry } from './entry-store';

export type Lot = {
  id: string;
  ingredient: string;
  category: string;
  brand: string;
  lot: string;
  expiresAt: string;
  quantity: number;
  unit: string;
  packageSize?: number;
};

const samples: Lot[] = [
  {
    id: 'lot-2515-a',
    ingredient: 'Farinha de trigo',
    category: 'Farinhas',
    brand: 'Dona Benta',
    lot: '2515',
    expiresAt: '2026-12-08',
    quantity: 8,
    unit: 'kg',
  },
  {
    id: 'lot-2515-b',
    ingredient: 'Farinha de trigo',
    category: 'Farinhas',
    brand: 'Anaconda',
    lot: 'A9031',
    expiresAt: '2027-01-16',
    quantity: 25,
    unit: 'kg',
  },
  {
    id: 'lot-4390',
    ingredient: 'Chocolate em gotas',
    category: 'Chocolates',
    brand: 'Sicao',
    lot: '4390',
    expiresAt: '2026-12-19',
    quantity: 6,
    unit: 'kg',
  },
  {
    id: 'lot-8802',
    ingredient: 'Fermento biológico seco',
    category: 'Fermentos',
    brand: 'Fleischmann',
    lot: '8802',
    expiresAt: '2027-03-12',
    quantity: 1.5,
    unit: 'kg',
  },
  {
    id: 'lot-2218',
    ingredient: 'Açúcar refinado',
    category: 'Açúcares',
    brand: 'União',
    lot: '2218',
    expiresAt: '2027-02-08',
    quantity: 15,
    unit: 'kg',
  },
];

export type PickLine = { lot: Lot; take: number; withdrawn?: number };
export interface PickSheet {
  id: string;
  issued: string;
  confirmedAt?: string;
  deletedAt?: string;
  lines: PickLine[];
}

@Injectable({ providedIn: 'root' })
export class Stock {
  private readonly lossKey = 'savefood.losses.v1';
  private readonly lossRecords = signal(this.readLosses());
  readonly losses = this.lossRecords.asReadonly();

  private readLosses(): StockLoss[] {
    return JSON.parse(localStorage.getItem(this.lossKey) ?? '[]');
  }

  async recordLoss(lot: Lot, quantity: number, date: string, reason: string): Promise<void> {
    const save = () => {
      this.store.refresh();
      this.edits.set(this.readEdits());
      const losses = this.readLosses();
      this.lossRecords.set(losses);
      const sheets = this.readSheets();
      const current = this.available(sheets).find((item) => item.id === lot.id);
      if (
        !current ||
        current.unit !== lot.unit ||
        current.lot !== lot.lot ||
        current.ingredient !== lot.ingredient ||
        current.brand !== lot.brand
      )
        throw new Error('O lote mudou. Reabra o registro de perda.');
      if (!Number.isFinite(quantity) || quantity <= 0 || Number(quantity.toFixed(3)) !== quantity)
        throw new Error('Informe uma quantidade positiva com até três casas decimais.');
      if (!date || date > new Date().toLocaleDateString('sv-SE') || !reason.trim())
        throw new Error('Confira a data e o motivo da perda.');
      if (quantity > current.quantity) {
        const ids = sheets
          .filter(
            (sheet) => !sheet.confirmedAt && sheet.lines.some((line) => line.lot.id === lot.id),
          )
          .map((sheet) => sheet.id.slice(0, 8));
        throw new Error(
          'Quantidade acima do saldo disponível.' +
            (ids.length ? ' Confira as reservas nas folhas: ' + ids.join(', ') : ''),
        );
      }

      const next = [
        { id: crypto.randomUUID(), lot: current, quantity, date, reason: reason.trim() },
        ...losses,
      ];
      localStorage.setItem(this.lossKey, JSON.stringify(next));
      this.lossRecords.set(next);
    };

    if (navigator.locks) await navigator.locks.request(this.key, save);
    else save();
  }
  private readonly editsKey = 'savefood.sample-edits.v1';
  private readonly edits = signal(this.readEdits());

  private readEdits(): Record<string, Lot> {
    return JSON.parse(localStorage.getItem(this.editsKey) ?? '{}');
  }

  private readonly store = inject(EntryStore);
  private readonly key = 'savefood.pick-sheets.v1';
  private readonly saved = signal(this.readSheets());
  readonly sheets = this.saved.asReadonly();
  readonly visibleSheets = computed(() => this.sheets().filter((sheet) => !sheet.deletedAt));
  readonly lots = computed(() => this.available(this.saved()));

  constructor() {
    window.addEventListener('storage', (event) => {
      if (event.key === this.lossKey || event.key === null) this.lossRecords.set(this.readLosses());
      this.store.refresh();
      this.edits.set(this.readEdits());

      if (event.key === this.key || event.key === null) this.saved.set(this.readSheets());
    });
  }

  private readSheets(): PickSheet[] {
    return JSON.parse(localStorage.getItem(this.key) ?? '[]');
  }

  private available(sheets: PickSheet[]): Lot[] {
    const reserved = new Map<string, number>();
    for (const loss of this.lossRecords()) {
      reserved.set(
        loss.lot.id,
        (reserved.get(loss.lot.id) ?? 0) + Math.round(loss.quantity * 1000),
      );
    }

    for (const sheet of sheets) {
      for (const { lot, take, withdrawn } of sheet.lines) {
        reserved.set(lot.id, (reserved.get(lot.id) ?? 0) + Math.round((withdrawn ?? take) * 1000));
      }
    }

    return [
      ...samples.map((sample) => this.edits()[sample.id] ?? sample),
      ...this.store.entries(),
    ].map((lot) => ({
      ...lot,
      quantity: (Math.round(lot.quantity * 1000) - (reserved.get(lot.id) ?? 0)) / 1000,
    }));
  }

  original(id: string): Lot | StockEntry | undefined {
    return (
      this.store.entries().find((entry) => entry.id === id) ??
      this.edits()[id] ??
      samples.find((sample) => sample.id === id)
    );
  }

  async edit(original: Lot, updated: Lot): Promise<void> {
    const save = () => {
      this.store.refresh();
      this.edits.set(this.readEdits());
      const current = this.original(original.id);
      const losses = this.readLosses().filter((loss) => loss.lot.id === original.id);
      const lost = losses.reduce((sum, loss) => sum + Math.round(loss.quantity * 1000), 0);
      if (lost && updated.unit !== original.unit)
        throw new Error('Este lote possui perdas registradas nesta unidade.');

      if (JSON.stringify(current) !== JSON.stringify(original)) {
        throw new Error('O lote mudou em outra aba. Feche o painel e abra novamente.');
      }

      const reserved = this.readSheets()
        .flatMap((sheet) => sheet.lines)
        .filter((line) => line.lot.id === original.id);

      if (
        updated.quantity <
        reserved.reduce(
          (sum, line) => sum + Math.round((line.withdrawn ?? line.take) * 1000),
          lost,
        ) /
          1000
      ) {
        throw new Error('A quantidade precisa cobrir as perdas, retiradas e reservas deste lote.');
      }

      if (
        reserved.some((line) => line.withdrawn === undefined) &&
        ['ingredient', 'brand', 'lot', 'expiresAt', 'unit', 'packageSize'].some(
          (key) => updated[key as keyof Lot] !== original[key as keyof Lot],
        )
      ) {
        throw new Error(
          'Existe uma reserva para este lote. Preserve a identificação e a quantidade reservada ou cancele a reserva antes de editar.',
        );
      }

      if (current && 'receivedOn' in current) {
        this.store.update({ ...current, ...updated });
      } else {
        const edits = { ...this.edits(), [updated.id]: updated };
        localStorage.setItem(this.editsKey, JSON.stringify(edits));
        this.edits.set(edits);
      }
    };

    if (navigator.locks) {
      await navigator.locks.request(this.key, save);
    } else {
      save();
    }
  }

  async issue(lines: PickLine[]): Promise<string> {
    return navigator.locks.request(this.key, () => {
      const sheets = this.readSheets();
      this.store.refresh();
      this.edits.set(this.readEdits());
      this.saved.set(sheets);
      this.lossRecords.set(this.readLosses());
      const available = this.available(sheets);
      const today = new Date().toLocaleDateString('sv-SE');

      for (const { lot, take } of lines) {
        const current = available.find((item) => item.id === lot.id);

        if (
          !current ||
          current.expiresAt !== lot.expiresAt ||
          current.ingredient !== lot.ingredient ||
          current.brand !== lot.brand ||
          current.lot !== lot.lot ||
          current.unit !== lot.unit ||
          current.packageSize !== lot.packageSize ||
          current.expiresAt < today ||
          take <= 0 ||
          take > current.quantity
        ) {
          throw new Error('O saldo ou a validade mudou. Confira a sugestão atualizada.');
        }
      }

      const sheet = { id: crypto.randomUUID(), issued: new Date().toISOString(), lines };
      this.persist([sheet, ...sheets]);

      return sheet.id;
    });
  }

  async deleteConfirmed(id: string): Promise<void> {
    await navigator.locks.request(this.key, () => {
      const sheets = this.readSheets();
      const sheet = sheets.find((item) => item.id === id);

      if (!sheet?.confirmedAt) throw new Error('Confirme a retirada antes de excluir a folha.');
      if (sheet.deletedAt) return;

      this.persist(
        sheets.map((item) =>
          item.id === id ? { ...item, deletedAt: new Date().toISOString() } : item,
        ),
      );
    });
  }

  async cancel(id: string): Promise<void> {
    await navigator.locks.request(this.key, () => {
      const sheets = this.readSheets();

      if (sheets.find((sheet) => sheet.id === id)?.confirmedAt)
        throw new Error('Folha já encerrada.');

      this.persist(sheets.filter((sheet) => sheet.id !== id));
    });
  }

  async confirm(id: string, amounts: ReadonlyMap<string, number>): Promise<void> {
    await navigator.locks.request(this.key, () => {
      const sheets = this.readSheets();
      const sheet = sheets.find((item) => item.id === id);

      if (!sheet || sheet.confirmedAt) throw new Error('Esta reserva já foi encerrada.');

      const today = new Date().toLocaleDateString('sv-SE');
      const lines = sheet.lines.map((line) => {
        const withdrawn = amounts.get(line.lot.id);

        if (
          withdrawn === undefined ||
          !Number.isFinite(withdrawn) ||
          withdrawn < 0 ||
          withdrawn > line.take ||
          Number(withdrawn.toFixed(3)) !== withdrawn
        ) {
          throw new Error(
            'Informe uma quantidade entre zero e a reserva de cada lote, com até três casas decimais.',
          );
        }

        if (withdrawn > 0 && line.lot.expiresAt < today)
          throw new Error('Lote vencido. Informe zero para liberar a reserva desse lote.');

        return { ...line, withdrawn };
      });
      const confirmed = { ...sheet, lines, confirmedAt: new Date().toISOString() };
      this.persist(sheets.map((item) => (item.id === id ? confirmed : item)));
    });
  }

  private persist(sheets: PickSheet[]): void {
    localStorage.setItem(this.key, JSON.stringify(sheets));
    this.saved.set(sheets);
  }
}

interface StockLoss {
  id: string;
  lot: Lot;
  quantity: number;
  date: string;
  reason: string;
}
