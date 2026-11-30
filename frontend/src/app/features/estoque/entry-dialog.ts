import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { EntryStore, StockEntry } from './entry-store';
import { Lot, Stock } from './stock';

export interface EntryDialogData {
  initial: string;
  names: string[];
  original?: Lot | StockEntry;
}

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './entry-dialog.html',
  styles: [
    `
      :host {
        display: block;
        background: var(--surface);
        color: var(--text-primary);
        height: 100dvh;
        overflow: auto;
        padding: clamp(1rem, 4vw, 2rem);
      }
      label {
        display: grid;
        gap: 0.35rem;
        font-size: 0.875rem;
      }
      input,
      select {
        min-width: 0;
        width: 100%;
        border: 1px solid var(--border);
        border-radius: 0.75rem;
        padding: 0.7rem;
        background: var(--background);
      }
    `,
  ],
})
export class EntryDialog {
  readonly data = inject<EntryDialogData>(DIALOG_DATA);
  readonly dialog = inject(DialogRef<boolean>);
  private readonly store = inject(EntryStore);
  private readonly stock = inject(Stock);
  readonly sample = !!this.data.original && !('receivedOn' in this.data.original);
  readonly error = signal('');
  readonly form = new FormGroup({
    ingredient: new FormControl(this.data.initial, {
      nonNullable: true,
      validators: Validators.required,
    }),
    brand: new FormControl('', { nonNullable: true, validators: Validators.required }),
    lot: new FormControl('', { nonNullable: true, validators: Validators.required }),
    receivedOn: new FormControl(new Date().toLocaleDateString('sv-SE'), {
      nonNullable: true,
      validators: Validators.required,
    }),
    expiresAt: new FormControl('', { nonNullable: true, validators: Validators.required }),
    packages: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
    }),
    packageSize: new FormControl<number | null>(null, [Validators.required, Validators.min(0.001)]),
    unit: new FormControl('kg', { nonNullable: true }),
    totalCost: new FormControl<number | null>(null, Validators.min(0)),
  });

  constructor() {
    const original = this.data.original;

    if (original) {
      this.form.patchValue(original);

      if (this.sample) this.form.controls.packageSize.setValue(original.quantity);
    }
  }

  async save(): Promise<void> {
    const v = this.form.getRawValue();

    if (
      this.form.invalid ||
      !v.ingredient.trim() ||
      !v.brand.trim() ||
      !v.lot.trim() ||
      !v.packageSize
    ) {
      this.error.set('Confira os campos obrigatórios e as quantidades informadas.');

      return;
    }

    const typedName = v.ingredient.trim();
    const ingredient = this.data.original
      ? typedName
      : (this.data.names.find(
          (name) => name.localeCompare(typedName, 'pt-BR', { sensitivity: 'base' }) === 0,
        ) ?? typedName);

    try {
      const original = this.data.original;
      const entry = {
        ...v,
        ingredient,
        brand: v.brand.trim(),
        lot: v.lot.trim(),
        packageSize: v.packageSize,
        quantity: Number((v.packages * v.packageSize).toFixed(3)),
        category: original?.category ?? 'Entrada',
        id: original?.id ?? crypto.randomUUID(),
      };

      if (original) {
        await this.stock.edit(
          original,
          this.sample
            ? {
                ...original,
                ingredient,
                brand: entry.brand,
                lot: entry.lot,
                quantity: entry.quantity,
                unit: v.unit,
                expiresAt: v.expiresAt,
              }
            : entry,
        );
      } else {
        this.store.add(entry);
      }

      this.dialog.close(true);
    } catch (error) {
      this.error.set(
        error instanceof Error && !(error instanceof DOMException)
          ? error.message
          : 'Não foi possível salvar no navegador. Os dados continuam no formulário.',
      );
    }
  }
}
