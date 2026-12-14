import { TestBed } from '@angular/core/testing';
import { ContactSectionComponent } from './contact-section.component';

describe('ContactSectionComponent', () => {
  it('shows the form and makes its preview-only behavior clear', async () => {
    await TestBed.configureTestingModule({
      imports: [ContactSectionComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ContactSectionComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('form')).not.toBeNull();
    expect(element.querySelector('input[name="name"]')).not.toBeNull();
    expect(element.querySelector('input[name="email"]')).not.toBeNull();
    expect(element.querySelector('textarea[name="message"]')).not.toBeNull();
    expect(element.querySelector('app-contact-globe')).not.toBeNull();
    expect(element.textContent).toContain('Nothing is sent or saved from this preview.');
  });

  it('shows a local message preview after valid input without sending it', async () => {
    await TestBed.configureTestingModule({
      imports: [ContactSectionComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ContactSectionComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const form = element.querySelector('form')!;
    (form.elements.namedItem('name') as HTMLInputElement).value = 'Sample Person';
    (form.elements.namedItem('company') as HTMLInputElement).value = 'Sample Co';
    (form.elements.namedItem('email') as HTMLInputElement).value = 'person@example.com';
    (form.elements.namedItem('message') as HTMLTextAreaElement).value = 'A preview inquiry';
    const event = new Event('submit', { bubbles: true, cancelable: true });

    form.dispatchEvent(event);
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(true);
    expect(element.textContent).toContain('Message preview');
    expect(element.textContent).toContain('Sample Person');
    expect(element.textContent).toContain('person@example.com');
    expect(element.textContent).toContain('A preview inquiry');
    expect(element.textContent).toContain('Not sent');
  });

  it('does not show a preview until required fields are valid', async () => {
    await TestBed.configureTestingModule({
      imports: [ContactSectionComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ContactSectionComponent);
    fixture.detectChanges();
    const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Message preview');
    expect(fixture.componentInstance.preview()).toBeNull();
  });
});
