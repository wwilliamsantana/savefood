import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { Theme } from './core/theme';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
})
export class App {
  protected readonly theme = inject(Theme);
  protected readonly links = [
    { path: '/estoque', label: 'Estoque' },
    { path: '/separacao', label: 'Separação' },
    { path: '/receitas', label: 'Receitas' },
    { path: '/historico', label: 'Histórico' },
  ];
}
