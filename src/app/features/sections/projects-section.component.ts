import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CaseStudy, CASE_STUDIES } from '../../data/portfolio.data';

type FilterCategory = 'All' | CaseStudy['category'];

@Component({
  selector: 'app-projects-section',
  standalone: true,
  templateUrl: './projects-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsSectionComponent {
  readonly openingProjectId = input<string | null>(null);
  readonly openProject = output<{ study: CaseStudy; event: Event }>();

  readonly categories: FilterCategory[] = [
    'All',
    'Enterprise',
    'Travel',
    'Marketplace',
    '3D PropTech',
  ];
  readonly activeCategory = signal<FilterCategory>('All');
  readonly caseStudies = CASE_STUDIES;

  readonly filteredCaseStudies = computed(() => {
    const category = this.activeCategory();
    return category === 'All'
      ? this.caseStudies
      : this.caseStudies.filter((study) => study.category === category);
  });

  setCategory(category: FilterCategory): void {
    this.activeCategory.set(category);
  }
}
