import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { FrameSequenceService } from './core/services/frame-sequence.service';

describe('App', () => {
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
      imports: [App],
      providers: [
        {
          provide: FrameSequenceService,
          useValue: {
            preloadProgress: () => 100,
            isInitialReady: () => true,
            totalFrames: () => 0,
            hasFrames: () => false,
            segments: () => [],
            initialize: async () => {},
            getFrame: () => null,
            getSegmentForFrame: () => ({
              id: 'coding',
              label: '01 / CODING',
              clipName: 'coding-videoslides',
              startFrame: 0,
              endFrame: 0,
            }),
          },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render Wholecraft hero headline', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Engineering Digital Flagships & Scalable Platforms.',
    );
  });

  it('should filter case studies by category', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.filteredCaseStudies().length).toBe(4);
    app.setCategory('Travel');
    expect(app.filteredCaseStudies().length).toBe(1);
    expect(app.filteredCaseStudies()[0].id).toBe('sta-holidays');
  });

  it('should open and close project detail modal', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    expect(app.selectedProject()).toBeNull();
    app.openProjectDetail(app.caseStudies[0]);
    expect(app.selectedProject()?.id).toBe('corezan');
    app.closeProjectDetail();
    expect(app.selectedProject()).toBeNull();
  });

  it('should toggle the project inquiry modal', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app.projectModalOpen()).toBe(false);
    app.openProjectModal();
    expect(app.projectModalOpen()).toBe(true);
    app.closeProjectModal();
    expect(app.projectModalOpen()).toBe(false);
  });
});
