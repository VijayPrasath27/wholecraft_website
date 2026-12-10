import { Injectable, NgZone, OnDestroy, inject, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

@Injectable({
  providedIn: 'root',
})
export class SmoothScrollService implements OnDestroy {
  private readonly ngZone = inject(NgZone);

  readonly prefersReducedMotion = signal<boolean>(false);

  private lenis: Lenis | null = null;
  private tickerCallback: ((time: number) => void) | null = null;
  private mediaQuery: MediaQueryList | null = null;
  private mediaListener: ((event: MediaQueryListEvent) => void) | null = null;

  init(): void {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    this.mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion.set(this.mediaQuery.matches);

    this.mediaListener = (e: MediaQueryListEvent) => {
      this.prefersReducedMotion.set(e.matches);
      if (e.matches) {
        this.destroyLenis();
      } else if (!this.lenis) {
        this.setupLenis();
      }
    };
    this.mediaQuery.addEventListener('change', this.mediaListener);

    if (!this.prefersReducedMotion()) {
      this.setupLenis();
    }
  }

  pause(): void {
    this.lenis?.stop();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
  }

  resume(): void {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
    this.lenis?.start();
  }

  scrollTo(target: string | number): void {
    if (this.lenis && !this.prefersReducedMotion()) {
      this.lenis.scrollTo(target, {
        offset: -32,
        duration: 1.15,
      });
      return;
    }

    if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
    } else {
      window.scrollTo({ top: target, behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }

  private setupLenis(): void {
    this.ngZone.runOutsideAngular(() => {
      this.lenis = new Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });

      this.lenis.on('scroll', () => {
        ScrollTrigger.update();
      });

      this.tickerCallback = (time: number) => {
        this.lenis?.raf(time * 1000);
      };

      gsap.ticker.add(this.tickerCallback);
      gsap.ticker.lagSmoothing(0);
    });
  }

  private destroyLenis(): void {
    if (this.tickerCallback) {
      gsap.ticker.remove(this.tickerCallback);
      this.tickerCallback = null;
    }
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
  }

  ngOnDestroy(): void {
    this.destroyLenis();
    if (this.mediaQuery && this.mediaListener) {
      this.mediaQuery.removeEventListener('change', this.mediaListener);
      this.mediaListener = null;
    }
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }
}
