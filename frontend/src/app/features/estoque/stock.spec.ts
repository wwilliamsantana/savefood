import { TestBed } from '@angular/core/testing';

import { Stock } from './stock';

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
    await stock.confirm('folha', amounts);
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
