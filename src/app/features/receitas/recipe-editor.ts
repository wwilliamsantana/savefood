import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  compatible,
  recipeUnitNames,
  costs,
  decimal,
  Ingredient,
  ingredientCost,
  money,
  Recipe,
  RecipeUnit,
  Unit,
  unitNames,
} from './recipe-cost';
import { RecipeStore } from './recipe-store';

const requiredText: ValidatorFn = (field) => (field.value.trim() ? null : { required: true });
const positive: ValidatorFn = (field) => (decimal(field.value) ? null : { quantity: true });
const priceField: ValidatorFn = (field) =>
  /^\d+(?:[.,]\d{1,2})?$/.test(field.value) ? null : { price: true };

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './recipe-editor.html',
  styles: [
    `
      :host {
        display: block;
        background: var(--surface);
        border-radius: 16px;
        max-height: 90dvh;
        overflow: auto;
        padding: clamp(16px, 3vw, 32px);
      }
      label {
        display: grid;
        align-content: start;
        gap: 4px;
        min-width: 0;
        font-size: 0.875rem;
      }
      input,
      select,
      textarea {
        width: 100%;
        min-width: 0;
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 8px;
        background: var(--background);
        color: var(--text-primary);
      }
      small {
        color: var(--danger);
      }
      fieldset {
        min-width: 0;
      }
    `,
  ],
})
export class RecipeEditor {
  readonly original = inject<Recipe | null>(DIALOG_DATA);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly store = inject(RecipeStore);
  private readonly dialog = inject(DialogRef<boolean>);
  readonly suggestions = computed(() => {
    const names = this.store
      .recipes()
      .flatMap((recipe) => recipe.ingredients.map((item) => item.name.trim()));
    return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  });
  readonly units = unitNames;
  readonly recipeUnits = recipeUnitNames;
  readonly compatible = compatible;
  readonly money = money;
  readonly ingredientCost = ingredientCost;
  readonly saving = signal(false);
  readonly error = signal('');

  private row(item?: Ingredient) {
    return this.fb.group({
      name: [item?.name ?? '', requiredText],
      purchased: [item?.purchased ?? '', positive],
      purchaseUnit: this.fb.control<Unit>(item?.purchaseUnit ?? 'kg'),
      price: [item?.price ?? '', priceField],
      used: [item?.used ?? '', positive],
      useUnit: this.fb.control<RecipeUnit>(item?.useUnit ?? 'g'),
    });
  }

  readonly rows = this.fb.array(
    this.original?.ingredients.map((item) => this.row(item)) ?? [this.row()],
  );
  readonly form = this.fb.group({
    name: [this.original?.name ?? '', requiredText],
    description: [this.original?.description ?? ''],
    servings: [this.original?.servings ?? '', positive],
    yieldUnit: [this.original?.yieldUnit ?? 'porções', requiredText],
    ingredients: this.rows,
  });

  private readonly changes = toSignal(this.form.valueChanges);
  readonly summary = computed(() => {
    this.changes();
    return costs(this.form.getRawValue());
  });

  invalid(control: AbstractControl) {
    return control.invalid && control.touched;
  }

  adjustUnit(index: number) {
    const row = this.rows.at(index).controls;
    if (!compatible(row.purchaseUnit.value).includes(row.useUnit.value))
      row.useUnit.setValue(row.purchaseUnit.value);
  }

  formatPrice(index: number) {
    const field = this.rows.at(index).controls.price;
    if (!field.valid) return;
    const [whole, cents = ''] = field.value.split(/[.,]/);
    field.setValue(BigInt(whole).toString() + ',' + cents.padEnd(2, '0'));
  }

  add() {
    this.rows.push(this.row());
  }
  cancel() {
    this.dialog.close(false);
  }

  async save() {
    this.form.markAllAsTouched();
    if (this.saving() || this.form.invalid || !this.rows.length) return;
    this.saving.set(true);
    try {
      await this.store.save(this.form.getRawValue(), this.original ?? undefined);
      this.dialog.close(true);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Falha ao salvar a receita.');
    } finally {
      this.saving.set(false);
    }
  }
}
