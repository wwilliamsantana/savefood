import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Lot, Stock } from './stock';

@Component({
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="grid gap-4 rounded-2xl bg-surface p-6 text-ink">
      <h2 id="loss-title" class="text-xl font-semibold">Registrar perda</h2>
      <p>{{ lot.ingredient }} · {{ lot.brand }} · Lote {{ lot.lot }}</p>
      <p>Disponível: {{ lot.quantity.toLocaleString('pt-BR') }} {{ lot.unit }}</p>
      <form [formGroup]="form" (ngSubmit)="save()" ngNativeValidate class="grid gap-4">
        <label class="grid gap-1"
          >Quantidade perdida ({{ lot.unit }})
          <input
            class="rounded-xl border border-line bg-canvas p-2"
            formControlName="quantity"
            type="number"
            min="0.001"
            step="0.001"
            required
          />
        </label>
        <label class="grid gap-1"
          >Data da perda
          <input
            class="rounded-xl border border-line bg-canvas p-2"
            formControlName="date"
            type="date"
            [max]="today"
            required
          />
        </label>
        <label class="grid gap-1"
          >Motivo
          <input
            class="rounded-xl border border-line bg-canvas p-2"
            formControlName="reason"
            placeholder="Ex.: avaria na embalagem"
            required
          />
        </label>
        @if (error()) {
          <p role="alert" class="text-danger">{{ error() }}</p>
        }
        <div class="flex justify-end gap-3">
          <button type="button" (click)="dialog.close()">Cancelar</button>
          <button class="rounded-xl bg-accent px-4 py-2 text-on-accent" [disabled]="busy()">
            Registrar perda
          </button>
        </div>
      </form>
    </section>
  `,
})
export class LossDialog {
  protected readonly lot = inject<Lot>(DIALOG_DATA);
  protected readonly dialog = inject(DialogRef<boolean>);
  private readonly stock = inject(Stock);
  protected readonly today = new Date().toLocaleDateString('sv-SE');
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = new FormGroup({
    quantity: new FormControl<number | null>(null, Validators.required),
    date: new FormControl(this.today, { nonNullable: true }),
    reason: new FormControl('', { nonNullable: true }),
  });

  async save(): Promise<void> {
    const { quantity, date, reason } = this.form.getRawValue();
    if (this.busy() || quantity === null) return;
    this.busy.set(true);
    try {
      await this.stock.recordLoss(this.lot, quantity, date, reason);
      this.dialog.close(true);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Falha ao registrar perda.');
    } finally {
      this.busy.set(false);
    }
  }
}
