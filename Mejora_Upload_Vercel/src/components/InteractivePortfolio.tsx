import { useState } from 'react';
import { CASE_STUDIES } from '../data';
import type { CaseStudy } from '../types';
import Pager, { usePaging } from './Pager';

const editorial: Record<string, { file: string; large?: string; alt: string; accent: string }> = {
  'cs-directv': { file: '/imagenes/satelite.webp', alt: 'Antena satelital frente a la cordillera', accent: 'Satelital Latam' },
  'cs-viva': { file: '/imagenes/arquitectura.jpg', large: '/imagenes/arquitectura-1600.avif', alt: 'Fachadas de edificios de oficinas', accent: 'Riesgo Reputacional' },
  'cs-manquehue': { file: '/imagenes/bolsa-de-comercio.jpg', alt: 'Reloj de la Bolsa de Comercio de Santiago', accent: 'Bolsa de Comercio' },
  'cs-innovagile': { file: '/imagenes/maqueta-viviendas.jpg', large: '/imagenes/maqueta-viviendas-grande.avif', alt: 'Manos con un compás sobre una maqueta de viviendas y un plano urbano', accent: 'educación inmobiliaria en Chile.' },
  'cs-aniversario-colegio': { file: '/imagenes/educacion.jpg', large: '/imagenes/educacion-1600.avif', alt: 'Libros de una biblioteca', accent: '90 años' },
  'cs-more-projects': { file: '/imagenes/santiago.jpg', alt: 'Vista de Santiago y los Andes', accent: 'proyectos confidenciales' }
};

const cases = CASE_STUDIES.filter(item => item.id !== 'cs-more-projects');
const area = (item: CaseStudy) => item.client.replace('Cliente área: ', '');

function CasePhoto({ study, active = true, detail = false }: { study: CaseStudy; active?: boolean; detail?: boolean }) {
  const photo = editorial[study.id];
  return (
    <picture className="case-photo" data-photo={study.id} aria-hidden={!active}>
      {photo.large && <source media="(min-width: 721px)" type="image/avif" srcSet={photo.large} />}
      <img src={photo.file} alt={photo.alt} draggable={false} decoding="async" loading={detail ? 'eager' : 'lazy'}
        fetchPriority={active ? 'auto' : 'low'} />
    </picture>
  );
}

function Title({ study, detail = false }: { study: CaseStudy; detail?: boolean }) {
  const { accent } = editorial[study.id];
  const Tag = detail ? 'h2' : 'h3';
  return (
    <Tag className="display case-title" data-title={study.id} id={detail ? 'panel-title' : undefined}>
      {study.title.slice(0, -accent.length)}<em>{accent}</em>
    </Tag>
  );
}

export function CaseDetail({ study }: { study: CaseStudy }) {
  const [count, unit] = study.stats.value.split(' ');
  return (
    <article className="case-detail" data-case={study.id}>
      <CasePhoto study={study} detail />
      <div className="case-reading">
        <p className="kicker">{area(study)} <span>·</span> {study.year}</p>
        <Title study={study} detail />
        {study.id === 'cs-more-projects' && <p className="archive-description">{study.description}</p>}
        <div className="case-explanation">
          <div>
            <h3>El Desafío Estratégico</h3>
            <p>{study.challenge}</p>
          </div>
          <div>
            <h3>La Solución &amp; Despliegue de Mejora</h3>
            <p>{study.solution}</p>
          </div>
        </div>
        <p className="result">
          {study.id === 'cs-directv' ? <><em>{count}</em> {unit.toLowerCase()}</> : study.result.replace(/^Resultados?: /, '')}
        </p>
      </div>
    </article>
  );
}

export default function InteractivePortfolio({ open }: { open: (id: string) => void }) {
  const [index, setIndex] = useState(() =>
    Math.max(0, cases.findIndex(study => '#' + study.id === location.hash))
  );
  const { controls, handlers } = usePaging(cases.length, index, setIndex);
  const item = cases[index];

  return (
    <section id="casos" className="cases" aria-labelledby="cases-title" aria-roledescription="carrusel">
      <div className="wrap columns" id="archivo-casos" {...handlers} data-case={item.id}>
        <div className="case-visual" data-swipe>
          {cases.map(study => <CasePhoto key={study.id} study={study} active={study === item} />)}
          <div className="case-sector">
            <p key={item.id}>{area(item)} <span>·</span> {item.year}</p>
          </div>
        </div>
        <div className="case-copy">
          <div className="case-heading">
            <h2 className="kicker" id="cases-title">Casos de éxito</h2>
            <Pager label="Caso" {...controls} />
          </div>
          <div className="slide-stack case-summary" aria-live="polite" aria-atomic="true">
            {cases.map(study => (
              <div key={study.id} aria-hidden={study !== item}>
                <Title study={study} />
                <p>{study.description}</p>
              </div>
            ))}
          </div>
          <button className="text-link" onClick={() => open(item.id)}>Ver detalles del caso</button>
        </div>
      </div>
    </section>
  );
}
