import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.css',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooterComponent {
  private readonly smoothScroll = inject(SmoothScrollService);
  private readonly router = inject(Router);

  readonly currentYear = new Date().getFullYear();

  scrollToSection(event: Event, selector: string): void {
    if (this.router.url.split('#')[0] !== '/') return;
    event.preventDefault();
    this.smoothScroll.scrollTo(selector);
  }
}
