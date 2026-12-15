import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../app.routes';
import { NotFoundPageComponent } from './not-found-page.component';

describe('NotFoundPageComponent', () => {
  it('renders for unknown routes and provides a link back home', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes)],
    }).compileComponents();

    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/this-page-does-not-exist', NotFoundPageComponent);

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('This page doesn’t exist.');
    expect(page.querySelector('app-fuzzy-text canvas')?.getAttribute('aria-label')).toBe('404');
    expect(page.querySelector('a[routerLink="/"]')).not.toBeNull();
  });
});
