import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EntryStore } from './entry-store';

export interface EntryDialogData {
  initial: string;
  names: string[];
}

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './entry-dialog.html',
  styles: [`
    :host { display:block; background:var(--surface); color:var(--text-primary); height:100dvh; overflow:auto; padding:clamp(1rem,4vw,2rem); }
    label { display:grid; gap:.35rem; font-size:.875rem; }
    input, select { min-width:0; width:100%; border:1px solid var(--border); border-radius:.75rem; padding:.7rem; background:var(--background); }
  `],
})
export class EntryDialog {
  readonly data = inject<EntryDialogData>(DIALOG_DATA);
  readonly dialog = inject(DialogRef<boolean>);
  private readonly store = inject(EntryStore);
  readonly error = signal('');
  readonly form = new FormGroup({
    ingredient: new FormControl(this.data.initial, { nonNullable:true, validators:Validators.required }),
    brand: new FormControl('', { nonNullable:true, validators:Validators.required }),
    lot: new FormControl('', { nonNullable:true, validators:Validators.required }),
    receivedOn: new FormControl(new Date().toLocaleDateString('sv-SE'), { nonNullable:true, validators:Validators.required }),
    expiresAt: new FormControl('', { nonNullable:true, validators:Validators.required }),
    packages: new FormControl(1, { nonNullable:true, validators:[Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)] }),
    packageSize: new FormControl<number|null>(null, [Validators.required, Validators.min(0.001)]),
    unit: new FormControl('kg', { nonNullable:true }),
    totalCost: new FormControl<number|null>(null, Validators.min(0)),
  });

  save(): void {
    const v = this.form.getRawValue();
    if (this.form.invalid || !v.ingredient.trim() || !v.brand.trim() || !v.lot.trim() || !v.packageSize) {
      this.error.set('Confira os campos obrigatórios e as quantidades informadas.');
      return;
    }
    const ingredient = this.data.names.find(name => name.localeCompare(v.ingredient.trim(), 'pt-BR', { sensitivity:'base' }) === 0) ?? v.ingredient.trim();
    try {
      this.store.add({ ...v, ingredient, brand:v.brand.trim(), lot:v.lot.trim(), packageSize:v.packageSize,
        quantity:Number((v.packages * v.packageSize).toFixed(3)), category:'Entrada', id:crypto.randomUUID() });
      this.dialog.close(true);
    } catch {
      this.error.set('Não foi possível salvar no navegador. Os dados continuam no formulário.');
    }
  }
}
