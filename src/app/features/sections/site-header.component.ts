import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  templateUrl: './site-header.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeaderComponent {
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly mobileMenuOpen = signal(false);

  scrollToSection(event: Event, selector: string): void {
    event.preventDefault();
    this.mobileMenuOpen.set(false);
    this.smoothScroll.scrollTo(selector);
  }
}
