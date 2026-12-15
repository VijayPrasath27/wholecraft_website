import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  ViewChild,
} from '@angular/core';

type FuzzDirection = 'horizontal' | 'vertical' | 'both';
type FuzzTrigger = 'hover' | 'always' | 'click';

@Component({
  selector: 'app-fuzzy-text',
  standalone: true,
  templateUrl: './fuzzy-text.component.html',
  host: { class: 'inline-flex max-w-full' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FuzzyTextComponent implements AfterViewInit, OnDestroy {
  @Input() text = '';
  @Input() fontSize: number | string = 'clamp(2rem, 8vw, 8rem)';
  @Input() fontWeight: string | number = 900;
  @Input() fontFamily = 'inherit';
  @Input() color = 'currentColor';
  @Input() colorSplit = 0;
  @Input() trigger: FuzzTrigger = 'hover';
  @Input() direction: FuzzDirection = 'horizontal';
  @Input() enableHover = true;
  @Input() baseIntensity = 0.18;
  @Input() hoverIntensity = 0.5;
  @Input() fuzzRange = 30;
  @Input() sliceSize = 1;
  @Input() fps = 60;
  @Input() transitionDuration = 0;
  @Input() intro = false;
  @Input() introDuration = 1400;
  @Input() letterSpacing = 0;
  @Input() clickEffect = false;
  @Input() glitchMode = false;
  @Input() glitchInterval = 2000;
  @Input() glitchDuration = 200;

  @ViewChild('display', { static: true })
  private readonly canvasRef!: ElementRef<HTMLCanvasElement>;

  private canvas!: HTMLCanvasElement;
  private context: CanvasRenderingContext2D | null = null;
  private sourceCanvas!: HTMLCanvasElement;
  private sourceContext: CanvasRenderingContext2D | null = null;
  private observer: IntersectionObserver | null = null;
  private frameId: number | null = null;
  private resizeFrameId: number | null = null;
  private clickTimer: ReturnType<typeof setTimeout> | null = null;
  private glitchTimer: ReturnType<typeof setInterval> | null = null;
  private glitchEndTimer: ReturnType<typeof setTimeout> | null = null;
  private visible = true;
  private destroyed = false;
  private hovering = false;
  private clicking = false;
  private glitching = false;
  private reduceMotion = false;
  private introStart = 0;
  private introComplete = false;
  private lastFrame = 0;
  private easedIntensity = 0;
  private pixelRatio = 1;
  private paddingX = 0;
  private paddingY = 0;
  private sourceWidth = 0;
  private sourceHeight = 0;
  private ink = '#ffffff';

  private readonly onResize = (): void => {
    if (this.resizeFrameId !== null) cancelAnimationFrame(this.resizeFrameId);
    this.resizeFrameId = requestAnimationFrame(() => {
      this.resizeFrameId = null;
      this.buildCanvas();
    });
  };

  ngAfterViewInit(): void {
    this.canvas = this.canvasRef.nativeElement;
    this.context = this.canvas.getContext('2d');
    this.sourceCanvas = document.createElement('canvas');
    this.sourceContext = this.sourceCanvas.getContext('2d');
    this.reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.introComplete = !this.intro || this.reduceMotion;

    if (!this.context || !this.sourceContext) return;

    this.buildCanvas();
    window.addEventListener('resize', this.onResize);

    if (typeof IntersectionObserver !== 'undefined') {
      this.visible = false;
      this.observer = new IntersectionObserver(([entry]) => {
        this.visible = Boolean(entry?.isIntersecting);
        if (this.visible) this.startAnimation();
        else this.stopAnimation();
      });
      this.observer.observe(this.canvas);
    } else {
      this.startAnimation();
    }

    if (this.glitchMode && !this.reduceMotion) {
      this.glitchTimer = setInterval(() => {
        this.glitching = true;
        if (this.glitchEndTimer) clearTimeout(this.glitchEndTimer);
        this.glitchEndTimer = setTimeout(() => {
          this.glitching = false;
          this.glitchEndTimer = null;
        }, this.glitchDuration);
      }, this.glitchInterval);
    }
  }

  private buildCanvas(): void {
    if (!this.context || !this.sourceContext || !this.canvas || !this.sourceCanvas) return;

    this.canvas.style.fontSize =
      typeof this.fontSize === 'number' ? `${this.fontSize}px` : this.fontSize;
    this.canvas.style.fontWeight = String(this.fontWeight);
    this.canvas.style.fontFamily = this.fontFamily;
    const fontStyle = getComputedStyle(this.canvas);
    const fontPx = Number.parseFloat(fontStyle.fontSize) || 16;
    const family = this.fontFamily === 'inherit' ? fontStyle.fontFamily : this.fontFamily;
    const font = `${this.fontWeight} ${fontPx}px ${family}`;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const measured = this.sourceContext;

    measured.font = font;
    const metrics = measured.measureText(this.text);
    const ascent = metrics.actualBoundingBoxAscent || fontPx;
    const descent = metrics.actualBoundingBoxDescent || fontPx * 0.2;
    let textWidth = metrics.width + Math.max(0, this.text.length - 1) * this.letterSpacing;
    if (this.letterSpacing !== 0) {
      textWidth = 0;
      for (const character of this.text) {
        textWidth += measured.measureText(character).width + this.letterSpacing;
      }
      textWidth -= this.letterSpacing;
    }

    const textHeight = Math.ceil(ascent + descent);
    this.paddingX = this.fuzzRange + 20 + Math.ceil(this.colorSplit * this.fuzzRange * 0.5);
    this.paddingY = this.direction === 'horizontal' ? 0 : this.fuzzRange + 10;
    this.sourceWidth = Math.ceil((textWidth + 10) * dpr);
    this.sourceHeight = Math.ceil(textHeight * dpr);
    this.pixelRatio = dpr;

    this.sourceCanvas.width = this.sourceWidth;
    this.sourceCanvas.height = this.sourceHeight;
    this.canvas.width = Math.ceil((textWidth + 10 + this.paddingX * 2) * dpr);
    this.canvas.height = Math.ceil((textHeight + this.paddingY * 2) * dpr);
    this.canvas.style.width = `${textWidth + 10 + this.paddingX * 2}px`;
    this.canvas.style.height = `${textHeight + this.paddingY * 2}px`;

    measured.setTransform(dpr, 0, 0, dpr, 0, 0);
    measured.clearRect(0, 0, this.sourceCanvas.width, this.sourceCanvas.height);
    measured.font = font;
    measured.textBaseline = 'alphabetic';
    this.ink =
      this.color.toLowerCase() === 'currentcolor' || this.color === 'inherit'
        ? fontStyle.color
        : this.color;
    measured.fillStyle = this.ink;

    if (this.letterSpacing === 0) {
      measured.fillText(this.text, 5, ascent);
    } else {
      let x = 5;
      for (const character of this.text) {
        measured.fillText(character, x, ascent);
        x += measured.measureText(character).width + this.letterSpacing;
      }
    }

    this.draw(0, 1);
  }

  private startAnimation(): void {
    if (this.destroyed || this.frameId !== null || this.reduceMotion) return;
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
    if (this.destroyed || !this.visible) return;
    this.frameId = requestAnimationFrame(this.tick);

    const interval = 1000 / Math.max(1, this.fps);
    if (now - this.lastFrame < interval - 1) return;
    this.lastFrame = now;

    const base = this.reduceMotion ? 0 : this.baseIntensity;
    const active =
      this.trigger === 'always'
        ? this.hoverIntensity
        : this.trigger === 'hover' && this.hovering && this.enableHover
          ? this.hoverIntensity
          : base;
    const target = this.clicking || this.glitching ? 1 : active;

    if (this.transitionDuration > 0) {
      this.easedIntensity +=
        (target - this.easedIntensity) * (1 - Math.pow(0.05, 1 / this.transitionDuration));
    } else {
      this.easedIntensity = target;
    }

    let intensity = this.easedIntensity;
    let coarse = 1;
    if (this.intro && !this.introComplete) {
      if (!this.introStart) this.introStart = now;
      const progress = Math.min(1, (now - this.introStart) / Math.max(1, this.introDuration));
      const envelope = Math.pow(1 - progress, 2.5);
      intensity += (2 - intensity) * envelope;
      coarse += 3 * envelope * envelope;
      this.canvas.style.opacity = progress < 0.3 ? String(1 - Math.pow(1 - progress / 0.3, 2)) : '';
      if (progress >= 1) this.introComplete = true;
    } else {
      this.canvas.style.opacity = '';
    }

    this.draw(intensity, coarse);
  };

  private draw(intensity: number, coarse: number): void {
    if (!this.context || !this.sourceCanvas) return;
    const ctx = this.context;
    const step = Math.max(1, Math.round(this.sliceSize * coarse * this.pixelRatio));
    const amplitude = intensity * this.fuzzRange * this.pixelRatio;
    const offsetX = this.paddingX * this.pixelRatio;
    const offsetY = this.paddingY * this.pixelRatio;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (amplitude < 0.5) {
      ctx.drawImage(this.sourceCanvas, offsetX, offsetY);
      return;
    }

    if (this.direction === 'vertical') {
      for (let x = 0; x < this.sourceWidth; x += step) {
        const width = Math.min(step, this.sourceWidth - x);
        const shiftY = Math.round((Math.random() - 0.5) * amplitude);
        ctx.drawImage(
          this.sourceCanvas,
          x,
          0,
          width,
          this.sourceHeight,
          offsetX + x,
          offsetY + shiftY,
          width,
          this.sourceHeight,
        );
      }
      return;
    }

    for (let y = 0; y < this.sourceHeight; y += step) {
      const height = Math.min(step, this.sourceHeight - y);
      const shiftX = Math.round((Math.random() - 0.5) * amplitude);
      const shiftY =
        this.direction === 'both' ? Math.round((Math.random() - 0.5) * amplitude * 0.5) : 0;
      ctx.drawImage(
        this.sourceCanvas,
        0,
        y,
        this.sourceWidth,
        height,
        offsetX + shiftX,
        offsetY + y + shiftY,
        this.sourceWidth,
        height,
      );
    }
  }

  onPointerMove(): void {
    this.hovering = true;
  }

  onPointerLeave(): void {
    this.hovering = false;
  }

  onClick(): void {
    if (this.trigger === 'click') {
      this.glitching = true;
      this.glitchEndTimer = setTimeout(() => (this.glitching = false), this.glitchDuration);
      return;
    }
    if (!this.clickEffect || this.reduceMotion) return;
    this.clicking = true;
    if (this.clickTimer) clearTimeout(this.clickTimer);
    this.clickTimer = setTimeout(() => {
      this.clicking = false;
      this.clickTimer = null;
    }, 150);
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopAnimation();
    if (this.resizeFrameId !== null) cancelAnimationFrame(this.resizeFrameId);
    if (this.clickTimer) clearTimeout(this.clickTimer);
    if (this.glitchTimer) clearInterval(this.glitchTimer);
    if (this.glitchEndTimer) clearTimeout(this.glitchEndTimer);
    this.observer?.disconnect();
    window.removeEventListener('resize', this.onResize);
  }
}
