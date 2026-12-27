import * as THREE from 'three';
import { sites, portraitChart, type View } from './isles/chart';
import type { Voyage } from './isles/voyage';
import { assembleHabitat, type buildHabitat } from './coastalScene';
import { FrameBudget } from './isles/budget';
import { batchTroupe } from './isles/troupe';
import { makePort } from './isles/port';
import { coastSample } from './isles/studio';
import { createLighthouseVolume } from './lighthouseVolume';
import { finishTurntable, installTurntable, loadIsles, softwareDrawing } from './turntable';
import type { FisheryAction, FisheryPhase } from './islandFishery';

type Sky = 'cycle' | 'day' | 'night';
type Drag = {
  id: number; x: number; y: number; angle: number; focus: THREE.Vector3;
  moved: boolean; pan: boolean; lastTime: number; velocity: number; height: number;
};
const phases: Record<FisheryPhase, [string, string]> = {
  idle: ['', ''],
  approaching: ['Walking to the pier', '正在走向栈桥'],
  boarding: ['Boarding', '正在登船'],
  departing: ['At sea', '正在出海'],
  casting: ['Casting the net', '正在撒网'],
  waiting: ['Waiting for a bite', '正在等鱼上钩'],
  hauling: ['Hauling in the net', '正在收网'],
  returning: ['Sailing home', '正在返港'],
  unloading: ['Unloading at the pier', '正在卸货'],
  ready: ['Five fish on the pier', '有五条鱼待收取'],
};
const skyNames: Record<Sky, [string, string]> = {
  cycle: ['Day cycle', '昼夜循环'],
  day: ['Daylight', '日间'],
  night: ['Night', '夜间'],
};

const startAngle = .64;
const sunPeriod = Math.PI * 2 / 45;
const printTarget = new THREE.Vector3(.2, 3.7, -2.65);

export class VoxelHabitat extends HTMLElement {
  private renderer?: THREE.WebGLRenderer;
  private budget!: FrameBudget;
  private shadowTime=-5;
  private still = false;
  private demand = 0;
  private scene?: THREE.Scene;
  private camera = new THREE.OrthographicCamera(-12, 12, 9, -9, .5, 180);
  private habitat?: ReturnType<typeof buildHabitat>;
  private troupe?: ReturnType<typeof batchTroupe>;
  private port?: ReturnType<typeof makePort>;
  private voyage?: Voyage;
  private charting = false;
  private framing?: View;
  private printAngle = startAngle;
  private volume?: ReturnType<typeof createLighthouseVolume>;
  private resize?: ResizeObserver;
  private intersection?: IntersectionObserver;
  private preferences?: MutationObserver;
  private events?: AbortController;
  private frame = 0;
  private visible = false;
  private angle = startAngle;
  private spin = 0;
  private height = 44;
  private zoom = 1;
  private targetZoom = 1;
  private viewHeight = 1;
  private viewWidth = 1;
  private lift = 0;
  private zoomAnchor?: { x: number; y: number };
  private returning?: {
    start: number; duration: number; yaw: number; height: number; zoom: number; focus: THREE.Vector3;
    destination: View; target: THREE.Vector3; lift: number;
  };
  private redraw = false;
  private sunAngle?: number;
  private dayOffset?: number;
  private lastSky?: Sky;
  private sunChange?: { offset: number; start: number };
  private focusPoint = printTarget.clone();
  private last = 0;
  private time = 0;
  private lastPose = '';
  private lastFishery = '';
  private sky: Sky = 'cycle';
  private raycaster = new THREE.Raycaster();
  private hoverAction?: FisheryAction;
  private canvas!: HTMLCanvasElement;
  private artLabel='';
  private room!: HTMLDialogElement;
  private graphics!: HTMLElement;
  private needle!: SVGGElement;
  private activePointers = new Map<number, THREE.Vector2>();
  private drag?: Drag;
  private tapReady = false;
  private pinch?: { distance: number; zoom: number; focus: THREE.Vector3; x: number; y: number };
  private harborObjects = new Map<string, THREE.Object3D>();

  private get locale() { return this.dataset.lang === 'zh' ? 1 : 0; }
  private get expanded() { return this.room.open; }
  private get paused() { return this.still || document.documentElement.dataset.motion === 'reduced'; }
  private get dark() { return document.documentElement.dataset.theme === 'dark'; }

