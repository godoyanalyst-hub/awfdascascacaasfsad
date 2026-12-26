import { useState } from 'react';
import useDisclosureMotion from './useDisclosureMotion';
import { Plus } from 'lucide-react';
import { SERVICES } from '../data';

export default function Services({ select }: { select: (value: string) => void }) {
  const [active, setActive] = useState('');
  const { section, resize } = useDisclosureMotion('.columns, .service h3, .service-detail');

  return (
    <section ref={section} className="services watermark" id="servicios" aria-labelledby="services-title">
      <div className="wrap columns">
        <div className="services-intro">
          <h2 id="services-title" className="display">Aporte para<br /> potenciar <em>tu Valor</em></h2>
          <p>Asesoría boutique de comunicación estratégica y posicionamiento reputacional.</p>
        </div>
        <div className="service-list">
          {SERVICES.map(service => {
            const expanded = service.id === active;
            return (
              <article className="service" key={service.id}>
                <h3>
                  <button aria-expanded={expanded} aria-controls={service.id}
                    onClick={event => resize(
                      () => setActive(expanded ? '' : service.id),
                      expanded ? null : event.currentTarget.closest('article'),
                    )}>
                    <span>{service.title}</span><Plus />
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
