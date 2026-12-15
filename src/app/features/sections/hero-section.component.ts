import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  templateUrl: './hero-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroSectionComponent {
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly monolithTransform = signal('rotateX(4deg) rotateY(-8deg)');

  scrollToSection(event: Event, selector: string): void {
    event.preventDefault();
    this.smoothScroll.scrollTo(selector);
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
}
