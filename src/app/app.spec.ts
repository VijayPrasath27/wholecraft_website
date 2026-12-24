import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FrameSequenceService } from './core/services/frame-sequence.service';
import { CASE_STUDIES } from './data/portfolio.data';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  beforeEach(async () => {
    // Provide matchMedia mock for jsdom
    if (!window.matchMedia) {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: (query: string) => ({
          matches: true,
          media: query,
          onchange: null,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
          dispatchEvent: () => false,
        }),
      });
    }

    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [
        provideRouter([]),
        {
          provide: FrameSequenceService,
          useValue: {
            preloadProgress: () => 100,
            isInitialReady: () => true,
            totalFrames: () => 0,
            hasFrames: () => false,
            frameRevision: () => 0,
            initialize: async () => {},
            getFrame: () => null,
            requestFrameWindow: () => {},
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render Wholecraft hero headline', async () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Web platforms, booking tools, and 3D property experiences.',
    );
  });

  it('should open and close project detail modal', () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    expect(app.selectedProject()).toBeNull();
    app.openProjectDetail(CASE_STUDIES[0]);
    expect(app.selectedProject()?.id).toBe('corezan');
    app.closeProjectDetail();
    expect(app.selectedProject()).toBeNull();
  });
});
