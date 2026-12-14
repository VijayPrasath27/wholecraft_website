import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SERVICE_VERTICALS } from '../../data/portfolio.data';

@Component({
  selector: 'app-services-section',
  standalone: true,
  templateUrl: './services-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicesSectionComponent {
  readonly verticals = SERVICE_VERTICALS;
}
