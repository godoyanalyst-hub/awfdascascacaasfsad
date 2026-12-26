import { useLayoutEffect, useState, useRef, type KeyboardEvent } from 'react';
import { CLIENTS, MEDIA } from '../data';
import Pager, { usePaging } from './Pager';

const STATS = [
  { value: '+20', label: 'Años de experiencia' },
  { value: '+35', label: 'Clientes impactados' },
  { value: '+95', label: 'Voceros entrenados' },
  { value: '+$2M', label: 'En ahorro de publicity mensual' },
];

const pageSize = 6;
const pages = Array.from({ length: Math.ceil(CLIENTS.length / pageSize) }, (_, i) =>
  CLIENTS.slice(i * pageSize, (i + 1) * pageSize));
type Tab = 'clientes' | 'medios';

export function Directory({ initialTab, onArchive }: { initialTab: Tab; onArchive: (page: number) => void }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [page, setPage] = useState<number>(() => history.state?.clientPage ?? 0);
  const { handlers, controls } = usePaging(pages.length, page, setPage);
  const tablist = useRef<HTMLDivElement>(null);
  const clients = tab === 'clientes';

  useLayoutEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  function choose(next: Tab) {
    setTab(next);
    history.replaceState(history.state, '', '#' + next);
  }

  function keydown(event: KeyboardEvent) {
    if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const next = event.key === 'Home' || (event.key !== 'End' && !clients) ? 'clientes' : 'medios';
      choose(next);
      tablist.current?.querySelector<HTMLButtonElement>('#tab-' + next)?.focus();
    }
  }

  return (
    <div className="directory watermark">
      <div className="wrap columns">
        {clients ? (
          <div className="directory-heading fade" key="clientes">
            <p className="kicker">Empresas de diversos sectores</p>
            <h2 id="panel-title" className="display">Han confiado<br /> en este servicio <em>personalizado</em></h2>
          </div>
        ) : (
          <div className="directory-heading media-heading fade" key="medios">
            <h2 id="panel-title" className="display">Nuestros voceros y contenidos alcanzan <em>las principales editoriales</em></h2>
          </div>
        )}
        <div role="tablist" ref={tablist} onKeyDown={keydown} aria-label="Directorio">
          {(['clientes', 'medios'] as const).map(name => (
            <button type="button" role="tab" key={name} id={'tab-' + name}
              aria-selected={tab === name} tabIndex={tab === name ? 0 : -1} aria-controls="directorio"
              onClick={() => choose(name)}>{name === 'clientes' ? 'Clientes' : 'Medios'}</button>
          ))}
        </div>
        <div className="directory-list" role="tabpanel" id="directorio" aria-labelledby={'tab-' + tab} tabIndex={0} {...(clients ? handlers : {})}>
          <div className="slide-stack" data-swipe aria-live="polite" aria-atomic="true">
            {(clients ? pages : [MEDIA]).map((entries, i) => (
              <ul key={tab + i} aria-hidden={clients && page !== i}>
                {entries.map(name => <li key={name}>{name}</li>)}
              </ul>
            ))}
          </div>
          {clients && <div className="directory-bottom">
            <Pager label="Página" {...controls} />
            <button className="archive-link" onClick={() => onArchive(page)}>Explorar +100 proyectos confidenciales</button>
          </div>}
        </div>
      </div>
    </div>
  );
}

export default function DashboardCharts({ open }: { open: () => void }) {
  return (
    <section className="dark impact" id="resultados" aria-labelledby="results-title">
      <img loading="lazy" className="skyline" src="/imagenes/santiago.jpg" alt="" width="2592" height="1456" />
      <div className="wrap columns">
        <div>
          <h2 className="display" id="results-title">Impacto <em>Consolidado</em></h2>
          <button className="text-link" onClick={open}>Explorar Clientes</button>
        </div>
        <dl>{STATS.map(stat => (
          <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
        ))}</dl>
      </div>
    </section>
  );
}
