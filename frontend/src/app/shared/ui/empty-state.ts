import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-2xl border border-line bg-surface px-6 py-12 text-center">
      <h2 class="font-semibold tracking-tight">{{ title() }}</h2>
      <p class="mx-auto mt-2 max-w-sm text-sm text-secondary">{{ description() }}</p>
      <div class="mt-4 empty:hidden"><ng-content /></div>
    </div>
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
