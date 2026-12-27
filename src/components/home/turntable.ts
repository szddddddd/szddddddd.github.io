// A cheap, immediately draggable version of the island. Each sheet holds
// six consecutive 5° views. No sheet is requested until the visitor rotates it.
export function softwareDrawing(gl:WebGL2RenderingContext) {
  const debug=gl.getExtension('WEBGL_debug_renderer_info');
  return !!debug && /swiftshader|llvmpipe|software rasterizer|microsoft basic render|softpipe/i.test(
    gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
}

// The print and the live canvas share the same on-demand chart chunk.
export const loadIsles = () => import('./isles/voyage');

const count = 72;
const step = 2 * Math.PI / count;
const wrap = (n: number) => ((n % count) + count) % count;
type View = { rotation: number; focused: boolean };
type TakeView = (signal: AbortSignal) => Promise<View | undefined>;
const active = new WeakMap<HTMLElement, TakeView>();

// Keep pointer capture until the visitor has finished their current gesture.
export function finishTurntable(host: HTMLElement, signal: AbortSignal) {
  return active.get(host)?.(signal);
}

export function installTurntable(host: HTMLElement, mode: 'preview' | 'fallback' = 'fallback', rotation = 0) {
  if (!host.isConnected) return;
  if (mode === 'fallback') host.setAttribute('data-turntable', '');
  if (active.has(host)) return;
  const control = host.querySelector<HTMLElement>('.turntable')!;
  const zh = host.dataset.lang === 'zh';
  const root = document.documentElement;
  const phase = () => root.dataset.theme === 'dark' ? 'night' : 'day';
  const sheets = new Map<string, HTMLImageElement>();
  const slow = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const events = new AbortController();
  const options = { signal: events.signal };
  let current = 0, frame = 0, pending = false;
  const canExplore=()=>host.matches('[data-booting],[data-postcard]');
  let drag: { id: number; x: number; y: number; origin: number } | undefined;
  let onRelease: (() => void) | undefined;
  const urlFor = (view: number) => '/turntable/' + phase() + '/' + Math.floor(wrap(view + 3) / 6) + '.webp';

  function update() {
    frame = 0;
    if (current === 0) {
      control.style.backgroundImage = '';
      host.removeAttribute('data-turned');
      return;
    }
    const file = urlFor(current);
    if (!sheets.has(file)) {
      if (!pending && !(slow && drag)) void load(file);
      return;
    }
    const tile = wrap(current + 3) % 6;
    control.style.backgroundImage = 'url("' + file + '")';
    control.style.backgroundPosition = (tile % 3 * 50) + '% ' + (tile < 3 ? 0 : 100) + '%';
    host.setAttribute('data-turned', '');
  }

  function refresh() {
    if (!frame && !events.signal.aborted) frame = requestAnimationFrame(update);
  }

  async function load(file: string) {
    const image = new Image();
    pending = true;
    try {
      image.src = file;
      await image.decode();
      if (events.signal.aborted) return;
      sheets.set(file, image);
      // Bound the decoded image cache, including after a change of theme.
      if (sheets.size > 3) sheets.delete(sheets.keys().next().value!);
    } catch {
      if (!events.signal.aborted && urlFor(current) === file) set(0);
    } finally {
      pending = false;
      refresh();
    }
  }

  function set(view: number) {
    current = wrap(view);
    control.setAttribute('aria-valuenow', String(current * 5));
    control.setAttribute('aria-valuetext', current === 0 ? (zh ? '初始角度' : 'Starting view') : current * 5 + '°');
    refresh();
  }

  control.hidden = false;
  set(Math.round(rotation / step));
  control.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = { id: event.pointerId, x: event.clientX, y:event.clientY, origin: current };
    control.setPointerCapture(event.pointerId);
  }, options);
  control.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const view = drag.origin + Math.round((drag.x - event.clientX) * .009 / step);
    if (wrap(view) !== current) set(view);
  }, options);
  const release = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    const tap=event.type==='pointerup'&&Math.hypot(drag.x-event.clientX,drag.y-event.clientY)<5;
    drag = undefined;
    refresh();
    if(tap&&canExplore())host.querySelector<HTMLButtonElement>('[data-explore]')?.click();
    onRelease?.();
  };
  control.addEventListener('pointerup', release, options);
  control.addEventListener('lostpointercapture', release, options);
  control.addEventListener('pointercancel', release, options);
  control.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if(event.key==='Enter'&&canExplore()) {
      host.querySelector<HTMLButtonElement>('[data-explore]')?.click();
      event.preventDefault();
      return;
    }
    const keys: Record<string, number> = {
      ArrowLeft: current - 1, ArrowDown: current - 1, ArrowRight: current + 1, ArrowUp: current + 1,
      PageUp: current + 6, PageDown: current - 6, Home: 0, End: count - 1,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    set(keys[event.key]);
  }, options);
  const observer = new MutationObserver(() => {
    control.style.backgroundImage = '';
    host.removeAttribute('data-turned');
    refresh();
  });
  observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  active.set(host, async signal => {
    if (drag && !signal.aborted) {
      await new Promise<void>(resolve => {
        const done = () => {
          signal.removeEventListener('abort', done);
          resolve();
        };
        onRelease = done;
        signal.addEventListener('abort', done, { once: true });
      });
    }
    const focused = document.activeElement === control;
    observer.disconnect();
    events.abort();
    cancelAnimationFrame(frame);
    sheets.clear();
    active.delete(host);
    control.hidden = true;
    control.style.backgroundImage = '';
    host.removeAttribute('data-turned');
    host.removeAttribute('data-turntable');
    return { rotation: current * step, focused };
  });
}
