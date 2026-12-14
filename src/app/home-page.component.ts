import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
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
import { CaseStudy } from './data/portfolio.data';
import { ContactSectionComponent } from './features/sections/contact-section.component';
import { HeroSectionComponent } from './features/sections/hero-section.component';
import { ProcessSectionComponent } from './features/sections/process-section.component';
import { ProjectsSectionComponent } from './features/sections/projects-section.component';
import { ServicesSectionComponent } from './features/sections/services-section.component';
import { SiteFooterComponent } from './features/sections/site-footer.component';
import { SiteHeaderComponent } from './features/sections/site-header.component';
import { ToolsSectionComponent } from './features/sections/tools-section.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    PreloaderComponent,
    ScrollStage3dComponent,
    ProjectDetailModalComponent,
    SiteHeaderComponent,
    HeroSectionComponent,
    ProjectsSectionComponent,
    ServicesSectionComponent,
    ToolsSectionComponent,
    ProcessSectionComponent,
    ContactSectionComponent,
    SiteFooterComponent,
  ],
  templateUrl: './home-page.component.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent implements OnInit, OnDestroy {
  private readonly frameService = inject(FrameSequenceService);
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly openingProjectId = signal<string | null>(null);
  readonly selectedProject = signal<CaseStudy | null>(null);
  readonly selectedSourceRect = signal<SourceRect | null>(null);

  private openDetailTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.smoothScroll.init();
    void this.frameService.initialize();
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
}