  async connectedCallback() {
    this.canvas = this.querySelector('canvas')!;
    this.artLabel=this.canvas.getAttribute('aria-label')||'';
    this.graphics = this.querySelector<HTMLElement>('.island-graphics')!;
    this.room = this.querySelector('dialog')!;
    this.needle = this.room.querySelector('.needle')!;
    this.events = new AbortController();
    const options = { signal: this.events.signal };
    let restoreFocus = false;
    try {
      // Keep the printed illustration and all page links available while
      // the driver builds programs in parallel.
      await new Promise(requestAnimationFrame);
      if (options.signal.aborted) return;
      const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
      if (!gl) return installTurntable(this);
      await new Promise(requestAnimationFrame);
      if (options.signal.aborted) return;
      const renderer = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, context: gl, alpha: true });
      this.budget=new FrameBudget(softwareDrawing(gl));
      this.still = this.budget.software;
      if (this.still) try { this.still = localStorage.getItem('motion')!=='on'; } catch {}
      renderer.shadowMap.enabled = !this.budget.software;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.setClearColor(0x000000, 0);
      const scene = this.scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight('#e0eeff', '#78664a', 2.6));
      const sun = new THREE.DirectionalLight('#ffe0ab', 3.8);
      sun.position.set(-7, 14, 8);
      sun.castShadow = true;
      sun.shadow.mapSize.set(this.budget.shadowSize,this.budget.shadowSize);
      Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 140 });
      sun.shadow.normalBias = .01;
      sun.shadow.bias = -.00015;
      scene.add(sun);
      await new Promise(requestAnimationFrame);
      if (options.signal.aborted) return;
      const work=assembleHabitat(scene);
      let start=performance.now();
      let step=work.next();
      while(!step.done) {
        if (performance.now()-start>7) {
          await new Promise(requestAnimationFrame);
          if (options.signal.aborted) return;
          start=performance.now();
        }
        step=work.next();
      }
      this.habitat = step.value;
      await new Promise(requestAnimationFrame);
      if (options.signal.aborted) return;
      this.troupe = batchTroupe(scene);
      // The instance batch commits all of the village transforms before
      // each render. Three can reuse them when it traverses the same scene.
      scene.matrixWorldAutoUpdate = false;
      this.port = makePort();
      scene.add(this.port.model.root);
      this.budget.prepare(scene);
      await new Promise(requestAnimationFrame);
      if (options.signal.aborted) return;
      if(this.budget.compact) {
        const light=scene.getObjectByName('lighthouse-spotlight') as THREE.SpotLight;
        light.shadow.mapSize.set(512,512);
      }
      const hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
      const samples = gl.getInternalformatParameter(gl.RENDERBUFFER, hdr ? gl.RGBA16F : gl.RGBA8, gl.SAMPLES);
      this.volume = createLighthouseVolume(scene.getObjectByName('lighthouse-spotlight') as THREE.SpotLight,
        hdr, this.budget.samples(samples), renderer.shadowMap.enabled);
      for (const name of ['white-dashed-trade-route', 'white-dashed-pirate-route', 'pirate-ship',
        'ocean-shark', 'pirate-cannonball', 'shark-hit-splash', 'merchant-trading-ship', 'trade-cargo-transfer', 'trade-hoist-rope']) {
        const item = scene.getObjectByName(name);
        if (item) this.harborObjects.set(name, item);
      }
      await this.volume.prepare(renderer, scene, this.camera);
      if (options.signal.aborted) return;
      const view = await finishTurntable(this, options.signal);
      if (options.signal.aborted) return;
      if (view) {
        this.angle = startAngle + view.rotation;
        restoreFocus = view.focused;
      }
      if (!this.hasAttribute('data-launch')) this.fit();
    } catch (error) {
      console.warn('Showing the turntable island illustration.', error);
      this.disconnectedCallback();
      delete this.dataset.booting;
      delete this.dataset.launch;
      delete this.dataset.postcard;
      this.querySelector('[data-explore]')?.removeAttribute('aria-busy');
      installTurntable(this);
      return;
    }
    this.resize = new ResizeObserver(([entry]) => {
      const {width,height}=entry.contentRect;
      if (width !== this.viewWidth || height !== this.viewHeight) this.fit();
    });
    this.resize.observe(this.canvas);
    this.intersection = new IntersectionObserver(([entry]) => {
      const changed = this.visible !== entry.isIntersecting;
      this.visible = entry.isIntersecting;
      if (changed && !this.expanded) this.sync();
    });
    this.intersection.observe(this);
    this.preferences = new MutationObserver(this.sync);
    this.preferences.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
    document.addEventListener('visibilitychange', this.sync, options);
    this.canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      const focused = document.activeElement === this.canvas;
      delete this.dataset.ready;
      this.canvas.removeAttribute('tabindex');
      this.closeRoom();
      cancelAnimationFrame(this.frame);
      installTurntable(this, 'fallback', this.angle - startAngle);
      if (focused) this.querySelector<HTMLElement>('.turntable')?.focus({ preventScroll: true });
    }, options);
    this.canvas.addEventListener('webglcontextrestored', async () => {
      const view = await finishTurntable(this, options.signal);
      if (options.signal.aborted) return;
      if (view) this.angle = startAngle + view.rotation;
      this.lastPose = '';
      this.fit(false);
      this.dataset.ready = '';
      this.canvas.tabIndex = 0;
      if (view?.focused) this.canvas.focus({ preventScroll: true });
      this.sync();
    }, options);
    const explore = this.querySelector<HTMLButtonElement>('[data-explore]')!;
    // Start the module request on a deliberate press, before the click's
    // modal layout. Scrolling or rotating the thumbnail never downloads it.
    explore.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0 && !this.voyage) void loadIsles().catch(() => {});
    }, options);
    explore.addEventListener('click', () => this.expand(), options);
    this.querySelector('[data-close]')!.addEventListener('click', this.fold, options);
    this.room.addEventListener('click', e => {
      if (e.target === this.room) this.fold();
    }, options);
    // A sequence of native dialog cancellations is not always cancelable.
    // Consume Escape for speech before the browser dispatches a close request.
    document.addEventListener('keydown',event=>{
      if (event.key!=='Escape' || !this.expanded || this.room.querySelector('dialog[open]'))return;
      if (this.voyage?.dismiss()) {
        event.preventDefault();
        event.stopPropagation();
        this.canvas.focus({preventScroll:true});
      }
    },{...options,capture:true});
    this.room.addEventListener('cancel', event => {
      event.preventDefault();
      if (!this.voyage?.dismiss()) this.fold();
    }, options);
    this.room.addEventListener('close', this.restoreCanvas, options);
    this.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach(button => button.addEventListener('click', () => {
      if (button.dataset.zoom === 'reset') this.resetView();
      else this.scaleView(button.dataset.zoom === 'in' ? 1.25 : .8);
    }, options));
    this.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach(button =>
      button.addEventListener('click', () => {
        const play = this.paused;
        this.still = false;
        document.documentElement.dataset.motion = play ? 'enabled' : 'reduced';
        try { localStorage.setItem('motion', play ? 'on' : 'off'); } catch {}
      }, options));
    this.querySelector<HTMLButtonElement>('[data-sky]')!.addEventListener('click', () => {
      this.sky = this.sky === 'cycle' ? 'day' : this.sky === 'day' ? 'night' : 'cycle';
      this.sync();
    }, options);
    this.querySelectorAll<HTMLButtonElement>('[data-fishery]').forEach(button =>
      button.addEventListener('click', () => this.fisheryAction(button.dataset.fishery as FisheryAction), options));
    this.canvas.addEventListener('wheel', event => {
      if (!this.expanded) return;
      event.preventDefault();
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.canvas.clientHeight : 1);
      const rect = this.canvas.getBoundingClientRect();
      this.spin = 0;
      this.scaleView(Math.exp(-pixels * .0015), {
        x: event.clientX - rect.left - rect.width / 2,
        y: event.clientY - rect.top - rect.height / 2 + this.lift,
      });
    }, { ...options, passive: false });
    this.canvas.addEventListener('contextmenu', e => { if (this.expanded) e.preventDefault(); }, options);
    this.canvas.addEventListener('pointerdown', this.onPointerDown, options);
    this.canvas.addEventListener('pointermove', this.onPointerMove, options);
    this.canvas.addEventListener('pointerup', this.onPointerEnd, options);
    this.canvas.addEventListener('pointercancel', this.onPointerEnd, options);
    this.canvas.addEventListener('lostpointercapture', this.onPointerEnd, options);
    this.canvas.addEventListener('click', this.onTap, options);
    this.canvas.addEventListener('pointerleave', () => { if (!this.drag) this.hover(undefined); }, options);
    this.canvas.addEventListener('keydown', this.onKeydown, options);
    delete this.dataset.booting;
    this.dataset.ready = '';
    this.canvas.tabIndex = 0;
    if (this.hasAttribute('data-launch')) {
      delete this.dataset.launch;
      delete this.dataset.postcard;
      this.querySelector('[data-explore]')?.removeAttribute('aria-busy');
      this.expand();
      return;
    }
    if (restoreFocus) this.canvas.focus({ preventScroll: true });
    this.sync();
  }

  private async expand() {
    if (this.expanded) return;
    if (this.hasAttribute('data-postcard')) {
      const view=await finishTurntable(this,this.events!.signal);
      if(this.events?.signal.aborted || this.expanded || !this.hasAttribute('data-ready'))return;
      if(view)this.angle=startAngle+view.rotation;
      delete this.dataset.postcard;
      this.canvas.tabIndex=0;
    }
    void this.chart();
    // Keep the print in place, behind the translucent opening and closing sea.
    this.graphics.setAttribute('data-away', '');
    this.room.querySelector('.room-view')!.append(this.canvas);
    this.printAngle = this.angle;
    this.room.showModal();
    this.dayOffset ??= (this.sunAngle ?? 0) - this.time * sunPeriod;
    this.resetView(false);
    this.sync();
  }

  // No outer-island assets, actors or event listeners on the academic page.
  private async chart() {
    if (this.voyage || this.charting || !this.scene || !this.port) return;
    const signal = this.events!.signal;
    this.charting = true;
    let sample;
    try {
      const bundle=loadIsles();
      if (!this.budget.compact && this.renderer?.extensions.has('KHR_parallel_shader_compile')) {
        sample=coastSample();
        this.volume!.prime(this.renderer,sample.root,this.camera,this.scene);
      }
      const { createVoyage } = await bundle;
      if (signal.aborted || !this.expanded) return;
      this.voyage = await createVoyage({
        room: this.room, scene: this.scene, home: this.port, signal,
        zh: !!this.locale, compact:this.budget.compact, now: () => this.time, reduced: () => this.paused,
        preview: room => {
          if(!this.budget.software && this.renderer && !this.renderer.getContext().isContextLost())
            this.volume?.preview(this.renderer,room);
        },
        moving: () => !!this.returning || !!this.drag || !!this.spin || this.zoom!==this.targetZoom,
        prepare: root => this.budget.prepare(root),
        warm: (root, scene) => this.volume!.warm(this.renderer!, root, this.camera, scene),
        frame: (view, cut) => this.frameView(view, cut),
        refresh: () => { this.lastPose = ''; this.requestDraw(); },
      });
      if (!this.voyage || !this.expanded) return;
      this.lastPose = '';
      this.requestDraw();
    } catch (error) {
      // The working harbour remains usable if a lazy chunk fails to load.
      console.warn('Outer islands unavailable', error);
    } finally {
      sample?.dispose();
      this.charting = false;
    }
  }

  private restoreCanvas = () => {
    if (this.expanded || this.canvas.parentElement === this.graphics) return;
    this.graphics.append(this.canvas);
    this.canvas.setAttribute('aria-label',this.artLabel);
    this.graphics.removeAttribute('data-away');
    this.resetView(false);
    if(this.budget.software && this.hasAttribute('data-ready')) {
      this.dataset.postcard='';
      this.canvas.removeAttribute('tabindex');
      installTurntable(this,'preview',this.angle-startAngle);
    }
    this.sync();
    this.querySelector<HTMLButtonElement>('[data-explore]')?.focus({ preventScroll: true });
  };

  private closeRoom = () => {
    this.room.close();
    // The native close event may arrive after the next paint.
    this.restoreCanvas();
    this.room.removeAttribute('data-folding');
  };

  private fold = () => {
    if (this.paused || !this.room.animate) {
      this.closeRoom();
      return;
    }
    if (this.room.hasAttribute('data-folding')) return;
    this.room.setAttribute('data-folding', '');
    const exit = this.room.animate([{opacity:1},{opacity:0}], { duration: 190, easing: 'ease-in-out' });
    exit.onfinish = exit.oncancel = this.closeRoom;
  };

  private get overview() {
    return this.canvas.clientWidth < .87 * this.canvas.clientHeight ? portraitChart : sites.chart;
  }

  private resetView(resetAngle = true) {
    const cut = !!this.voyage?.cellar;
    const away = this.voyage && !this.voyage.onChart;
    this.voyage?.reset();
    if (resetAngle && this.expanded) {
      this.frameView(sites.chart, cut);
      return;
    }
    this.cancelInput();
    this.returning = this.framing = undefined;
    if (this.expanded) {
      const chart = this.overview;
      this.framing = chart;
      if (this.printAngle === startAngle) this.angle = chart.angle;
      this.height = chart.height;
      this.zoom = this.targetZoom = 1.07;
      this.focusPoint.set(chart.x,chart.y,chart.z);
    } else {
      if (resetAngle) this.angle = startAngle;
      else if (away || this.angle === portraitChart.angle) this.angle = this.printAngle;
      this.height = 44;
      this.zoom = this.targetZoom = 1;
      this.focusPoint.copy(printTarget);
    }
    // Both moving the canvas into the dialog and returning it to the
    // page run sync immediately afterwards. Only paint once at that size.
    this.fit(resetAngle);
  }

  private cancelInput() {
    this.spin = 0;
    this.zoomAnchor = undefined;
    this.activePointers.clear();
    this.tapReady = false;
    this.pinch = this.drag = undefined;
    this.hover(undefined);
  }

  private zoomFor(view: View) {
    if (view === sites.chart || view === portraitChart) {
      // On short landscape screens the peak and the reef would otherwise
      // land under the two rows of controls. Only inset the initial chart.
      const available = this.viewWidth > 530 ? (this.viewHeight - 112) / this.viewHeight : 1;
      return 1.07 * THREE.MathUtils.clamp(available / .78, .78, 1);
    }
    return Math.min(this.camera.top / view.v, this.camera.right / view.h);
  }

  private frameView(view: View, cut = false) {
    if (view === sites.chart) view = this.overview;
    this.cancelInput();
    this.lastPose = '';
    this.framing = view;
    this.targetZoom = this.zoomFor(view);
    const delta = this.angle - view.angle;
    const yaw = Math.atan2(Math.sin(delta), Math.cos(delta));
    const target = new THREE.Vector3(view.x, view.y, view.z);
    const travel = this.focusPoint.distanceTo(target);
    this.returning = {
      yaw, start: this.time, duration: .38 + .08 * Math.abs(yaw) + Math.min(.48, travel / 100),
      height: this.height, zoom: this.zoom, focus: this.focusPoint.clone(),
      destination: view, target, lift: Math.min(.88, Math.max(0, travel - 15) / 48),
    };
    if (this.paused || cut) this.returnToIsland(true);
    this.requestDraw();
  }

  private returnToIsland(cut = false) {
    const pose = this.returning!;
    const t = cut || this.paused ? 1 : THREE.MathUtils.smoothstep(this.time - pose.start, 0, pose.duration);
    this.angle = pose.destination.angle + pose.yaw * (1 - t);
    this.height = THREE.MathUtils.lerp(pose.height, pose.destination.height, t);
    this.focusPoint.lerpVectors(pose.focus, pose.target, t);
    const zoom = pose.zoom * Math.pow(this.targetZoom / pose.zoom, t);
    this.zoom = t === 1 ? this.targetZoom : Math.max(.76,zoom / (1 + Math.sin(Math.PI*t)*pose.lift));
    if (t === 1) this.returning = undefined;
  }

  private get maxZoom() { return Math.min(this.camera.top/3.4, this.camera.right/3.4); }

  private interruptReturn() {
    this.framing = undefined;
    if (!this.returning) return;
    this.returning = undefined;
    this.targetZoom = this.zoom;
  }

  private scaleView(factor: number, anchor?: {x: number; y: number}) {
    this.interruptReturn();
    this.zoomAnchor = anchor;
    this.targetZoom = THREE.MathUtils.clamp(this.targetZoom * factor, .76, this.maxZoom);
    if (this.paused) this.advanceZoom(this.targetZoom);
    this.requestDraw();
  }

  private advanceZoom(next: number) {
    // Counter the screen-space displacement of the point under the cursor.
    // Orthographic projection makes this independent of the object's depth.
    const shift = 1 - next / this.zoom;
    this.zoom = next;
    if (this.zoomAnchor && shift) {
      this.pan(this.focusPoint, this.zoomAnchor.x * shift, this.zoomAnchor.y * shift);
    }
    if (this.zoom === this.targetZoom) this.zoomAnchor = undefined;
  }

  // Coalesce high-rate pointer input into a single render per display frame.
  private requestDraw() {
    this.redraw = true;
    if (!this.paused) return;
    if (!this.budget.software) this.draw();
    else if(!this.demand)this.demand=requestAnimationFrame(()=>{
      this.demand=0;
      if(this.expanded && this.redraw)this.draw();
    });
  }

  private pan(from: THREE.Vector3, x: number, y: number) {
    const ratio = 2 * this.camera.top / this.viewHeight / this.zoom;
    const limit = this.voyage?.cellar ? 14 : 60;
    const dx = x * ratio, dy = y * ratio * Math.hypot(60, this.height - from.y) / (this.height - from.y);
    this.focusPoint.set(
      THREE.MathUtils.clamp(from.x - dx * Math.cos(this.angle) - dy * Math.sin(this.angle), -limit, limit),
      from.y,
      THREE.MathUtils.clamp(from.z + dx * Math.sin(this.angle) - dy * Math.cos(this.angle), -limit, limit),
    );
  }

  private fit = (paint = true) => {
    if (this.budget?.software && !this.expanded) return;
    if (!this.renderer || this.renderer.getContext().isContextLost()) return;
    const { width, height } = this.canvas.getBoundingClientRect();
    if (!width || !height) return;
    this.viewHeight = height;
    this.viewWidth = width;
    if (this.expanded) this.volume?.chartSize(width,height,parseFloat(getComputedStyle(document.documentElement).fontSize));
    const aspect = width / height;
    const chart = this.overview;
    if (this.expanded && (this.framing === sites.chart || this.framing === portraitChart) && chart !== this.framing) {
      this.framing = chart;
      this.returning = undefined;
      this.angle = chart.angle;
      this.height = chart.height;
      this.focusPoint.set(chart.x,chart.y,chart.z);
    }
    const halfHeight = this.expanded
      ? Math.max(chart.v, chart.h / aspect)
      : Math.max(19.4, 28.75 / aspect);
    this.camera.left = -halfHeight * aspect;
    this.camera.right = halfHeight * aspect;
    this.camera.top = halfHeight;
    this.camera.bottom = -halfHeight;
    if (this.framing) {
      this.targetZoom = this.zoomFor(this.framing);
      if (!this.returning) this.zoom = this.targetZoom;
    }
    const dpr = this.budget.density(width,height,this.expanded);
    if (this.canvas.width !== Math.floor(width*dpr) || this.canvas.height !== Math.floor(height*dpr)) {
      this.renderer.setDrawingBufferSize(width, height, dpr);
    }
    if (paint) this.draw();
  };

  private onKeydown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'ArrowLeft': case 'ArrowRight':
        this.interruptReturn();
        this.spin = 0;
        this.angle += event.key === 'ArrowLeft' ? -.16 : .16;
        this.requestDraw();
        break;
      case 'ArrowUp': case 'ArrowDown':
        if (!this.expanded) return;
        this.interruptReturn();
        this.height = THREE.MathUtils.clamp(this.height + (event.key === 'ArrowUp' ? 4 : -4), 30, 76);
        this.requestDraw();
        break;
      case 'Home': this.resetView(); break;
      case 'Enter': if (!this.expanded) this.expand(); break;
      case '+': case '=': if (this.expanded) this.scaleView(1.25); break;
      case '-': if (this.expanded) this.scaleView(.8); break;
      default: return;
    }
    event.preventDefault();
  };

  private onPointerDown = (event: PointerEvent) => {
    this.tapReady = false;
    if (event.button !== 0 && !(this.expanded && event.button === 2)) return;
    this.interruptReturn();
    this.voyage?.clearHint();
    this.spin = 0;
    this.zoomAnchor = undefined;
    this.targetZoom = this.zoom;
    this.activePointers.set(event.pointerId, new THREE.Vector2(event.clientX, event.clientY));
    this.canvas.setPointerCapture(event.pointerId);
    if (this.activePointers.size === 2 && this.expanded) {
      const [a,b] = this.activePointers.values();
      this.pinch = { distance: a.distanceTo(b), zoom: this.zoom, focus: this.focusPoint.clone(),
        x: (a.x+b.x)/2, y: (a.y+b.y)/2 };
      this.drag = undefined;
    } else if (event.isPrimary) {
      this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle: this.angle, height: this.height,
        lastTime: event.timeStamp, velocity: 0,
        moved: false, pan: this.expanded && (event.button === 2 || event.shiftKey), focus: this.focusPoint.clone() };
    }
  };

  private onPointerMove = (event: PointerEvent) => {
    this.activePointers.get(event.pointerId)?.set(event.clientX, event.clientY);
    if (this.pinch && this.activePointers.size === 2) {
      const [a,b] = this.activePointers.values();
      const pinch = this.pinch;
      const rect = this.canvas.getBoundingClientRect();
      this.zoom = this.targetZoom = THREE.MathUtils.clamp(pinch.zoom * a.distanceTo(b) / Math.max(1, pinch.distance), .76, this.maxZoom);
      const shift = 1 - this.zoom / pinch.zoom;
      this.pan(pinch.focus,
        (a.x+b.x)/2 - pinch.x + (pinch.x - rect.left - rect.width/2) * shift,
        (a.y+b.y)/2 - pinch.y + (pinch.y - rect.top - rect.height/2 + this.lift) * shift);
      this.requestDraw();
      return;
    }
    const drag = this.drag;
    if (!drag) {
      if (this.expanded && event.pointerType === 'mouse') {
        const action = this.pick(event);
        this.hover(action, !action && this.voyage?.pick(event, this.camera, false));
      }
      return;
    }
    if (drag.id !== event.pointerId) return;
    const x = event.clientX - drag.x, y = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(x, y) < 5) return;
    drag.moved = true;
    if (drag.pan) this.pan(drag.focus, x, y);
    else {
      const next = drag.angle - x * .009;
      const ms = Math.max(1, event.timeStamp - drag.lastTime);
      const omega = THREE.MathUtils.clamp((next - this.angle) * 1000 / ms, -3, 3);
      drag.velocity += (omega - drag.velocity) * (1 - Math.exp(-ms / 32));
      drag.lastTime = event.timeStamp;
      this.angle = next;
      if (this.expanded) this.height = THREE.MathUtils.clamp(drag.height + y * .14, 30, 76);
    }
    this.requestDraw();
  };

  private onPointerEnd = (event: PointerEvent) => {
    this.activePointers.delete(event.pointerId);
    if (this.activePointers.size < 2) this.pinch = undefined;
    if (this.drag?.id !== event.pointerId) return;
    if (event.type === 'pointerup' && this.drag.moved && !this.paused && !this.drag.pan) {
      const since = event.timeStamp - this.drag.lastTime;
      this.spin = since < 100 ? this.drag.velocity * Math.exp(-since / 60) : 0;
    }
    this.tapReady = event.type === 'pointerup' && !this.drag.moved && !this.drag.pan && event.button === 0;
    this.drag = undefined;
  };

  // Touch browsers hit-test again for click after pointerup. Opening a
  // dialogue in pointerup could put its close button under that same tap.
  private onTap = (event: MouseEvent) => {
    if (!this.tapReady) return;
    this.tapReady = false;
    if (!this.expanded) { void this.expand(); return; }
    const action = this.pick(event);
    if (action) this.fisheryAction(action);
    else this.voyage?.pick(event, this.camera, true);
  };

  private pick(event: MouseEvent): FisheryAction | undefined {
    if (!this.habitat || this.voyage?.cellar) return;
    const rect = this.canvas.getBoundingClientRect();
    this.raycaster.setFromCamera(new THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1,
      1 - (event.clientY - rect.top) / rect.height * 2), this.camera);
    return this.raycaster.intersectObjects(this.habitat.fishery.targets, false)[0]?.object.userData.fisheryAction;
  }

  private hover(action?: FisheryAction, island = false) {
    if (!island) this.voyage?.clearHint();
    this.canvas.style.cursor = action || island ? 'pointer' : '';
    if (this.hoverAction === action) return;
    this.hoverAction = action;
    this.habitat?.fishery.hover(action);
    this.requestDraw();
  }

  private fisheryAction(action: FisheryAction) {
    if (action === 'sail') this.habitat?.fishery.start(this.paused);
    else this.habitat?.fishery.collect();
    this.lastPose = '';
    this.draw();
  }

  private updateFishery() {
    if (!this.habitat) return;
    const state = this.habitat.fishery.getState();
    const key = state.phase + state.total + state.notice;
    if (key === this.lastFishery) return;
    this.lastFishery = key;
    this.querySelector<HTMLButtonElement>('[data-fishery="sail"]')!.disabled = state.busy || state.pending > 0;
    this.querySelector<HTMLButtonElement>('[data-fishery="collect"]')!.disabled = state.busy || !state.pending;
    let message = phases[state.phase][this.locale];
    if (!message && state.total) message = this.locale ? '已收获 ' + state.total + ' 条鱼' : state.total + ' fish collected';
    if (state.notice === 'empty') message = this.locale ? '请先出航' : 'Set sail first';
    this.querySelector<HTMLElement>('.voyage-note')!.textContent = message;
  }

  private daylight(sky: Sky) {
    const target = sky === 'cycle' ? this.time * sunPeriod + (this.dayOffset ?? 0)
      : sky === 'night' ? Math.PI : -.15;
    if (this.paused) this.sunChange = undefined;
    else if (sky !== this.lastSky && this.sunAngle !== undefined) {
      const delta = this.sunAngle - target;
      // Take the short path around the horizon, including across midnight.
      const offset = Math.atan2(Math.sin(delta), Math.cos(delta));
      this.sunChange = Math.abs(offset) < .005 ? undefined : { offset, start: this.time };
    }
    this.lastSky = sky;
    this.sunAngle = target;
    if (this.sunChange) {
      const elapsed = this.time - this.sunChange.start;
      this.sunAngle += this.sunChange.offset * (1 - THREE.MathUtils.smoothstep(elapsed, 0, .84));
      if (elapsed >= .84) this.sunChange = undefined;
    }
    return this.sunAngle;
  }

  private draw() {
    if (!this.renderer || !this.scene || !this.habitat || (this.budget.software&&!this.expanded) || this.renderer.getContext().isContextLost()) return;
    this.redraw = false;
    const position = this.focusPoint;
    this.camera.position.set(Math.sin(this.angle) * 60 + position.x, this.height, Math.cos(this.angle) * 60 + position.z);
    // An orthographic camera can move back along the ray without changing
    // apparent size. Leave space in front for the nearest edge of the water.
    const distance = this.camera.position.distanceTo(position);
    const range = Math.max(distance, this.camera.top / this.zoom * 60 / (this.height - position.y) + 18);
    if (range > distance) this.camera.position.lerp(position, 1 - range / distance);
    this.camera.far = Math.max(180, range * 2 + 30);
    this.camera.lookAt(position);
    this.camera.zoom = this.zoom;
    // Offset the lens rather than moving the world. Leave room for both
    // lines of touch controls and the actual height of translated dialogue.
    const w=this.viewWidth,h=this.viewHeight;
    let lift=0;
    if(this.expanded && !(w>530 && h<=640)) {
      if(w<=890)lift=w<=530?34:22;
      const top=this.voyage?.speechTop;
      if(top!==undefined && (w<=890 || h<=750))lift=Math.max(lift,(h-top-76)/2);
    }
    this.lift=lift;
    if(lift)this.camera.setViewOffset(w,h,0,lift,w,h);
    else this.camera.clearViewOffset();
    if (this.expanded) {
      this.camera.updateMatrixWorld();
      const tilt = Math.atan2(this.height - position.y, 60);
      // World north (-Z) projected onto the tilted orthographic image.
      const north = Math.atan2(Math.sin(this.angle), Math.cos(this.angle) * Math.sin(tilt));
      this.needle.style.transform = 'rotate(' + north + 'rad)';
    }
    if (this.expanded && this.voyage?.cellar) {
      this.voyage.update(this.camera, this.time, 1, w, h);
      this.room.toggleAttribute('data-night', true);
      this.renderer.shadowMap.needsUpdate = true;
      this.volume?.render(this.renderer, this.voyage.cellar, this.camera, false, this.time);
      return;
    }
    const sky = this.expanded ? this.sky : this.dark ? 'night' : 'day';
    const pose = this.time + '/' + sky + '/' + this.expanded;
    if (this.lastPose !== pose) {
      this.habitat.update(this.time, this.daylight(sky));
      const interval = this.budget.software ? .3 : this.budget.compact ? .064 : 0;
      if (!this.lastPose || this.paused || this.time-this.shadowTime>=interval) {
        this.renderer.shadowMap.needsUpdate = true;
        this.shadowTime=this.time;
      }
      if (this.expanded) this.room.toggleAttribute('data-night', this.scene.userData.daylight < .5);
      // The miniature shows the village and one neighbouring sailboat. Opening
      // the map reveals the unabridged shipping routes and their occupants.
      this.harborObjects.forEach((object, name) => {
        if (!this.expanded) {
          object.visible = name === 'merchant-trading-ship';
          if (object.visible) {
            object.position.set(-14.3, -.84 + .07 * Math.sin(this.time * 2), 16 + .6 * Math.sin(this.time * .43));
            object.rotation.y = -.15;
          }
        } else if (name.startsWith('white-dashed-') || name === 'pirate-ship') object.visible = true;
      });
      this.troupe?.update();
      this.port?.model.update(this.time,1-this.scene.userData.daylight);
      this.lastPose = pose;
      this.updateFishery();
    }
    if (this.expanded) this.voyage?.update(this.camera, this.time, 1-this.scene.userData.daylight, w, h);
    this.volume?.render(this.renderer, this.scene, this.camera, !this.expanded, this.time);
  }

  private sync = () => {
    cancelAnimationFrame(this.frame);
    this.last = 0;
    if (!this.renderer || this.renderer.getContext().isContextLost()) return;
    this.habitat?.setReducedMotion(this.paused);
    if (this.paused) {
      this.spin = 0;
      if (this.returning) this.returnToIsland();
      else this.advanceZoom(this.targetZoom);
      this.habitat?.fishery.setReduced();
    }
    this.querySelectorAll<HTMLButtonElement>('[data-motion-toggle]').forEach(button => {
      const label = (this.paused ? button.dataset.play : button.dataset.pause)!;
      button.toggleAttribute('data-still',this.still);
      button.title = label;
      button.setAttribute('aria-label', label);
    });
    const sky = this.querySelector<HTMLButtonElement>('[data-sky]')!;
    sky.dataset.sky = this.sky;
    sky.querySelector('span')!.textContent = skyNames[this.sky][this.locale];
    sky.title = this.locale ? '切换光照' : 'Change lighting';
    this.lastPose = '';
    if (((!this.visible || this.budget.software) && !this.expanded) || document.hidden) {
      this.spin = 0;
      return;
    }
    this.last = performance.now();
    this.draw();
    if (!this.paused) this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    const moving = this.redraw || this.spin !== 0 || this.zoom !== this.targetZoom || !!this.sunChange || !!this.returning;
    const fps = this.expanded ? 30 : 20;
    if (moving || now - this.last >= 1000 / fps - 1) {
      const elapsed=this.last?Math.max(0,now-this.last):0;
      const adapt=this.budget.measure(elapsed,this.expanded);
      const dt = Math.min(elapsed, this.budget.software?280:120) / 1000;
      this.time += dt;
      this.last = now;
      if (this.spin) {
        const damping = Math.exp(-dt / .145);
        this.angle += this.spin * .145 * (1 - damping);
        this.spin = Math.abs(this.spin) < .015 ? 0 : this.spin * damping;
      }
      if (this.returning) this.returnToIsland();
      else if (this.zoom !== this.targetZoom) {
        const next = this.zoom + (this.targetZoom - this.zoom) * (1 - Math.exp(-dt / .09));
        this.advanceZoom(Math.abs(this.targetZoom - next) < .0005 ? this.targetZoom : next);
      }
      if(adapt)this.fit();
      else this.draw();
    }
    this.frame = requestAnimationFrame(this.tick);
  };

  disconnectedCallback() {
    cancelAnimationFrame(this.frame);
    cancelAnimationFrame(this.demand);
    this.events?.abort();
    this.resize?.disconnect();
    this.intersection?.disconnect();
    this.preferences?.disconnect();
    this.voyage?.dispose();
    this.voyage = undefined;
    this.troupe?.dispose();
    this.troupe = undefined;
    this.port?.model.dispose();
    this.port = undefined;
    this.habitat?.dispose();
    this.volume?.dispose();
    this.scene?.traverse(object => {
      if (object instanceof THREE.DirectionalLight) object.shadow.dispose();
    });
    this.renderer?.dispose();
    this.renderer = undefined;
    this.scene = undefined;
    this.habitat = undefined;
    this.volume = undefined;
    this.harborObjects.clear();
    delete this.dataset.ready;
  }
}
