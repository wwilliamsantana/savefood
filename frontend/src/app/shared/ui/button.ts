import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'button[appButton]',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    '[class]':
      'variant() === "primary" ? "border-accent bg-accent text-on-accent enabled:hover:opacity-90" : "border-line bg-surface text-ink enabled:hover:bg-canvas"',
  },
  template: '<ng-content />',
})
export class Button {
  readonly variant = input<'primary' | 'secondary'>('primary');
}
