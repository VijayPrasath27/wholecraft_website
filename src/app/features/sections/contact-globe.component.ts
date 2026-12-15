import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { geoGraticule, geoOrthographic, geoPath } from 'd3-geo';
import { mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';

type WorldTopology = Topology<{ countries: GeometryCollection }>;

@Component({
  selector: 'app-contact-globe',
  standalone: true,
  templateUrl: './contact-globe.component.html',
  host: { class: 'block w-full h-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactGlobeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('globeContainer', { static: true })
  private readonly containerRef!: ElementRef<HTMLDivElement>;
  @ViewChild('globeSvg', { static: true })
  private readonly svgRef!: ElementRef<SVGSVGElement>;
  @ViewChild('countryBorders', { static: true })
  private readonly countryBordersRef!: ElementRef<SVGPathElement>;
  @ViewChild('graticule', { static: true })
  private readonly graticuleRef!: ElementRef<SVGPathElement>;
  @ViewChild('sphere', { static: true })
  private readonly sphereRef!: ElementRef<SVGPathElement>;
  @ViewChild('globeFill', { static: true })
  private readonly globeFillRef!: ElementRef<SVGCircleElement>;

  private readonly ngZone = inject(NgZone);

  readonly isDragging = signal(false);
  readonly mapLoadError = signal('');

  rotation: [number, number] = [0, -8];

  private width = 480;
  private height = 320;
  private countryBorders: ReturnType<typeof mesh> | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private animationFrame: number | null = null;
  private lastFrameTime = 0;
  private isVisible = false;
  private reducedMotion = false;
  private destroyed = false;
  private activePointerId: number | null = null;
  private lastPointer = { x: 0, y: 0 };

  ngAfterViewInit(): void {
    this.reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.observeSize();
    this.observeVisibility();
    this.drawGlobe();
    void this.loadCountryBorders();
  }

  private observeSize(): void {
    if (typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver(([entry]) => {
      if (!entry || entry.contentRect.width <= 0 || entry.contentRect.height <= 0) return;
      this.width = Math.round(entry.contentRect.width);
      this.height = Math.round(entry.contentRect.height);
      this.svgRef.nativeElement.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
      this.drawGlobe();
    });
    this.resizeObserver.observe(this.containerRef.nativeElement);
  }

  private observeVisibility(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    this.intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        this.isVisible = Boolean(entry?.isIntersecting);
        if (this.isVisible) this.startRotation();
        else this.stopRotation();
      },
      { threshold: 0.1 },
    );
    this.intersectionObserver.observe(this.containerRef.nativeElement);
  }

  private async loadCountryBorders(): Promise<void> {
    try {
      const { default: data } = await import('world-atlas/countries-110m.json');
      const topology = data as unknown as WorldTopology;
      this.countryBorders = mesh(
        topology,
        topology.objects.countries,
        (first, second) => first !== second,
      );
      this.drawGlobe();
    } catch (error) {
      console.error('Unable to load local globe map data.', error);
      this.mapLoadError.set('Country outlines are unavailable.');
    }
  }

  private drawGlobe(): void {
    if (!this.svgRef) return;

    const projection = geoOrthographic()
      .scale(Math.min(this.width, this.height) * 0.47)
      .translate([this.width / 2, this.height / 2])
      .rotate(this.rotation)
      .clipAngle(90)
      .precision(0.4);
    const path = geoPath(projection);
    const spherePath = path({ type: 'Sphere' }) ?? '';
    const graticulePath = path(geoGraticule().step([30, 30])()) ?? '';
    const countryPath = this.countryBorders ? (path(this.countryBorders) ?? '') : '';
    const radius = Math.min(this.width, this.height) * 0.47;
    const centerX = this.width / 2;
    const centerY = this.height / 2;

    this.countryBordersRef.nativeElement.setAttribute('d', countryPath);
    this.graticuleRef.nativeElement.setAttribute('d', graticulePath);
    this.sphereRef.nativeElement.setAttribute('d', spherePath);
    this.globeFillRef.nativeElement.setAttribute('cx', String(centerX));
    this.globeFillRef.nativeElement.setAttribute('cy', String(centerY));
    this.globeFillRef.nativeElement.setAttribute('r', String(radius));
  }

  private startRotation(): void {
    if (this.reducedMotion || this.isDragging() || this.animationFrame !== null || this.destroyed) {
      return;
    }
    this.lastFrameTime = 0;
    this.ngZone.runOutsideAngular(() => {
      this.animationFrame = requestAnimationFrame(this.rotate);
    });
  }

  private stopRotation(): void {
    if (this.animationFrame === null) return;
    cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
    this.lastFrameTime = 0;
  }

  private readonly rotate = (time: number): void => {
    this.animationFrame = null;
    if (this.destroyed || !this.isVisible || this.isDragging()) return;

    if (this.lastFrameTime > 0) {
      this.rotation = [
        (this.rotation[0] + (time - this.lastFrameTime) * 0.027) % 360,
        this.rotation[1],
      ];
      this.drawGlobe();
    }
    this.lastFrameTime = time;
    this.animationFrame = requestAnimationFrame(this.rotate);
  };

  onPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    this.activePointerId = event.pointerId ?? null;
    this.lastPointer = { x: event.clientX, y: event.clientY };
    this.isDragging.set(true);
    this.stopRotation();

    if (this.activePointerId !== null) {
      const svg = event.currentTarget as SVGSVGElement;
      if (typeof svg.setPointerCapture === 'function') {
        svg.setPointerCapture(this.activePointerId);
      }
    }
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDragging()) return;
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) return;

    const deltaX = event.clientX - this.lastPointer.x;
    const deltaY = event.clientY - this.lastPointer.y;
    this.rotation = [
      (this.rotation[0] + deltaX * 0.45) % 360,
      Math.max(-85, Math.min(85, this.rotation[1] - deltaY * 0.45)),
    ];
    this.lastPointer = { x: event.clientX, y: event.clientY };
    this.drawGlobe();
  }

  onPointerUp(event: PointerEvent): void {
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) return;
    this.activePointerId = null;
    this.isDragging.set(false);
    if (this.isVisible) this.startRotation();
  }

  onKeyDown(event: KeyboardEvent): void {
    const changes: Record<string, [number, number]> = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, 5],
      ArrowDown: [0, -5],
    };
    const change = changes[event.key];
    if (!change) return;

    event.preventDefault();
    this.rotation = [
      (this.rotation[0] + change[0] + 360) % 360,
      Math.max(-85, Math.min(85, this.rotation[1] + change[1])),
    ];
    this.drawGlobe();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopRotation();
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
  }
}
