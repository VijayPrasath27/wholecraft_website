import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FrameSequenceService } from '../../../core/services/frame-sequence.service';

@Component({
  selector: 'app-preloader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!isReady()) {
      <div
        class="fixed inset-0 z-50 bg-surface flex flex-col items-center justify-center px-6 transition-opacity duration-500"
        role="status"
        aria-live="polite"
        aria-label="Loading Wholecraft 3D experience"
      >
        <div class="flex flex-col items-center gap-6 max-w-xs w-full">
          <div class="flex flex-col items-center gap-4">
            <img
              src="assets/logos/wholecraft-logo.png"
              alt="Wholecraft logo"
              decoding="async"
              class="w-16 h-12 object-contain animate-logo-spin drop-shadow-[0_0_24px_rgba(212,175,55,0.28)]"
            />
            <span class="font-display text-headline-md tracking-tight text-on-surface">
              Wholecraft
            </span>
          </div>

          <div class="w-full h-[2px] bg-outline-variant rounded-full overflow-hidden">
            <div
              class="h-full bg-primary transition-all duration-150 ease-out"
              [style.width.%]="progress()"
            ></div>
          </div>

          <div
            class="w-full flex items-center justify-between font-label text-label-sm uppercase tracking-widest text-secondary"
          >
            <span>INITIALIZING 3D STAGE</span>
            <span class="text-primary">{{ progress() }}%</span>
          </div>
        </div>
      </div>
    }
  `,
})
export class PreloaderComponent {
  private readonly frameService = inject(FrameSequenceService);
  readonly progress = this.frameService.preloadProgress;
  readonly isReady = computed(() => this.frameService.isInitialReady());
}
