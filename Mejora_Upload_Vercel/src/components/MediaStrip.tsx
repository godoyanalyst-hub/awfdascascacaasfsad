import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MEDIA_LOGOS } from '../data';

export default function MediaStrip() {
  const strip = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setManual(preference.matches);
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
    });
    observer.observe(strip.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="press-strip" ref={strip} aria-labelledby="press-heading">
      <div className="press-inner">
        <h2 className="sr-only" id="press-heading">Nuestros voceros y contenidos alcanzan las principales editoriales</h2>
        <div className="press-row">
          <div className="press-window" data-paused={paused} tabIndex={manual ? 0 : undefined}
            aria-label={manual ? 'Medios. Desplaza la lista horizontalmente' : undefined}
            role={manual ? 'group' : undefined}>
            {/* Las dos listas recorren exactamente su propio ancho, incluido el último separador. */}
            {[0, 1].map(copy => (
              <ul key={copy} aria-hidden={copy === 1}>
                {MEDIA_LOGOS.map(({ id, name, file }) => (
                  <li key={id} data-medium={id}>
                    <img src={file} alt={name} draggable={false} />
                    {id === 'df' && <img className="df-symbol" src={file} alt="" draggable={false} />}
                    {id === 'mega' && <span aria-hidden="true">{name}</span>}
                  </li>
                ))}
              </ul>
            ))}
          </div>
          <button type="button" onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Reanudar el desplazamiento de medios' : 'Pausar el desplazamiento de medios'}>
            {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
