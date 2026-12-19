import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-header.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteHeaderComponent {
  private readonly smoothScroll = inject(SmoothScrollService);
  private readonly router = inject(Router);

  readonly mobileMenuOpen = signal(false);

  scrollToSection(event: Event, selector: string): void {
    if (this.router.url.split('#')[0] !== '/') return;
    event.preventDefault();
    this.mobileMenuOpen.set(false);
    this.smoothScroll.scrollTo(selector);
  }
}
