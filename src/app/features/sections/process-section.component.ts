import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROCESS_STEPS } from '../../data/portfolio.data';

@Component({
  selector: 'app-process-section',
  standalone: true,
  templateUrl: './process-section.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProcessSectionComponent {
  readonly processSteps = PROCESS_STEPS;
}
