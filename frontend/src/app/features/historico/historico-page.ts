import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyState } from '../../shared/ui/empty-state';

@Component({
  standalone: true,
  imports: [EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-8 text-4xl font-semibold tracking-tight">Histórico</h1>
    <app-empty-state
      title="Nenhuma movimentação registrada"
      description="As entradas, retiradas e perdas aparecerão aqui conforme forem registradas."
    />
  `,
})
export class HistoricoPage {}
