import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyState } from '../../shared/ui/empty-state';

@Component({
  standalone: true,
  imports: [EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-8 text-4xl font-semibold tracking-tight">Estoque</h1>
    <app-empty-state
      title="Nenhum lote cadastrado"
      description="Os ingredientes, saldos e validades aparecerão aqui após o registro das entradas."
    />
  `,
})
export class EstoquePage {}
