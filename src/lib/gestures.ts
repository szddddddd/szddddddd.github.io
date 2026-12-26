/** Only claim horizontal drags. A native horizontal fling can otherwise eat
 * the next tap, even on a chart or canvas with touch-action set to pan-y.
 * Leave vertical scrolling, zoomed pages and two-finger gestures alone. */
export function horizontalDrag(stage: HTMLElement, enabled = () => true, turn?: (step:number) => void) {
  let start: {x:number; y:number; time:number} | undefined;
  let suppressClickUntil = 0;
  stage.addEventListener('touchstart', event => {
    suppressClickUntil = 0;
    if (event.touches.length !== 1 || !enabled() || (window.visualViewport?.scale ?? 1) > 1.05) {
      start = undefined;
      return;
    }
    const {clientX:x, clientY:y} = event.touches[0];
    start = {x, y, time:event.timeStamp};
  }, {passive:true});
  stage.addEventListener('touchmove', event => {
    if (!start || event.touches.length !== 1 || !event.cancelable) return;
    const {clientX, clientY} = event.touches[0];
    if (Math.abs(clientX-start.x) > Math.max(8, 1.5*Math.abs(clientY-start.y))) event.preventDefault();
  }, {passive:false});

  if (!turn) return;
  stage.addEventListener('touchcancel', () => { start = undefined; }, {passive:true});
  stage.addEventListener('touchend', event => {
    if (!start || !enabled() || event.touches.length || event.timeStamp-start.time > 900) return;
    const {clientX, clientY} = event.changedTouches[0];
    const dx = clientX-start.x, dy = clientY-start.y;
    start = undefined;
    if (Math.abs(dx) < Math.max(44, Math.abs(dy)*1.5)) return;
    suppressClickUntil = performance.now()+350;
    turn(dx<0 ? 1 : -1);
  }, {passive:true});
  stage.addEventListener('click', event => {
    if (event.detail && performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
}
