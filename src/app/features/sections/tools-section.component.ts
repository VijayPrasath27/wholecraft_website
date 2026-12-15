import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import type { SimpleIcon } from 'simple-icons';
import {
  siAngular,
  siDocker,
  siGooglecloud,
  siGreensock,
  siKubernetes,
  siNestjs,
  siNodedotjs,
  siOpentelemetry,
  siPostgresql,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVitest,
} from 'simple-icons';
import { TECH_GROUPS } from '../../data/portfolio.data';

type StackItem = {
  name: string;
  role: string;
  icon: string;
  brandIcon?: SimpleIcon;
};

type MarqueeRow = {
  id: 'primary' | 'secondary';
  direction: -1 | 1;
  items: StackItem[];
};

@Component({
  selector: 'app-tools-section',
  standalone: true,
  templateUrl: './tools-section.component.html',
  styleUrl: './tools-section.component.css',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolsSectionComponent implements AfterViewInit, OnDestroy {
  @ViewChild('marquee', { static: true })
  private readonly marqueeRef!: ElementRef<HTMLElement>;

  @ViewChildren('track')
  private readonly trackRefs!: QueryList<ElementRef<HTMLDivElement>>;

  @ViewChildren('copy')
  private readonly copyRefs!: QueryList<ElementRef<HTMLDivElement>>;

  private readonly brandIcons: Record<string, SimpleIcon> = {
    Angular: siAngular,
    TypeScript: siTypescript,
    'Three.js / WebGL': siThreedotjs,
    GSAP: siGreensock,
    'Tailwind CSS': siTailwindcss,
    'Node.js': siNodedotjs,
    NestJS: siNestjs,
    PostgreSQL: siPostgresql,
    'Google Cloud': siGooglecloud,
    Docker: siDocker,
    Kubernetes: siKubernetes,
    Vitest: siVitest,
    OpenTelemetry: siOpentelemetry,
  };

  readonly technologies: StackItem[] = TECH_GROUPS.flatMap((group) => group.items).map((item) => ({
    ...item,
    brandIcon: this.brandIcons[item.name],
  }));

  readonly rows: MarqueeRow[] = [
    { id: 'primary', direction: -1, items: this.technologies },
    { id: 'secondary', direction: 1, items: [...this.technologies].reverse() },
  ];

  private readonly baseVelocity = 50;
  private readonly skewWithVelocity = 16;
  private readonly scaleWithVelocity = 0.18;
  private readonly rowOffsets = [0, 0];
  private readonly rowWidths = [0, 0];
  private readonly rowSkews = [0, 0];
  private readonly rowScales = [1, 1];
  private frameId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private visible = true;
  private reducedMotion = false;
  private lastFrame = 0;
  private lastScrollY = 0;
  private lastScrollAt = 0;
  private targetScrollVelocity = 0;
  private scrollVelocity = 0;
  private drag: {
    row: number;
    pointerId: number;
    lastX: number;
    lastTime: number;
    velocity: number;
  } | null = null;
  private readonly flingVelocity = [0, 0];

  private readonly onWindowResize = (): void => this.measureRows();
  private readonly onScroll = (): void => {
    const now = performance.now();
    const scrollY = window.scrollY;
    const elapsed = Math.max(16, now - (this.lastScrollAt || now));
    this.targetScrollVelocity = Math.max(
      -3000,
      Math.min(3000, ((scrollY - this.lastScrollY) / elapsed) * 1000),
    );
    this.lastScrollY = scrollY;
    this.lastScrollAt = now;
  };

  ngAfterViewInit(): void {
    this.reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.measureRows();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.measureRows());
      this.copyRefs.forEach(({ nativeElement }) => this.resizeObserver?.observe(nativeElement));
    } else {
      window.addEventListener('resize', this.onWindowResize);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this.visible = false;
      this.intersectionObserver = new IntersectionObserver(([entry]) => {
        this.visible = Boolean(entry?.isIntersecting);
        if (this.visible) this.startAnimation();
        else this.stopAnimation();
      });
      this.intersectionObserver.observe(this.marqueeRef.nativeElement);
    }

    window.addEventListener('scroll', this.onScroll, { passive: true });
    if (!this.reducedMotion) this.startAnimation();
  }

  onPointerDown(event: PointerEvent, row: number): void {
    if (this.reducedMotion || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const viewport = event.currentTarget as HTMLElement;
    this.drag = {
      row,
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    this.flingVelocity[row] = 0;
    viewport.setPointerCapture?.(event.pointerId);
  }

  onPointerMove(event: PointerEvent, row: number): void {
    if (!this.drag || this.drag.row !== row || this.drag.pointerId !== event.pointerId) return;
    const elapsed = Math.max(1, event.timeStamp - this.drag.lastTime);
    const delta = event.clientX - this.drag.lastX;
    this.rowOffsets[row] += delta;
    this.drag.velocity +=
      ((delta / elapsed) * 1000 - this.drag.velocity) * (1 - Math.exp(-elapsed / 50));
    this.drag.lastX = event.clientX;
    this.drag.lastTime = event.timeStamp;
    this.renderRows();
  }

  onPointerUp(event: PointerEvent, row: number): void {
    if (!this.drag || this.drag.row !== row || this.drag.pointerId !== event.pointerId) return;
    this.flingVelocity[row] =
      event.timeStamp - this.drag.lastTime > 90
        ? 0
        : Math.max(-5000, Math.min(5000, this.drag.velocity));
    const viewport = event.currentTarget as HTMLElement;
    if (viewport.hasPointerCapture?.(event.pointerId)) {
      viewport.releasePointerCapture?.(event.pointerId);
    }
    this.drag = null;
  }

  private measureRows(): void {
    this.copyRefs.forEach(({ nativeElement }, index) => {
      const width = nativeElement.getBoundingClientRect().width;
      if (width <= 0 || !this.trackRefs.get(index)) return;
      const previousWidth = this.rowWidths[index];
      this.rowWidths[index] = width;
      this.rowOffsets[index] =
        previousWidth > 0 ? (this.rowOffsets[index] / previousWidth) * width : -width;
    });
    this.renderRows();
  }

  private startAnimation(): void {
    if (
      this.reducedMotion ||
      !this.visible ||
      this.frameId !== null ||
      typeof requestAnimationFrame !== 'function'
    ) {
      return;
    }
    this.frameId = requestAnimationFrame(this.tick);
  }

  private stopAnimation(): void {
    if (this.frameId === null) return;
    cancelAnimationFrame(this.frameId);
    this.frameId = null;
    this.lastFrame = 0;
  }

  private readonly tick = (now: number): void => {
    this.frameId = null;
    if (this.reducedMotion || !this.visible) return;

    const elapsed = Math.min(64, this.lastFrame ? now - this.lastFrame : 16);
    this.lastFrame = now;
    if (now - this.lastScrollAt > 100) this.targetScrollVelocity = 0;
    this.scrollVelocity +=
      (this.targetScrollVelocity - this.scrollVelocity) * (1 - Math.exp(-elapsed / 120));

    const scrollSurge = Math.tanh(Math.abs(this.scrollVelocity) / 1600);
    const scrollMultiplier = 1 + Math.min(Math.abs(this.scrollVelocity) / 1000, 5);

    this.rows.forEach((row, index) => {
      const dragging = this.drag?.row === index;
      if (!dragging) {
        this.rowOffsets[index] +=
          row.direction * this.baseVelocity * scrollMultiplier * (elapsed / 1000);
        if (this.flingVelocity[index] !== 0) {
          this.rowOffsets[index] += this.flingVelocity[index] * (elapsed / 1000);
          this.flingVelocity[index] *= Math.exp(-elapsed / 420);
          if (Math.abs(this.flingVelocity[index]) < 4) this.flingVelocity[index] = 0;
        }
      }

      const flingSurge = Math.tanh(Math.abs(this.flingVelocity[index]) / 2000);
      const surge = Math.max(scrollSurge, flingSurge);
      const heading =
        flingSurge > scrollSurge ? Math.sign(this.flingVelocity[index]) : row.direction;
      const ease = 1 - Math.exp(-elapsed / 110);
      const skewTarget = -heading * this.skewWithVelocity * surge;
      const scaleTarget = 1 + this.scaleWithVelocity * surge;
      this.rowSkews[index] += (skewTarget - this.rowSkews[index]) * ease;
      this.rowScales[index] += (scaleTarget - this.rowScales[index]) * ease;
      this.wrapOffset(index);
    });

    this.renderRows();
    this.frameId = requestAnimationFrame(this.tick);
  };

  private wrapOffset(index: number): void {
    const width = this.rowWidths[index];
    if (width <= 0) return;
    this.rowOffsets[index] = (((this.rowOffsets[index] % width) + width) % width) - width;
  }

  private renderRows(): void {
    this.trackRefs.forEach(({ nativeElement }, index) => {
      nativeElement.style.transform = `translate3d(${this.rowOffsets[index] || 0}px, 0, 0) skewX(${this.rowSkews[index] || 0}deg) scaleY(${this.rowScales[index] || 1})`;
    });
  }

  ngOnDestroy(): void {
    this.stopAnimation();
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('scroll', this.onScroll);
  }
}
