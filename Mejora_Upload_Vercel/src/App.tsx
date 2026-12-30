import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import Header from './components/Header';
import BrandLogo from './components/BrandLogo';
import Services from './components/Services';
import DashboardCharts, { Directory } from './components/DashboardCharts';
import MediaStrip from './components/MediaStrip';
import InteractivePortfolio, { CaseDetail, CasePhoto } from './components/InteractivePortfolio';
import ContactForm from './components/ContactForm';
import Testimonials from './components/Testimonials';
import SiteInfo from './components/SiteInfo';
import { CASE_STUDIES, SUCCESS_CASES } from './data';
import originalPhoto from './assets/Fondo2.jpeg';

const featured = SUCCESS_CASES[0];

function Introduction({ open }: { open: (id: string) => void }) {
  return (
    <>
      <section className="hero" id="inicio" aria-labelledby="headline">
        <div className="hero-image">
          <img src="/imagenes/paulina-jade.webp" width="1188" height="1324" alt="" fetchPriority="high" />
          {/* El retrato original conserva el rostro. El color jade se aplica a la chaqueta. */}
          <img className="original" src={originalPhoto} width="879" height="980"
            alt="Paulina Vega durante una presentación, con micrófono en mano" fetchPriority="high" />
        </div>
        <div className="wrap hero-copy">
          <div className="byline"><strong>Paulina Vega</strong> <span>Periodista senior · Directora Mejora Comunicaciones</span></div>
          <h1 id="headline">La reputación ya no se construye solo ante las personas<span>.</span></h1>
          <p>También ante los sistemas que organizan la información del mundo.</p>
          <a href="#servicios" className="text-link">Ver servicios</a>
        </div>
        <MediaStrip />
      </section>
      <section className="wrap featured" aria-labelledby="featured-label">
        <article className="featured-story" id="destacado">
          <CasePhoto study={featured} />
          <div className="featured-info">
            <h2 className="kicker" id="featured-label">Caso destacado <span>·</span> {featured.year}</h2>
            <h3 id="featured-title">{featured.title}</h3>
            <p className="featured-impact">
              {featured.id === 'cs-aniversario-colegio'
                ? <><strong>{featured.stats.value.split(' ')[0]}</strong> publicaciones en el primer trimestre</>
                : featured.result}
            </p>
          </div>
          <button type="button" aria-haspopup="dialog" aria-describedby="featured-title"
            onClick={() => open(featured.id)}>Leer el caso</button>
        </article>
      </section>
      <section className="profile" id="perfil" aria-labelledby="perfil-nombre">
        <div className="wrap columns">
          <div>
            <h2 className="display" id="perfil-nombre">Paulina Vega <em>Periodista senior</em></h2>
            <p>Ayudo a empresas, instituciones y líderes a construir confianza a través de relatos relevantes, gestión de prensa de alto nivel y visibilidad en los espacios donde hoy se forma la percepción pública: medios de comunicación, buscadores e inteligencia artificial.</p>
            <a href="#contacto" className="text-link">Agendar consulta</a>
          </div>
          <img src="/imagenes/paulina-vega.jpeg" alt="Retrato de Paulina Vega" width="1818" height="1918" loading="lazy" />
        </div>
      </section>
    </>
  );
}

function panelFromHash() {
  const key = location.hash.slice(1);
  return CASE_STUDIES.some(item => item.id === key) || ['clientes', 'medios', 'privacidad', 'terminos'].includes(key)
    ? key : '';
}

function Panel({ id, close, navigate, open }: {
  open: (id: string) => void;
  id: string;
  close: () => void;
  navigate: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const exit = useRef<Animation | null>(null);
  const study = CASE_STUDIES.find(item => item.id === id);
  const directory = id === 'clientes' || id === 'medios';
  useLayoutEffect(() => {
    const dialog = ref.current!;
    // Un clic puede llegar antes de que termine el desplazamiento desde el menú.
    // Detenlo aquí para que el documento no siga moviéndose bajo la ficha.
    const pageY = window.scrollY;
    const width = window.innerWidth;
    const height = window.innerHeight;
    window.scrollTo({ top: pageY, behavior: 'instant' });
    dialog.showModal();
    dialog.querySelector<HTMLElement>('.case-reading, .masthead .close-panel')?.focus({ preventScroll: true });
    dialog.scrollTop = history.state?.scrollTop ?? 0;
    return () => {
      exit.current?.cancel();
      dialog.close();
      // Al girar el dispositivo se conserva la posición calculada para la nueva pantalla.
      if (width === window.innerWidth && height === window.innerHeight) {
        window.scrollTo({ top: pageY, behavior: 'instant' });
      }
    };
  }, []);

  function dismiss() {
    if (exit.current) return;
    // Solo se revela la página de fondo al volver a una vista que ya se estaba leyendo.
    if (!history.state?.fromPage || id === 'cs-more-projects' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      close();
      return;
    }
    const dialog = ref.current!;
    exit.current = dialog.animate([{ opacity: getComputedStyle(dialog).opacity }, { opacity: 0 }], {
      duration: 145, easing: 'ease-out', fill: 'forwards',
    });
    exit.current.onfinish = close;
  }

  return (
    <dialog className="panel" ref={ref} aria-labelledby="panel-title"
      onCancel={event => { event.preventDefault(); dismiss(); }}>
      <Header onClose={study ? undefined : dismiss} active={directory || id === 'cs-more-projects' ? 'resultados' : study ? 'casos' : ''} onNavigate={navigate} />
      <div className="panel-body">
        {study ? (
          <CaseDetail study={study} onClose={dismiss} />
        ) : directory ? (
          <Directory initialTab={id} onArchive={clientPage => {
            history.replaceState({ ...history.state, clientPage, scrollTop: ref.current?.scrollTop }, '');
            open('cs-more-projects');
          }} />
        ) : <SiteInfo privacy={id === 'privacidad'} />}
      </div>
    </dialog>
  );
}

// Completa solo los últimos píxeles del recorrido en la dirección de la rueda.
// El navegador mantiene el control del gesto, del teclado y de los enlaces.
function useSectionAlignment() {
  useEffect(() => {
    if (!('onscrollend' in document)) return;
    const desktop = matchMedia('(min-width: 901px) and (min-height: 600px) and (orientation: landscape) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const sections = document.querySelectorAll<HTMLElement>('main > section[id], #contacto');
    const bar = document.querySelector<HTMLElement>('.masthead')!;
    let direction = 0;
    let lastWheel = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.target instanceof Element && event.target.closest('[data-resizing]')) {
        direction = 0;
        return;
      }
      direction = event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) ? 0 : Math.sign(event.deltaY);
      lastWheel = event.timeStamp;
    };
    const clear = () => { direction = 0; };
    const align = (event: Event) => {
      const sign = direction;
      direction = 0;
      if (!sign || !desktop.matches || event.timeStamp - lastWheel > 350) return;
      if (document.querySelector('dialog[open], [data-resizing], .contact-grid:focus-within')) return;
      const top = bar.getBoundingClientRect().bottom;
      const room = window.innerHeight - top;
      const reach = Math.min(112, room * .14);
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        const distance = rect.top - top;
        if (rect.height <= room + 1 && distance * sign > 1 && Math.abs(distance) <= reach) {
          window.scrollBy({ top: distance, behavior: 'smooth' });
          break;
        }
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    document.addEventListener('scrollend', align);
    document.addEventListener('pointerdown', clear);
    document.addEventListener('keydown', clear);
    return () => {
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('scrollend', align);
      document.removeEventListener('pointerdown', clear);
      document.removeEventListener('keydown', clear);
    };
  }, []);
}

