import { TestBed } from '@angular/core/testing';
import { ToolsSectionComponent } from './tools-section.component';

describe('ToolsSectionComponent', () => {
  it('shows the full stack once to assistive technology and hides visual duplicates', async () => {
    await TestBed.configureTestingModule({
      imports: [ToolsSectionComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ToolsSectionComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const stack = element.querySelector('[role="list"][aria-label="Technology stack"]');
    const items = Array.from(stack?.querySelectorAll('[role="listitem"]') ?? []);
    const names = items.map((item) => item.querySelector('.tech-stack__name')?.textContent?.trim());

    expect(items).toHaveLength(17);
    expect(names).toContain('Angular');
    expect(names).toContain('AWS');
    expect(names).toContain('Playwright');
    expect(
      element.querySelectorAll('.tech-stack__copy--duplicate[aria-hidden="true"]'),
    ).toHaveLength(2);
    expect(element.querySelectorAll('.tech-stack__viewport[aria-hidden="true"]')).toHaveLength(1);
  });
});
