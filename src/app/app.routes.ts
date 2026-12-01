import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'estoque', pathMatch: 'full' },
  {
    path: 'estoque',
    title: 'Estoque · SaveFood',
    loadComponent: () => import('./features/estoque/estoque-page').then((page) => page.EstoquePage),
  },
  {
    path: 'separacao',
    title: 'Separação · SaveFood',
    loadComponent: () =>
      import('./features/separacao/separacao-page').then((page) => page.SeparacaoPage),
  },
  {
    path: 'historico',
    title: 'Histórico · SaveFood',
    loadComponent: () =>
      import('./features/historico/historico-page').then((page) => page.HistoricoPage),
  },
  {
    path: 'receitas',
    title: 'Receitas · SaveFood',
    loadComponent: () =>
      import('./features/receitas/receitas-page').then((page) => page.ReceitasPage),
  },
  { path: '**', redirectTo: 'estoque' },
];
