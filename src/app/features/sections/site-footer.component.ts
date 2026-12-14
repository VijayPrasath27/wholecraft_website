import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  templateUrl: './site-footer.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooterComponent {
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly currentYear = new Date().getFullYear();

  scrollToSection(event: Event, selector: string): void {
    event.preventDefault();
    this.smoothScroll.scrollTo(selector);
  }
}
