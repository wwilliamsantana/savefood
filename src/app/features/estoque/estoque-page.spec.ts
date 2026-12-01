import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';

import { appConfig } from '../../app.config';
import { EstoquePage } from './estoque-page';

it('exibe todos os lotes e sugestões ao abrir o estoque', async () => {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const harness = await RouterTestingHarness.create();
  const page = await harness.navigateByUrl('/estoque', EstoquePage);
  const view = harness.routeNativeElement!;
  const names = Array.from(view.querySelectorAll('li div p:first-child'), (p) =>
    p.textContent.trim(),
  );
  const suggestions = Array.from(view.querySelectorAll('section section button'), (b) =>
    b.textContent.trim(),
  );
  expect(names).toEqual(page.visibleLots().map((lot) => lot.ingredient));
  expect(suggestions).toEqual(page.catalog);
  expect(view.textContent).toContain('08/12/2026');
});
