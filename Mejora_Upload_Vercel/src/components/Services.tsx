import { useState } from 'react';
import useDisclosureMotion from './useDisclosureMotion';
import { Mic, Newspaper, Plus, Search, ShieldCheck, Sparkle, type LucideIcon } from 'lucide-react';
import { SERVICES } from '../data';

const icons: Record<string, LucideIcon> = {
  'pr-prensa': Newspaper,
  'estrategia-digital': Search,
  'gestion-crisis': ShieldCheck,
  'media-training': Mic,
};

export default function Services({ select }: { select: (value: string) => void }) {
  const [active, setActive] = useState('');
  const { section, resize } = useDisclosureMotion('.columns, .service h3, .service-detail');

  return (
    <section ref={section} className="services" id="servicios" aria-labelledby="services-title">
      <div className="wrap columns">
        <div className="services-intro">
          <h2 id="services-title" className="display">Aporte para<br /> potenciar <em>tu Valor</em></h2>
          <p>Asesoría boutique de comunicación estratégica y posicionamiento reputacional.</p>
        </div>
        <div className="service-list">
          {SERVICES.map(service => {
            const expanded = service.id === active;
            const Icon = icons[service.id];
            return (
              <article className="service" key={service.id}>
                <h3>
                  <button aria-expanded={expanded} aria-controls={service.id}
                    onClick={event => resize(
                      () => setActive(expanded ? '' : service.id),
                      expanded ? null : event.currentTarget.closest('article'),
                    )}>
                    {Icon && (
                      <span className="service-icon" aria-hidden="true">
                        <Icon />
                        {Icon === Search && <Sparkle className="search-spark" />}
                      </span>
                    )}
                    <span>{service.title}</span>
                    <Plus className="service-toggle" aria-hidden="true" />
                  </button>
                </h3>
                <div className="service-detail" id={service.id} inert={!expanded}>
                  <div className="service-content">
                    <p>{service.shortDescription}</p>
                    <p>{service.description}</p>
                    <ul>{service.features.map(item => <li key={item}>{item}</li>)}</ul>
                    <a className="text-link" href="#contacto" onClick={() => select(service.id)}>Agendar consulta</a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
