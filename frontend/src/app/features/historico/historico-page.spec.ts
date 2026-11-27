import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { appConfig } from '../../app.config';
import { EntryStore } from '../estoque/entry-store';
import { HistoricoPage } from './historico-page';

it('filtra as compras pelo mês e ano e permite voltar a todos os meses', async () => {
  const entries = signal(['2025-11-30', '2026-11-01', '2026-12-01'].map(receivedOn => ({
    id: receivedOn, receivedOn, ingredient: 'Farinha', quantity: 1, unit: 'kg', totalCost: null,
  })));
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, { provide: EntryStore, useValue: { entries } }],
  });
  const fixture = TestBed.createComponent(HistoricoPage);
  await fixture.whenStable();
  const view: HTMLElement = fixture.nativeElement;
  const month = view.querySelectorAll('select')[1];
  expect([...month.options].map(option => option.value)).toEqual(['', '2026-12', '2026-11', '2025-11']);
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
