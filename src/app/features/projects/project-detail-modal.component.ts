import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  ViewChild,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import gsap from 'gsap';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';
import { CaseStudy } from '../../data/portfolio.data';
import { ProjectFeedbackComponent } from '../feedback/project-feedback.component';

export interface SourceRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

@Component({
  selector: 'app-project-detail-modal',
  standalone: true,
  imports: [ProjectFeedbackComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (displayedProject(); as item) {
      <div
        #backdropEl
        class="modal-stage fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/80 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'project-detail-title-' + item.id"
        (click)="onBackdropClick($event)"
      >
        <div
          #panelEl
          data-lenis-prevent
          class="modal-scroll-clean glass-card rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6 relative border border-white/10 shadow-2xl will-change-transform"
        >
          <!-- Header -->
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex items-center gap-3 font-label text-label-sm uppercase tracking-widest">
                <span class="text-primary">{{ item.tag }}</span>
                <span class="text-outline">&bull;</span>
                <span class="text-secondary">{{ item.year }}</span>
              </div>
              <h3
                [id]="'project-detail-title-' + item.id"
                class="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface"
              >
                {{ item.title }}
              </h3>
            </div>

            <button
              type="button"
              (click)="requestClose()"
              class="p-2 rounded-full bg-surface-container-low hairline-border text-secondary hover:text-on-surface hover:border-primary/40 transition-colors shrink-0"
              aria-label="Close project details"
            >
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <!-- 1. Desktop Browser Preview -->
          <div
            class="modal-tissue-section rounded-lg bg-surface-container-high hairline-border overflow-hidden flex flex-col"
          >
            <div
              class="h-7 px-3 bg-surface-container flex items-center justify-between hairline-border-bottom shrink-0"
            >
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-outline"></span>
                <span class="w-2 h-2 rounded-full bg-outline"></span>
                <span class="w-2 h-2 rounded-full bg-primary/70"></span>
              </div>
              <span
                class="px-3 py-0.5 rounded-full bg-surface-container-low hairline-border font-label text-[10px] text-secondary truncate"
              >
                {{ item.desktopUrl }}
              </span>
              <span class="w-8"></span>
            </div>
            <div class="relative aspect-[16/9] max-h-72 w-full overflow-hidden bg-surface-container">
              <img
                [src]="item.desktopImage"
                [alt]="item.title + ' preview'"
                decoding="async"
                class="w-full h-full object-cover object-top"
              />
              <div
                class="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(20,23,29,0.45),transparent_28%)]"
              ></div>
            </div>
          </div>

          <!-- 2. Overview -->
          <div class="modal-tissue-section space-y-2">
            <h4 class="font-label text-label-sm uppercase tracking-widest text-primary">
              OVERVIEW
            </h4>
            <p class="text-body-md text-on-surface-variant leading-relaxed">
              {{ item.description }}
            </p>
          </div>

          <!-- 3. Key Highlights & Tech Stack -->
          <div class="modal-tissue-section grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="rounded-lg bg-surface-container-low hairline-border p-4 space-y-3">
              <h4 class="font-label text-label-sm uppercase tracking-widest text-primary">
                KEY HIGHLIGHTS
              </h4>
              <ul class="space-y-2">
                @for (highlight of item.highlights; track highlight) {
                  <li class="flex items-start gap-2.5 text-body-sm text-on-surface">
                    <span class="material-symbols-outlined text-primary text-[16px] mt-0.5">
                      check_circle
                    </span>
                    <span>{{ highlight }}</span>
                  </li>
                }
              </ul>
            </div>

            <div class="rounded-lg bg-surface-container-low hairline-border p-4 space-y-3">
              <h4 class="font-label text-label-sm uppercase tracking-widest text-primary">
                TECH STACK
              </h4>
              <div class="flex flex-wrap gap-2">
                @for (tech of item.metrics; track tech) {
                  <span
                    class="px-3 py-1.5 rounded-md bg-surface-container-high hairline-border font-label text-label-sm text-secondary"
                  >
                    {{ tech }}
                  </span>
                }
              </div>
            </div>
          </div>

          <!-- 4. Demo Showcase Notice & Preview Link -->
          <div
            class="modal-tissue-section rounded-lg p-5 space-y-4 bg-[#14171D]"
            style="border: 1px solid rgba(212, 175, 55, 0.35)"
          >
            <div class="flex items-start gap-3">
              <span class="material-symbols-outlined text-primary text-[20px] mt-0.5 shrink-0">
                info
              </span>
              <p class="text-body-sm text-on-surface-variant leading-relaxed">
                <strong class="text-primary font-semibold">Demo Showcase Notice:</strong>
                This project is currently presented for demonstration purposes only and is not yet
                completely live in full production. You can explore the interface preview via the
                link below and share your feedback in the comments.
              </p>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span class="font-label text-label-sm text-secondary truncate">
                {{ item.previewUrl }}
              </span>
              <a
                [href]="item.previewUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 text-label-md font-semibold hover:brightness-110 transition-all duration-state-change"
              >
                <span>Open Demo Preview &#8599;</span>
              </a>
            </div>
          </div>

          <!-- 5. Feedback & Rating Section -->
          <div class="modal-tissue-section">
            <app-project-feedback [project]="item" />
          </div>
        </div>
      </div>
    }
  `,
})
export class ProjectDetailModalComponent implements OnDestroy {
  @ViewChild('backdropEl') private backdropRef?: ElementRef<HTMLDivElement>;
  @ViewChild('panelEl') private panelRef?: ElementRef<HTMLDivElement>;

  private readonly ngZone = inject(NgZone);
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly project = input<CaseStudy | null>(null);
  readonly sourceRect = input<SourceRect | null>(null);
  readonly closeModal = output<void>();

  readonly displayedProject = signal<CaseStudy | null>(null);
  readonly isClosing = signal<boolean>(false);

  private activeTimeline: gsap.core.Timeline | null = null;
  private rafHandle: number | null = null;

  constructor() {
    effect(() => {
      const current = this.project();
      if (!current) {
        if (!this.isClosing()) {
          this.displayedProject.set(null);
        }
        return;
      }

      this.activeTimeline?.kill();
      this.activeTimeline = null;
      this.isClosing.set(false);
      this.displayedProject.set(current);

      if (typeof requestAnimationFrame !== 'undefined') {
        this.rafHandle = requestAnimationFrame(() => {
          this.rafHandle = null;
          this.animateOpen();
        });
      }
    });
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.displayedProject() && !this.isClosing()) {
      this.requestClose();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.isClosing()) {
      this.requestClose();
    }
  }

  requestClose(): void {
    if (this.isClosing()) return;
    if (this.smoothScroll.prefersReducedMotion() || !this.panelRef || !this.backdropRef) {
      this.displayedProject.set(null);
      this.closeModal.emit();
      return;
    }

    this.isClosing.set(true);
    this.animateClose();
  }

  private getSlotOffset(panelEl: HTMLElement): { dx: number; dy: number } {
    const rect = this.sourceRect();
    if (!rect) {
      return { dx: 0, dy: 90 };
    }
    const panelRect = panelEl.getBoundingClientRect();
    const slotCenterX = rect.left + rect.width / 2;
    const slotTopY = rect.top + 12;
    const panelCenterX = panelRect.left + panelRect.width / 2;
    const panelBottomY = panelRect.top + panelRect.height;

    return {
      dx: slotCenterX - panelCenterX,
      dy: slotTopY - panelBottomY,
    };
  }

  private animateOpen(): void {
    const backdropEl = this.backdropRef?.nativeElement;
    const panelEl = this.panelRef?.nativeElement;
    if (!backdropEl || !panelEl) return;

    if (this.smoothScroll.prefersReducedMotion()) {
      gsap.set(backdropEl, { opacity: 1 });
      gsap.set(panelEl, { clearProps: 'transform,opacity' });
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const { dx, dy } = this.getSlotOffset(panelEl);
      const sections = panelEl.querySelectorAll('.modal-tissue-section');

      this.activeTimeline?.kill();
      const tl = gsap.timeline();
      this.activeTimeline = tl;

      tl.fromTo(backdropEl, { opacity: 0 }, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0);

      // Stage 1: Slot Emergence (0% -> 45%)
      tl.fromTo(
        panelEl,
        {
          x: dx,
          y: dy,
          scaleX: 0.72,
          scaleY: 0.18,
          rotationX: 28,
          opacity: 0.35,
          transformOrigin: 'bottom center',
        },
        {
          x: dx * 0.3,
          y: dy * 0.22 - 20,
          scaleX: 0.9,
          scaleY: 0.7,
          rotationX: -3,
          opacity: 0.96,
          duration: 0.23,
          ease: 'power2.out',
        },
        0,
      );

      // Stage 2: Soft Unfold & Settle (45% -> 100%)
      tl.to(panelEl, {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        rotationX: 0,
        opacity: 1,
        duration: 0.3,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (sections.length) {
        tl.fromTo(
          sections,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.24, stagger: 0.04, ease: 'power2.out' },
          '-=0.2',
        );
      }
    });
  }

  private animateClose(): void {
    const backdropEl = this.backdropRef?.nativeElement;
    const panelEl = this.panelRef?.nativeElement;
    if (!backdropEl || !panelEl) {
      this.isClosing.set(false);
      this.displayedProject.set(null);
      this.closeModal.emit();
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const { dx, dy } = this.getSlotOffset(panelEl);
      const sections = panelEl.querySelectorAll('.modal-tissue-section');

      this.activeTimeline?.kill();
      const tl = gsap.timeline({
        onComplete: () => {
          this.ngZone.run(() => {
            this.isClosing.set(false);
            this.displayedProject.set(null);
            this.closeModal.emit();
          });
        },
      });
      this.activeTimeline = tl;

      if (sections.length) {
        tl.to(sections, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0);
      }

      tl.to(
        panelEl,
        {
          x: dx,
          y: dy,
          scaleX: 0.72,
          scaleY: 0.16,
          rotationX: 26,
          opacity: 0,
          transformOrigin: 'bottom center',
          duration: 0.28,
          ease: 'power3.in',
        },
        0.04,
      );

      tl.to(backdropEl, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 0.08);
    });
  }

  ngOnDestroy(): void {
    if (this.rafHandle !== null && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(this.rafHandle);
      this.rafHandle = null;
    }
    this.activeTimeline?.kill();
    this.activeTimeline = null;
  }
}
