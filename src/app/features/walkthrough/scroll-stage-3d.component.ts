import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  effect,
  inject,
  signal,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { FrameSequenceService } from '../../core/services/frame-sequence.service';
import { SmoothScrollService } from '../../core/services/smooth-scroll.service';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform float uGrainIntensity;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  varying vec2 vUv;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  vec2 getCoverUv(vec2 uv, vec2 res, vec2 imgRes) {
    if (imgRes.x <= 0.0 || imgRes.y <= 0.0) return uv;
    float screenAspect = res.x / max(res.y, 1.0);
    float imgAspect = imgRes.x / max(imgRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > imgAspect) {
      scale.y = imgAspect / screenAspect;
    } else {
      scale.x = screenAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec3 color = vec3(0.043, 0.051, 0.063); // #0B0D10 obsidian base

    if (uHasTexture > 0.5) {
      vec2 coverUv = getCoverUv(vUv, uResolution, uImageResolution);
      vec3 texColor = texture2D(uTexture, coverUv).rgb;
      // Subtle obsidian grade so foreground typography stays crisp
      color = mix(color, texColor, 0.72);
    } else {
      // Architectural obsidian + champagne gold + titanium procedural field
      vec2 p = (vUv - 0.5) * 2.0;
      float wave = sin(p.x * 3.2 + uScrollProgress * 6.2831 + uTime * 0.25)
                 * cos(p.y * 2.4 - uScrollProgress * 3.1415);
      float gridX = smoothstep(0.985, 1.0, abs(sin(p.x * 16.0 + uScrollProgress * 4.0)));
      float gridY = smoothstep(0.985, 1.0, abs(sin(p.y * 10.0 - uScrollProgress * 2.0)));
      vec3 gold = vec3(0.831, 0.686, 0.216);     // #D4AF37
      vec3 titanium = vec3(0.580, 0.639, 0.722); // #94A3B8
      color += gold * max(0.0, wave) * 0.065;
      color += titanium * (gridX + gridY) * 0.04;
    }

    // Soft radial vignette
    float dist = distance(vUv, vec2(0.5));
    float vignette = smoothstep(0.25, 0.92, dist);
    color = mix(color, vec3(0.043, 0.051, 0.063), vignette * 0.75);

    // Subtle film grain
    float grain = (random(vUv + fract(uTime * 0.37)) - 0.5) * uGrainIntensity;
    color += grain;

    gl_FragColor = vec4(color, 1.0);
  }
`;

@Component({
  selector: 'app-scroll-stage-3d',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <canvas #stageCanvas class="w-full h-full block"></canvas>
      <!-- Dark obsidian readability scrims -->
      <div
        class="absolute inset-0 bg-gradient-to-b from-[#0B0D10]/85 via-[#0B0D10]/55 to-[#0B0D10]/90"
      ></div>
      <div
        class="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,transparent_0%,rgba(11,13,16,0.72)_78%,#0B0D10_100%)]"
      ></div>
    </div>

    <!-- Minimal 3-Clip Chapter Indicator -->
    <div
      class="fixed bottom-5 right-5 z-30 hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass-nav pointer-events-none"
      aria-hidden="true"
    >
      <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
      <span class="font-label text-label-sm uppercase tracking-widest text-secondary">
        {{ activeSegmentLabel() }}
      </span>
    </div>
  `,
})
export class ScrollStage3dComponent implements AfterViewInit, OnDestroy {
  @ViewChild('stageCanvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private readonly frameService = inject(FrameSequenceService);
  private readonly smoothScroll = inject(SmoothScrollService);

  readonly activeSegmentLabel = signal<string>('01 / CODING');

  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private planeMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> | null = null;
  private frameTexture: THREE.Texture | null = null;
  private material: THREE.ShaderMaterial | null = null;
  private geometry: THREE.PlaneGeometry | null = null;

  private scrollTrigger: ScrollTrigger | null = null;
  private rafId: number | null = null;
  private clock = new THREE.Clock();

  private scrubState = { frameIndex: 0, progress: 0 };
  private lastRenderedFrame = -1;
  private targetPointer = { x: 0, y: 0 };
  private currentPointer = { x: 0, y: 0 };
  private destroyed = false;

  private readonly onResizeBound = () => this.handleResize();
  private readonly onPointerMoveBound = (e: PointerEvent) => this.handlePointerMove(e);

  constructor() {
    effect(() => {
      const ready = this.frameService.isInitialReady();
      const hasFrames = this.frameService.hasFrames();
      if (ready && this.material) {
        this.material.uniforms['uHasTexture'].value = hasFrames ? 1.0 : 0.0;
        if (hasFrames) {
          this.applyFrameTexture(Math.round(this.scrubState.frameIndex), true);
        }
      }
    });
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initThreeScene();
      this.initScrollTrigger();
      window.addEventListener('resize', this.onResizeBound, { passive: true });
      window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
      this.animate();
    });
  }

  private initThreeScene(): void {
    const canvas = this.canvasRef.nativeElement;
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      // Graceful fallback when WebGL context is unavailable (e.g. headless test environments)
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0B0D10');

    this.camera = new THREE.PerspectiveCamera(42, width / Math.max(height, 1), 0.1, 100);
    this.camera.position.z = 5;

    this.frameTexture = new THREE.Texture();
    this.frameTexture.colorSpace = THREE.SRGBColorSpace;
    this.frameTexture.minFilter = THREE.LinearFilter;
    this.frameTexture.magFilter = THREE.LinearFilter;
    this.frameTexture.generateMipmaps = false;

    this.geometry = new THREE.PlaneGeometry(1, 1, 1, 1);
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTexture: { value: this.frameTexture },
        uHasTexture: { value: this.frameService.hasFrames() ? 1.0 : 0.0 },
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
        uGrainIntensity: { value: 0.032 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uImageResolution: { value: new THREE.Vector2(1920, 1080) },
      },
      depthWrite: false,
    });

    this.planeMesh = new THREE.Mesh(this.geometry, this.material);
    this.scene.add(this.planeMesh);
    this.updatePlaneScale();
  }

  private initScrollTrigger(): void {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = this.smoothScroll.prefersReducedMotion();

    this.scrollTrigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reduced ? false : 1,
      onUpdate: (self) => {
        const progress = self.progress;
        this.scrubState.progress = progress;

        const total = this.frameService.totalFrames();
        if (total > 0) {
          const targetFrame = Math.min(total - 1, Math.max(0, Math.round(progress * (total - 1))));
          this.scrubState.frameIndex = targetFrame;
          this.applyFrameTexture(targetFrame);

          const seg = this.frameService.getSegmentForFrame(targetFrame);
          if (seg.label !== this.activeSegmentLabel()) {
            this.ngZone.run(() => this.activeSegmentLabel.set(seg.label));
          }
        } else {
          const chapter =
            progress < 0.33 ? '01 / CODING' : progress < 0.66 ? '02 / SILICON' : '03 / CONVERGENCE';
          if (chapter !== this.activeSegmentLabel()) {
            this.ngZone.run(() => this.activeSegmentLabel.set(chapter));
          }
        }
      },
    });
  }

  private applyFrameTexture(frameIndex: number, force = false): void {
    if (!force && frameIndex === this.lastRenderedFrame) return;
    const img = this.frameService.getFrame(frameIndex);
    if (!img || !this.frameTexture || !this.material) return;

    this.lastRenderedFrame = frameIndex;
    this.frameTexture.image = img;
    this.frameTexture.needsUpdate = true;
    this.material.uniforms['uHasTexture'].value = 1.0;
    this.material.uniforms['uImageResolution'].value.set(img.naturalWidth, img.naturalHeight);
  }

  private handlePointerMove(e: PointerEvent): void {
    if (this.smoothScroll.prefersReducedMotion()) return;
    this.targetPointer.x = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    this.targetPointer.y = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  }

  private handleResize(): void {
    if (!this.renderer || !this.camera || !this.material) return;
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();

    this.material.uniforms['uResolution'].value.set(width, height);
    this.updatePlaneScale();
    ScrollTrigger.refresh();
  }

  private updatePlaneScale(): void {
    if (!this.planeMesh || !this.camera) return;
    const dist = this.camera.position.z;
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const viewHeight = 2 * Math.tan(vFov / 2) * dist;
    const viewWidth = viewHeight * this.camera.aspect;
    // Slight overscan (1.08x) so subtle 3D tilt never reveals edges
    this.planeMesh.scale.set(viewWidth * 1.08, viewHeight * 1.08, 1);
  }

  private animate = (): void => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const elapsed = this.clock.getElapsedTime();
    const reduced = this.smoothScroll.prefersReducedMotion();

    if (this.material) {
      this.material.uniforms['uTime'].value = reduced ? 0 : elapsed;
      this.material.uniforms['uScrollProgress'].value = this.scrubState.progress;
    }

    if (this.planeMesh) {
      if (reduced) {
        this.planeMesh.rotation.set(0, 0, 0);
        this.planeMesh.position.set(0, 0, 0);
      } else {
        this.currentPointer.x += (this.targetPointer.x - this.currentPointer.x) * 0.05;
        this.currentPointer.y += (this.targetPointer.y - this.currentPointer.y) * 0.05;

        const scrollTilt = Math.sin(this.scrubState.progress * Math.PI * 2) * 0.015;
        this.planeMesh.rotation.y = this.currentPointer.x * 0.032 + scrollTilt;
        this.planeMesh.rotation.x = -this.currentPointer.y * 0.024;
        this.planeMesh.position.z = -Math.abs(this.currentPointer.x) * 0.08;
      }
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  };

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);

    this.scrollTrigger?.kill();
    this.scrollTrigger = null;

    this.geometry?.dispose();
    this.material?.dispose();
    this.frameTexture?.dispose();
    this.renderer?.dispose();

    this.geometry = null;
    this.material = null;
    this.frameTexture = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.planeMesh = null;
  }
}
