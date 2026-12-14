import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ContactGlobeComponent } from './contact-globe.component';

interface ContactPreview {
  name: string;
  company: string;
  email: string;
  message: string;
}

@Component({
  selector: 'app-contact-section',
  standalone: true,
  imports: [ContactGlobeComponent],
  templateUrl: './contact-section.component.html',
  styleUrl: './contact-section.component.css',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactSectionComponent {
  readonly preview = signal<ContactPreview | null>(null);

  onSubmit(event: Event, form: HTMLFormElement): void {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    this.preview.set({
      name: String(values.get('name') ?? ''),
      company: String(values.get('company') ?? ''),
      email: String(values.get('email') ?? ''),
      message: String(values.get('message') ?? ''),
    });
  }

  clearPreview(): void {
    this.preview.set(null);
  }
}
