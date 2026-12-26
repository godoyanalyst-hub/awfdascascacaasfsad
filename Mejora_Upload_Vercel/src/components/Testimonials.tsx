import { useState } from 'react';
import useDisclosureMotion from './useDisclosureMotion';
import { TESTIMONIALS } from '../data';
import Pager, { usePaging } from './Pager';

const excerpts = [
  TESTIMONIALS[0].text[1].split(';')[0] + '…',
  TESTIMONIALS[1].text[2].split('. ')[1],
  TESTIMONIALS[2].text[1]
];

export default function Testimonials() {
  const [index, setIndex] = useState(1);
  const [full, setFull] = useState(false);
  const { section, resize } = useDisclosureMotion('.columns, .quote-copy .slide-stack');
  const { controls, handlers } = usePaging(TESTIMONIALS.length, index, next => {
    if (!full) return setIndex(next);
    resize(() => {
      setFull(false);
      setIndex(next);
    });
  });

  return (
    <section ref={section} className="testimonials watermark" id="testimonios" aria-labelledby="testimonials-title" aria-roledescription="carrusel">
      <div className="wrap columns" {...handlers}>
        <div className="testimonials-intro">
          <h2 id="testimonials-title" className="display">La voz de <em>nuestros clientes</em></h2>
          <Pager label="Testimonio" {...controls} />
        </div>
        <div className="quote-copy">
          <div className="slide-stack" data-swipe aria-live="polite" aria-atomic="true">
            {TESTIMONIALS.map((author, i) => (
              <figure key={author.id} aria-hidden={i !== index}>
                <blockquote id={i === index ? 'quote-text' : undefined} className={full && i === index ? 'expanded' : undefined}>
                  {(full && i === index ? author.text : [excerpts[i]]).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </blockquote>
                <figcaption>
                  <strong>{author.name}</strong>
                  <span>{author.position}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <button className="read-more" aria-controls="quote-text" aria-expanded={full}
            onClick={event => resize(() => setFull(!full), full ? null : event.currentTarget.parentElement)}>{full ? 'Ver extracto' : 'Leer testimonio completo'}</button>
        </div>
      </div>
    </section>
  );
}
