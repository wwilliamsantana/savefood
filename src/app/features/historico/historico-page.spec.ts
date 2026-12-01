import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { appConfig } from '../../app.config';
import { EntryStore } from '../estoque/entry-store';
import { HistoricoPage } from './historico-page';
import { Stock } from '../estoque/stock';

it('filtra as compras pelo mês e ano e permite voltar a todos os meses', async () => {
  const entries = signal(
    ['2025-11-30', '2026-11-01', '2026-12-01'].map((receivedOn) => ({
      id: receivedOn,
      receivedOn,
      ingredient: 'Farinha',
      quantity: 1,
      unit: 'kg',
      totalCost: null,
    })),
  );
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, { provide: EntryStore, useValue: { entries } }],
  });
  const fixture = TestBed.createComponent(HistoricoPage);
  await fixture.whenStable();
  const view: HTMLElement = fixture.nativeElement;
  const month = view.querySelectorAll('select')[1];
  expect([...month.options].map((option) => option.value)).toEqual([
    '',
    '2026-12',
    '2026-11',
    '2025-11',
  ]);
  month.value = '2026-11';
  month.dispatchEvent(new Event('change'));
  await fixture.whenStable();
  expect(view.querySelectorAll('li')).toHaveLength(1);
  expect(view.querySelector('li')?.textContent).toContain('01/11/2026');
  month.value = '';
  month.dispatchEvent(new Event('change'));
  await fixture.whenStable();
  expect(view.querySelectorAll('li')).toHaveLength(3);
});

it('mostra a saída parcial e a folha ao buscar um lote, mesmo sem entradas cadastradas', async () => {
  const lot = { id: 'b', ingredient: 'Farinha', brand: 'Anaconda', lot: 'A9031', unit: 'kg' };
  const sheets = signal([
    {
      id: '12345678-folha',
      confirmedAt: '2026-11-30T12:00:00Z',
      lines: [
        { lot, take: 4, withdrawn: 3 },
        { lot: { ...lot, id: 'a', lot: '2515' }, take: 8, withdrawn: 8 },
        { lot: { ...lot, id: 'c' }, take: 1, withdrawn: 0 },
      ],
    },
    { id: 'pendente', lines: [{ lot, take: 2 }] },
  ]);
  TestBed.configureTestingModule({
    providers: [
      ...appConfig.providers,
      { provide: Stock, useValue: { sheets } },
      { provide: EntryStore, useValue: { entries: signal([]) } },
    ],
  });
  const fixture = TestBed.createComponent(HistoricoPage);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  host.querySelectorAll('button')[1].click();
  await fixture.whenStable();
  expect(host.querySelectorAll('li')).toHaveLength(2);
  const search = host.querySelector('input')!;
  search.value = 'a9031';
  search.dispatchEvent(new Event('input'));
  await fixture.whenStable();
  expect(host.querySelectorAll('li')).toHaveLength(1);
  expect(host.querySelector('li')?.textContent).toContain('Retirado: 3 kg');
  expect(host.querySelector('li')?.textContent).toContain('Folha 12345678');
});
