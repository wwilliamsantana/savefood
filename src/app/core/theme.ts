import { computed, DestroyRef, DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';

const key = 'savefood.theme';
type Preference = 'system' | 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly document = inject(DOCUMENT);
  private readonly browser = this.document.defaultView;
  private readonly media = this.browser?.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly system = signal(this.media?.matches ? 'dark' : 'light');
  private readonly selection = signal<Preference>(this.readPreference());

  readonly preference = this.selection.asReadonly();
  readonly active = computed(() => {
    const preference = this.preference();

    return preference === 'system' ? this.system() : preference;
  });

  constructor() {
    const update = (event: MediaQueryListEvent) =>
      this.system.set(event.matches ? 'dark' : 'light');
    this.media?.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => this.media?.removeEventListener('change', update));
    effect(() => {
      this.document.documentElement.dataset['theme'] = this.active();
    });
  }

  setPreference(value: string): void {
    if (value !== 'system' && value !== 'light' && value !== 'dark') return;

    this.selection.set(value);

    try {
      this.browser?.localStorage.setItem(key, value);
    } catch {
      // The preference still applies for this session.
    }
  }

  private readPreference(): Preference {
    try {
      const value = this.browser?.localStorage.getItem(key);

      return value === 'light' || value === 'dark' ? value : 'system';
    } catch {
      return 'system';
    }
  }
}
