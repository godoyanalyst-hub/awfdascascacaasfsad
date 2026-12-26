import { useCallback, useEffect, useRef, type PointerEvent, type KeyboardEvent } from 'react';
import { animate, motionValue } from 'motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// El desplazamiento se mide en páginas. El teclado y los botones siguen disponibles
// mientras se completa un gesto, sin esperar a que termine la animación.
function createTrack() {
  const position = motionValue(0);
  let stage: HTMLElement | null = null;
  let slides: HTMLElement[] = [];

  function reset() {
    position.stop();
    stage?.removeAttribute('data-dragging');
    slides.forEach(slide => slide.style.removeProperty('transform'));
    stage = null;
    slides = [];
  }
  position.on('change', value => {
    const count = slides.length;
    slides.forEach((slide, index) => {
      const delta = index - value;
      const offset = delta - Math.round(delta / count) * count;
      slide.style.transform = `translate3d(${100 * offset}%,0,0)`;
    });
  });
  function start(node: HTMLElement, current: number) {
    position.stop();
    if (node !== stage) {
      reset();
      stage = node;
      slides = Array.from(stage.querySelectorAll<HTMLElement>(':scope > [aria-hidden]'));
      stage.dataset.dragging = '';
      position.jump(current);
    }
    return position.get();
  }
  function settle(target: number, velocity: number) {
    if (!stage) return;
    animate(position, target, {
      type: 'spring', stiffness: 515, damping: 45, velocity,
      restDelta: .001, restSpeed: .02, onComplete: reset,
    });
  }
  return { start, reset, position, settle };
}

type Gesture = {
  id: number; x: number; y: number; last: number; time: number;
  speed: number; origin: number; width: number; active: boolean;
};

export function usePaging(total: number, current: number, select: (index: number) => void) {
  const gesture = useRef<Gesture | null>(null);
  const track = useRef<ReturnType<typeof createTrack> | null>(null);
  useEffect(() => () => track.current?.reset(), []);
  function move(delta: number) {
    gesture.current = null;
    track.current?.reset();
    select((current + delta + total) % total);
  }
  function release(event: PointerEvent<HTMLElement>) {
    // En pantallas táctiles, el hijo pierde la captura implícita al cederla al carrusel.
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return;
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    gesture.current = null;
    if (!g.active) return;
    const dx = g.x - event.clientX;
    const speed = event.type !== 'pointerup' || event.timeStamp - g.time > 80 ? 0 : g.speed;
    const projected = dx + speed * 110;
    const step = event.type === 'pointerup' && Math.abs(dx) > 15 && dx * projected > 0 && Math.abs(projected) > Math.min(76, g.width * .2)
      ? Math.sign(projected) : 0;
    if (step) select((current + step + total) % total);
    const reel = track.current;
    if (reel) {
      const start = current + Math.round((g.origin - current) / total) * total;
      reel.settle(start + step, Math.max(-5, Math.min(5, speed * 1000 / g.width)));
    }
  }
  // Tras un deslizamiento rápido, el navegador puede consumir el siguiente toque
  // para detener la inercia. Solo el gesto horizontal del carrusel se gestiona aquí.
  const bindSwipe = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const horizontal = (event: TouchEvent) => {
      if (gesture.current?.active && event.touches.length === 1 && event.cancelable) event.preventDefault();
    };
    node.addEventListener('touchmove', horizontal, { passive: false });
    return () => node.removeEventListener('touchmove', horizontal);
  }, []);

  const handlers = {
    ref: bindSwipe,
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const target = event.target as HTMLElement;
      if (!event.isPrimary || event.button !== 0 || target.closest('button, a')) return;
      if (event.pointerType === 'mouse' && !target.closest('.case-visual')) return;
      gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, last: event.clientX,
        time: event.timeStamp, speed: 0, width: 0, origin: current, active: false };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const g = gesture.current;
      if (!g || g.id !== event.pointerId) return;
      if (event.pointerType === 'mouse' && event.buttons === 0) {
        gesture.current = null;
        track.current?.reset();
        return;
      }
      const dx = g.x - event.clientX;
      if (!g.active) {
        const dy = g.y - event.clientY;
        if (Math.hypot(dx, dy) < 8) return;
        const stage = event.currentTarget.querySelector<HTMLElement>('[data-swipe]');
        if (!stage || Math.abs(dx) < Math.abs(dy) * 1.35) {
          gesture.current = null;
          return;
        }
        event.currentTarget.setPointerCapture(g.id);
        g.width = stage.clientWidth;
        g.active = true;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          track.current ??= createTrack();
          g.origin = track.current.start(stage, current);
        }
      }
      const dt = Math.max(event.timeStamp - g.time, 1);
      g.speed = .35 * g.speed + .65 * (g.last - event.clientX) / dt;
      g.time = event.timeStamp;
      g.last = event.clientX;
      track.current?.position.set(g.origin + Math.max(-1, Math.min(1, dx / g.width)));
    },
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
    onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
  };
  return { handlers, controls: {total, current, move} };
}

interface PagerProps {
  total: number;
  current: number;
  move: (delta: number) => void;
  label: string;
}

export default function Pager({ total, current, move, label }: PagerProps) {
  return (
    <div role="group" aria-label={label + ' ' + (current + 1) + ' de ' + total} className="pager">
      <button type="button" onClick={() => move(-1)} aria-label={label + ' anterior'}><ChevronLeft /></button>
      <span aria-live="polite" aria-atomic="true">{current + 1} de {total}</span>
      <button type="button" onClick={() => move(1)} aria-label={label + ' siguiente'}><ChevronRight /></button>
    </div>
  );
}
