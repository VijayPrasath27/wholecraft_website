import { TestBed } from '@angular/core/testing';
import { ProjectsSectionComponent } from './projects-section.component';

describe('ProjectsSectionComponent', () => {
  it('filters projects by category', async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsSectionComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectsSectionComponent);
    fixture.detectChanges();

    const travelFilter = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((button) => button.textContent?.trim() === 'Travel');

    travelFilter?.click();
    fixture.detectChanges();

    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('article');
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain('STA Holidays');
  });
});
