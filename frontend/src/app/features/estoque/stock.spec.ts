import { TestBed } from '@angular/core/testing';

import { Stock } from './stock';

it('registra avaria só no saldo livre e recupera a perda ao reabrir o estoque', async () => {
  const sheetKey = 'savefood.pick-sheets.v1';
  const lossKey = 'savefood.losses.v1';
  const stock = TestBed.inject(Stock);
  const lot = stock.lots().find((item) => item.id === 'lot-2515-a')!;
  const sheet = { id: 'a8f25150', lines: [{ lot, take: 5 }] };
  try {
    localStorage.setItem(sheetKey, JSON.stringify([sheet]));
    await expect(stock.recordLoss(lot, 4, '2020-01-01', 'Avaria')).rejects.toThrow('a8f25150');
    await stock.recordLoss(lot, 1.5, '2020-01-01', 'Avaria');
    TestBed.resetTestingModule();
    const restored = TestBed.inject(Stock);
    expect(restored.lots().find((item) => item.id === lot.id)?.quantity).toBe(1.5);
    expect(restored.losses()).toHaveLength(1);
    expect(restored.losses()[0]).toMatchObject({
      reason: 'Avaria',
      quantity: 1.5,
      lot: { id: lot.id },
    });
  } finally {
    localStorage.removeItem(sheetKey);
    localStorage.removeItem(lossKey);
  }
});

it('encerra a reserva de 12 kg com retirada de 11 kg uma única vez', async () => {
  const key = 'savefood.pick-sheets.v1';
  const stock = TestBed.inject(Stock);
  const lots = stock.lots().filter((lot) => lot.ingredient === 'Farinha de trigo');
  const lines = lots.map((lot, index) => ({
    lot: { ...lot, expiresAt: '2099-01-01' },
    take: index === 0 ? 8 : 4,
  }));
  const locks = Object.getOwnPropertyDescriptor(navigator, 'locks');
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: async (_key: string, run: () => void) => run(),
    },
  });

  try {
    localStorage.setItem(key, JSON.stringify([{ id: 'folha', issued: '2026-11-30', lines }]));
    const amounts = new Map([
      [lots[0].id, 8],
      [lots[1].id, 3],
    ]);
    await expect(stock.deleteConfirmed('folha')).rejects.toThrow('Confirme');
    await stock.confirm('folha', amounts);
    await stock.deleteConfirmed('folha');
    expect(stock.visibleSheets()).toHaveLength(0);
    expect(stock.sheets()[0].deletedAt).toBeTruthy();
    await expect(stock.confirm('folha', amounts)).rejects.toThrow('encerrada');
    await expect(stock.cancel('folha')).rejects.toThrow('encerrada');
    expect(
      stock
        .lots()
        .filter((lot) => lot.ingredient === 'Farinha de trigo')
        .map((lot) => lot.quantity),
    ).toEqual([0, 22]);
    expect(
      JSON.parse(localStorage.getItem(key)!)[0].lines.map(
        (line: { withdrawn: number }) => line.withdrawn,
      ),
    ).toEqual([8, 3]);
  } finally {
    localStorage.removeItem(key);

    if (locks) Object.defineProperty(navigator, 'locks', locks);
    else Reflect.deleteProperty(navigator, 'locks');
  }
});
