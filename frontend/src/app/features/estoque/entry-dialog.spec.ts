import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';

import { EntryDialog } from './entry-dialog';
import { Stock } from './stock';
import { EntryStore, StockEntry } from './entry-store';

describe('Salvar alterações', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  for (const sample of [true, false]) {
    it(
      'persiste a edição de ' + (sample ? 'um lote de exemplo' : 'uma entrada cadastrada'),
      async () => {
        const close = vi.fn();
        const entry: StockEntry = {
          id: 'entrada-1',
          brand: 'União',
          category: 'Entrada',
          ingredient: 'Açucar',
          lot: '2515',
          unit: 'kg',
          quantity: 5,
          expiresAt: '2027-05-01',
          totalCost: 10,
          packages: 1,
          packageSize: 5,
          receivedOn: '2026-11-30',
        };
        TestBed.configureTestingModule({
          providers: [
            { provide: DialogRef, useValue: { close } },
            {
              provide: DIALOG_DATA,
              useFactory: () => {
                TestBed.inject(EntryStore).add(entry);
                const original = TestBed.inject(Stock).original(sample ? 'lot-2515-a' : entry.id)!;

                return { original, initial: original.ingredient, names: [original.ingredient] };
              },
            },
          ],
        });
        const fixture = TestBed.createComponent(EntryDialog);
        await fixture.whenStable();
        const host: HTMLElement = fixture.nativeElement;
        const input = host.querySelector<HTMLInputElement>('[formControlName="ingredient"]')!;
        input.value = sample ? 'Farinha integral' : 'Açúcar';
        input.dispatchEvent(new Event('input'));
        host.querySelector<HTMLButtonElement>('form button:last-child.bg-accent')!.click();
        await vi.waitFor(() => expect(close).toHaveBeenCalledWith(true));
        const key = sample ? 'savefood.sample-edits.v1' : 'savefood.entries.v1';
        expect(localStorage.getItem(key)).toContain(input.value);
      },
    );
  }
});
