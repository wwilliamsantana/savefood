import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="space-y-4 rounded-2xl border border-line bg-surface p-6 motion-safe:animate-pulse"
      aria-hidden="true"
    >
      <div class="h-4 w-2/5 rounded bg-line"></div>
      <div class="h-4 w-3/5 rounded bg-line"></div>
      <div class="h-4 w-1/2 rounded bg-line"></div>
    </div>
    <span class="sr-only" role="status">Carregando…</span>
  `,
})
export class Skeleton {}
