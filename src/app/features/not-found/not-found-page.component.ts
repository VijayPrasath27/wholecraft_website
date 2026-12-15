import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FuzzyTextComponent } from '../../shared/components/fuzzy-text/fuzzy-text.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [FuzzyTextComponent, RouterLink],
  templateUrl: './not-found-page.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundPageComponent {}
