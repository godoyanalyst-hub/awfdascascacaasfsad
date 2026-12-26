import { useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

// Mide una vez a cada lado del cambio. La altura del contenido y la posición de
// lectura siguen la misma curva, incluso cuando se invierte el gesto a mitad.
export default function useDisclosureMotion(selector: string) {
  const section = useRef<HTMLElement>(null);
  const cancel = useRef<(() => void) | null>(null);
  useLayoutEffect(() => () => cancel.current?.(), []);

  function resize(update: () => void, reveal?: HTMLElement | null) {
    const root = section.current!;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>(selector));
    const from = nodes.map(node => node.getBoundingClientRect().height);
    const start = window.scrollY;
    cancel.current?.();
    root.dataset.resizing = '';
    flushSync(update);

    const sizes = nodes.map((node, i) => ({
      node, height: from[i], delta: node.getBoundingClientRect().height - from[i],
    })).filter(item => Math.abs(item.delta) > .01);

    // Desplazar solo lo imprescindible. Al cerrar se recupera la vista general
    // si parte de ella quedó bajo la cabecera fija.
    const bar = document.querySelector('.masthead')!.getBoundingClientRect().bottom;
    const room = window.innerHeight - bar;
    const bounds = root.getBoundingClientRect();
    const focus = bounds.height > room + 1 ? reveal : null;
    const rect = focus?.getBoundingClientRect() ?? bounds;
    const margin = focus ? Math.min(12, Math.max(0, (room - rect.height) / 2)) : 0;
    const above = rect.top - bar - margin;
    const below = rect.bottom - window.innerHeight + margin;
    let offset = Math.min(0, above);
    if (reveal && above >= 0) offset = rect.height > room ? above : Math.max(0, below);
    const distance = Math.abs(offset) > 1 ? offset : 0;
    const move = (progress: number) => {
      if (distance) window.scrollTo({ top: start + distance * progress, behavior: 'instant' });
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || (!sizes.length && !distance)) {
      move(1);
      delete root.dataset.resizing;
      return;
    }

    const events = new AbortController();
    let frame = 0;
    let follow = true;
    function finish() {
      cancelAnimationFrame(frame);
      events.abort();
      sizes.forEach(({ node }) => {
        node.style.removeProperty('height');
        delete node.dataset.sizing;
      });
      delete root.dataset.resizing;
      cancel.current = null;
    }
    cancel.current = finish;
    // La rueda, el teclado o el dedo siempre tienen prioridad sobre el ajuste.
    const options = { passive: true, signal: events.signal };
    const release = () => { follow = false; };
    window.addEventListener('wheel', release, options);
    window.addEventListener('pointerdown', release, options);
    window.addEventListener('touchmove', release, options);
    window.addEventListener('keydown', event => {
      if (event.key === 'Tab') finish();
      else release();
    }, options);
    window.addEventListener('click', event => {
      if (event.target instanceof Element && event.target.closest('a')) finish();
    }, options);
    const width = window.innerWidth;
    window.addEventListener('resize', () => {
      if (window.innerWidth !== width) finish();
    }, options);

    const duration = 300 + Math.min(120, Math.abs(distance) * .24);
    let last = performance.now();
    let elapsed = 0;
    function draw(now: number) {
      // Evita saltar al final si se pierde un fotograma al decodificar una foto.
      elapsed += Math.max(0, Math.min(now - last, 34));
      last = now;
      const t = Math.min(1, elapsed / duration);
      const progress = t * t * (3 - 2 * t);
      for (const { node, height, delta } of sizes) {
        node.style.height = (height + delta * progress) + 'px';
      }
      if (follow) move(progress);
      // Recupera el anclaje nativo después de pintar el último tamaño.
      frame = requestAnimationFrame(t < 1 ? draw : finish);
    }
    sizes.forEach(({ node }) => { node.dataset.sizing = ''; });
    draw(last);
  }
  return { section, resize };
}
