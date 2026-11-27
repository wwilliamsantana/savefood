import { ChangeDetectionStrategy, Component } from '@angular/core';
import { EmptyState } from '../../shared/ui/empty-state';

@Component({
  standalone: true,
  imports: [EmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-8 text-4xl font-semibold tracking-tight">Separação</h1>
    <app-empty-state
      title="Nenhuma separação emitida"
      description="As folhas emitidas aparecerão aqui para conferência e confirmação da retirada."
    />
  `,
})
export class SeparacaoPage {}