// Al girar el teléfono o la tablet la portada cambia de altura. Conserva el punto de
// lectura dentro de la sección, incluso si se llegó deslizando y no por menú.
function useMobileReadingPosition() {
  useLayoutEffect(() => {
    if (!navigator.maxTouchPoints || !('ResizeObserver' in window)) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section, #contacto'));
    const header = document.querySelector<HTMLElement>('.masthead')!;
    const layout = () => {
      const start = window.scrollY - header.getBoundingClientRect().height;
      return sections.map(node => {
        const rect = node.getBoundingClientRect();
        return { top: rect.top + start, height: rect.height };
      });
    };
    let width = window.innerWidth;
    let y = window.scrollY;
    let previous = layout();
    const remember = () => {
      if (width === window.innerWidth) y = window.scrollY;
    };
    const observer = new ResizeObserver(() => {
      const next = layout();
      // Ignora los cambios de altura del teclado y de la barra del navegador.
      if (Math.abs(window.innerWidth - width) > 32) {
        const index = previous.findIndex(section => section.top + section.height > y + 1);
        if (index !== -1) {
          const fraction = Math.max(0, (y - previous[index].top) / previous[index].height);
          window.scrollTo({top: next[index].top + fraction * next[index].height, behavior: 'instant'});
        }
      }
      previous = next;
      width = window.innerWidth;
      remember();
    });
    sections.forEach(section => observer.observe(section));
    window.addEventListener('scroll', remember, {passive: true});
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', remember);
    };
  }, []);
}

export default function App() {
  const [panel, setPanel] = useState(panelFromHash);
  const [interest, setInterest] = useState('pr-prensa');
  useSectionAlignment();
  useMobileReadingPosition();

  useEffect(() => {
    const sync = () => setPanel(panelFromHash());
    window.addEventListener('hashchange', sync);
    const initial = document.getElementById(location.hash.slice(1));
    if (initial) initial.scrollIntoView({behavior: 'instant'});
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const open = (id: string) => {
    history.pushState({ fromPage: true }, '', '#' + id);
    setPanel(id);
  };
  const returnTo = (hash: string, behavior: ScrollBehavior = 'instant') => {
    setPanel('');
    history.replaceState(null, '', hash);
    requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior }));
  };
  const close = () => {
    if (history.state?.fromPage) {
      history.back();
      return;
    }
    // Si la ficha llegó por un enlace compartido, vuelve a su sección en la web.
    if (['clientes', 'medios', 'cs-more-projects'].includes(panel)) returnTo('#resultados');
    else returnTo(panel.startsWith('cs-') ? '#casos' : '#contacto');
  };
  const navigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    returnTo(event.currentTarget.hash, 'auto');
  };

  return (
    <>
      <a className="skip" href="#inicio">Saltar al contenido</a>
      <Header />
      <main>
        <Introduction open={open} />
        <Services select={setInterest} />
        <InteractivePortfolio open={open} />
        <DashboardCharts open={() => open('clientes')} />
        <Testimonials />
      </main>
      <section className="contact" id="contacto" aria-labelledby="contact-title">
        <div className="wrap">
          <ContactForm interest={interest} setInterest={setInterest} />
          <footer>
            <a href="#inicio" aria-label="Mejora Comunicaciones, volver al inicio"><BrandLogo /></a>
            <div>
              <button onClick={() => open('privacidad')}>Aviso de Privacidad</button>
              <button onClick={() => open('terminos')}>Términos de Servicio</button>
            </div>
            <p>© {new Date().getFullYear()} Mejora Comunicaciones.</p>
          </footer>
        </div>
      </section>
      {panel && <Panel key={panel === 'medios' ? 'clientes' : panel} open={open} id={panel} close={close} navigate={navigate} />}
    </>
  );
}
