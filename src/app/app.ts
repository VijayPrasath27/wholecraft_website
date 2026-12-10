import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  ProjectDetailModalComponent,
  SourceRect,
} from './features/projects/project-detail-modal.component';
import { ScrollStage3dComponent } from './features/walkthrough/scroll-stage-3d.component';
import { PreloaderComponent } from './shared/components/preloader/preloader.component';
import { FrameSequenceService } from './core/services/frame-sequence.service';
import { SmoothScrollService } from './core/services/smooth-scroll.service';
import {
  CASE_STUDIES,
  CaseStudy,
  SERVICE_VERTICALS,
  STUDIO_METRICS,
  TECH_GROUPS,
} from './data/portfolio.data';

type FilterCategory = 'All' | CaseStudy['category'];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PreloaderComponent, ScrollStage3dComponent, ProjectDetailModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App implements OnInit, OnDestroy {
  private readonly frameService = inject(FrameSequenceService);
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly categories: FilterCategory[] = ['All', 'Enterprise', 'Travel', 'Marketplace', '3D PropTech'];
  readonly activeCategory = signal<FilterCategory>('All');
  readonly openingProjectId = signal<string | null>(null);
  readonly selectedProject = signal<CaseStudy | null>(null);
  readonly selectedSourceRect = signal<SourceRect | null>(null);
  readonly projectModalOpen = signal<boolean>(false);
  readonly inquirySubmitted = signal<boolean>(false);
  readonly monolithTransform = signal<string>('rotateX(4deg) rotateY(-8deg)');

  private openDetailTimer: ReturnType<typeof setTimeout> | null = null;

  readonly caseStudies = CASE_STUDIES;
  readonly verticals = SERVICE_VERTICALS;
  readonly techGroups = TECH_GROUPS;
  readonly metrics = STUDIO_METRICS;

  readonly filteredCaseStudies = computed(() => {
    const cat = this.activeCategory();
    if (cat === 'All') return this.caseStudies;
    return this.caseStudies.filter((item) => item.category === cat);
  });

  readonly currentYear = new Date().getFullYear();

  ngOnInit(): void {
    this.smoothScroll.init();
    void this.frameService.initialize();
  }

  scrollToSection(event: Event, selector: string): void {
    event.preventDefault();
    this.smoothScroll.scrollTo(selector);
  }

  setCategory(category: FilterCategory): void {
    this.activeCategory.set(category);
  }

  onMonolithPointerMove(event: MouseEvent): void {
    if (this.smoothScroll.prefersReducedMotion()) return;
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    const rotY = (-8 + x * 18).toFixed(2);
    const rotX = (4 - y * 14).toFixed(2);
    this.monolithTransform.set(`rotateX(${rotX}deg) rotateY(${rotY}deg)`);
  }

  resetMonolithTilt(): void {
    this.monolithTransform.set('rotateX(4deg) rotateY(-8deg)');
  }

  openProjectDetail(study: CaseStudy, event?: Event): void {
    if (this.openDetailTimer) {
      clearTimeout(this.openDetailTimer);
      this.openDetailTimer = null;
    }

    const el = event?.currentTarget as HTMLElement | null;
    if (el && typeof el.getBoundingClientRect === 'function') {
      const r = el.getBoundingClientRect();
      this.selectedSourceRect.set({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    } else {
      this.selectedSourceRect.set(null);
    }

    if (this.smoothScroll.prefersReducedMotion()) {
      this.smoothScroll.pause();
      this.selectedProject.set(study);
      return;
    }

    this.openingProjectId.set(study.id);
    this.openDetailTimer = setTimeout(() => {
      this.openDetailTimer = null;
      this.openingProjectId.set(null);
      this.smoothScroll.pause();
      this.selectedProject.set(study);
    }, 140);
  }

  closeProjectDetail(): void {
    this.selectedProject.set(null);
    this.selectedSourceRect.set(null);
    this.smoothScroll.resume();
  }

  ngOnDestroy(): void {
    if (this.openDetailTimer) {
      clearTimeout(this.openDetailTimer);
      this.openDetailTimer = null;
    }
  }

  openProjectModal(): void {
    this.inquirySubmitted.set(false);
    this.projectModalOpen.set(true);
  }

  closeProjectModal(): void {
    this.projectModalOpen.set(false);
  }

  submitInquiry(event: Event): void {
    event.preventDefault();
    this.inquirySubmitted.set(true);
  }
}
