import { TestBed } from '@angular/core/testing';
import { ContactGlobeComponent } from './contact-globe.component';

describe('ContactGlobeComponent', () => {
  it('rotates in response to pointer drag and keyboard input', async () => {
    await TestBed.configureTestingModule({
      imports: [ContactGlobeComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(ContactGlobeComponent);
    fixture.detectChanges();

    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    const initialLongitude = fixture.componentInstance.rotation[0];
    svg.dispatchEvent(
      new MouseEvent('pointerdown', {
        bubbles: true,
        clientX: 100,
        clientY: 100,
      }),
    );
    svg.dispatchEvent(
      new MouseEvent('pointermove', {
        bubbles: true,
        clientX: 140,
        clientY: 120,
      }),
    );
    fixture.detectChanges();

    expect(fixture.componentInstance.isDragging()).toBe(true);
    expect(fixture.componentInstance.rotation[0]).not.toBe(initialLongitude);

    const longitudeAfterDrag = fixture.componentInstance.rotation[0];
    svg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(fixture.componentInstance.rotation[0]).not.toBe(longitudeAfterDrag);

    svg.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    expect(fixture.componentInstance.isDragging()).toBe(false);
  });
});
