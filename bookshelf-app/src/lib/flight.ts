import { STAGE_W } from './shelfLayout';
import { playThud } from './sound';

/**
 * Animates a book from where it was (fromRect, captured before the state
 * change) to its new element (destEl, rendered after the state change).
 * A copy of the destination flies across the screen; the real element is
 * hidden until the copy lands.
 */
export function flyBook(fromRect: DOMRect, destEl: HTMLElement) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const to = destEl.getBoundingClientRect();
  const stage = document.querySelector<HTMLElement>('.stage');
  const scale = stage ? stage.getBoundingClientRect().width / STAGE_W : 1;

  const clone = destEl.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-shelf-id');
  clone.removeAttribute('data-pile-id');
  Object.assign(clone.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    margin: '0',
    width: `${destEl.offsetWidth}px`,
    height: `${destEl.offsetHeight}px`,
    transform: `translate(-50%, -50%) scale(${scale})`,
    visibility: 'visible',
    transition: 'none',
  });

  const wrap = document.createElement('div');
  wrap.className = 'flight';
  Object.assign(wrap.style, {
    position: 'fixed',
    left: `${to.left}px`,
    top: `${to.top}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
    zIndex: '1000',
    pointerEvents: 'none',
  });
  wrap.appendChild(clone);
  document.body.appendChild(wrap);

  const fromVertical = fromRect.height > fromRect.width;
  const toVertical = to.height > to.width;
  const turn = fromVertical === toVertical ? 0 : toVertical ? -90 : 90;
  const k = Math.max(fromRect.width, fromRect.height) / Math.max(to.width, to.height);
  const dx = fromRect.left + fromRect.width / 2 - (to.left + to.width / 2);
  const dy = fromRect.top + fromRect.height / 2 - (to.top + to.height / 2);
  const arc = Math.max(120, Math.abs(dx) * 0.25) * scale + 60;

  destEl.style.visibility = 'hidden';

  const anim = wrap.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) rotate(${turn}deg) scale(${k})`, filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.3))', offset: 0 },
      { transform: `translate(${dx}px, ${dy - 40 * scale}px) rotate(${turn}deg) scale(${k * 1.08})`, filter: 'drop-shadow(0 18px 14px rgba(0,0,0,.35))', offset: 0.18 },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4 - arc}px) rotate(${turn * 0.3}deg) scale(1.25)`, filter: 'drop-shadow(0 30px 20px rgba(0,0,0,.3))', offset: 0.62 },
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,.3))', offset: 1 },
    ],
    { duration: 1400, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' },
  );

  const finish = () => {
    destEl.style.visibility = '';
    wrap.remove();
    playThud();
    destEl.animate(
      [{ transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }],
      { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' },
    );
  };
  anim.onfinish = finish;
  anim.oncancel = finish;
}
