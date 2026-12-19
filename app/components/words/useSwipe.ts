import { useEffect, useRef, type RefObject } from 'react';

export type SwipeSide = 'left' | 'right';

// A card answered by a sideways swipe on a touch screen: it follows the finger, leans a
// little, shows which answer it is heading for (data-swipe, and --swipe from 0 to 1 for the
// label) and flies off past a third of its width. A shorter swipe springs back. Vertical
// moves stay the page's scroll (touch-action: pan-y in the CSS), and a mouse or pen never
// swipes: on a computer the buttons and keys answer.
export default function useSwipe(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  onSwipe: (side: SwipeSide) => void,
) {
  const handler = useRef(onSwipe);
  handler.current = onSwipe;
  useEffect(() => {
    const card = ref.current;
    if (!card || !enabled) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let start: { x: number; y: number; id: number } | null = null,
      sideways = false,
      dx = 0,
      gone = false,
      swipedAt = -1;
    const swallow = (event: MouseEvent) => {
      if (swipedAt >= 0 && event.timeStamp - swipedAt < 400) {
        event.stopPropagation();
        event.preventDefault();
      }
    };
    const show = (x: number, animate: boolean) => {
      card.style.transition = animate ? 'transform 180ms ease-out' : 'none';
      card.style.transform = x ? `translateX(${x}px)${still ? '' : ` rotate(${x / 24}deg)`}` : '';
      const reach = Math.min(1, Math.abs(x) / threshold());
      card.style.setProperty('--swipe', String(reach));
      if (x) card.dataset.swipe = x < 0 ? 'left' : 'right';
      else delete card.dataset.swipe;
    };
    const threshold = () => Math.max(72, card.offsetWidth / 3);
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || gone) return;
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
      sideways = false;
      dx = 0;
    };
    const move = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const x = event.clientX - start.x,
        y = event.clientY - start.y;
      if (!sideways) {
        if (Math.abs(y) > 12 && Math.abs(y) > Math.abs(x)) {
          start = null;
          return;
        }
        if (Math.abs(x) < 12) return;
        sideways = true;
        try {
          card.setPointerCapture(event.pointerId);
        } catch {
          // A pointer the browser no longer tracks keeps working without capture.
        }
      }
      dx = x;
      show(dx, false);
    };
    const up = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      start = null;
      if (!sideways) return;
      // A swipe ends without the click that a tap on the card would give.
      swipedAt = event.timeStamp;
      if (Math.abs(dx) < threshold()) return show(0, true);
      gone = true;
      const side: SwipeSide = dx < 0 ? 'left' : 'right';
      if (still) return handler.current(side);
      show(Math.sign(dx) * window.innerWidth * 1.2, true);
      setTimeout(() => handler.current(side), 170);
    };
    const cancel = () => {
      if (start && sideways) show(0, true);
      start = null;
    };
    card.addEventListener('pointerdown', down);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', cancel);
    card.addEventListener('click', swallow, true);
    return () => {
      card.removeEventListener('click', swallow, true);
      card.removeEventListener('pointerdown', down);
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerup', up);
      card.removeEventListener('pointercancel', cancel);
      card.style.transform = '';
      card.style.transition = '';
      delete card.dataset.swipe;
    };
  }, [ref, enabled]);
}
