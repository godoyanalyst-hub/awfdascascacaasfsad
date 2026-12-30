import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, ChevronDown, Copy } from 'lucide-react';
import { EMAIL, SERVICES } from '../data';

const preview = import.meta.env.MODE === 'demo';

// La lista nativa y el envío conservan el nombre completo de cada servicio.
const compactInterest: Record<string, string> = {
  'pr-prensa': 'Prensa y RR. PP.',
  'estrategia-digital': 'SEO, GEO e IA',
  'gestion-crisis': 'Gestión de crisis',
  'media-training': 'Media Training',
  otros: 'Otra consulta',
};

const options = [
  ...SERVICES.map(service => ({
    id: service.id,
    label: service.id === 'estrategia-digital' ? 'Generación de contenido SEO, GEO e IA' : service.title
  })),
  { id: 'otros', label: 'Otra consulta / Asesoría General' }
];

type Props = { interest: string; setInterest: (value: string) => void };
type Errors = Partial<Record<'name' | 'email' | 'message', string>>;

function DirectContact() {
  const [copy, setCopy] = useState<'ready' | 'copied' | 'manual'>('ready');
  const address = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (copy === 'ready') return;
    const timer = setTimeout(() => setCopy('ready'), 3200);
    return () => clearTimeout(timer);
  }, [copy]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopy('copied');
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      setCopy('manual');
    }
  }

  return (
    <div className="contact-info">
      <div className="contact-intro">
        <h2 id="contact-title" className="display">Conversemos. <em>Agenda una reunión.</em></h2>
      </div>
      <div className="direct">
        <h3 className="kicker">Contacto directo</h3>
        <a href={'mailto:' + EMAIL}>
          <span ref={address}>{EMAIL.split('@')[0]}<wbr />@{EMAIL.split('@')[1]}</span>
        </a>
        <button className="copy" type="button" onClick={copyEmail} aria-label="Copiar correo electrónico" title="Copiar correo electrónico">
          {copy === 'copied' ? <Check /> : <Copy />}
        </button>
        <small role="status">{copy === 'copied' ? '¡Copiado!' : copy === 'manual' ? 'Copia el correo seleccionado' : ''}</small>
      </div>
    </div>
  );
}

export default function ContactForm({ interest, setInterest }: Props) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'ready' | 'sending' | 'success' | 'error'>('ready');
  const sending = status === 'sending';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (name: string) => String(fields.get(name) || '').trim();
    const invalid: Errors = {};
    if (!value('name')) invalid.name = 'El nombre es obligatorio.';
    if (!value('email')) invalid.email = 'El correo electrónico es obligatorio.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value('email')) || !form.querySelector<HTMLInputElement>('#email')!.validity.valid) {
      invalid.email = 'Formato de correo electrónico inválido.';
    }
    if (!value('message')) invalid.message = 'Por favor, describe brevemente tu requerimiento.';
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      form.querySelector<HTMLElement>('#' + first)?.focus();
      return;
    }
    if (preview) {
      setStatus('success');
      return;
    }
    setStatus('sending');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          Nombre: value('name'), Empresa: value('company') || 'No especificada',
          Correo: value('email'), 'Área de Interés': options.find(option => option.id === interest)?.label,
          Mensaje: value('message'), _subject: 'Nuevo mensaje - Mejora Comunicaciones'
        })
      });
      const data = await response.json();
      if (!response.ok || String(data.success) !== 'true') throw new Error('FormSubmit');
      setStatus('success');
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timer);
    }
  }

  const validation = (name: keyof Errors) => ({
    id: name, name, required: true,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? name + '-error' : undefined,
    onChange: () => {
      if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }));
    }
  });

  return (
    <div className="columns contact-grid" id="contacto-seccion">
      <DirectContact />
      {status === 'success' ? (
        <div className="confirmation fade" role="status">
          <h3>{preview ? 'Prueba completada' : 'Mensaje Recibido'}</h3>
          <p>{preview
            ? 'El formulario se validó en tu dispositivo. Esta vista previa no envía mensajes.'
            : 'Gracias por tu interés. Revisaré tus requerimientos detalladamente y me pondré en contacto contigo a la brevedad.'}</p>
          <button onClick={() => setStatus('ready')} className="text-link" autoFocus>Enviar otro mensaje</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate aria-busy={sending}>
          <fieldset disabled={sending}>
            <div className="name-row">
              <label htmlFor="name">
                <input {...validation('name')} type="text" placeholder=" " autoComplete="name" />
                <span className="field-title">Nombre completo</span>
                {errors.name && <small id="name-error" role="alert">{errors.name}</small>}
              </label>
              <label htmlFor="company">
                <input type="text" name="company" id="company" placeholder=" " autoComplete="organization" />
                <span className="field-title">Empresa (opcional)</span>
              </label>
            </div>
            <label htmlFor="email">
              <input {...validation('email')} type="email" placeholder=" " autoComplete="email" />
              <span className="field-title">Correo electrónico</span>
              {errors.email && <small id="email-error" role="alert">{errors.email}</small>}
            </label>
            <label htmlFor="interest">Área de interés
              <span className="service-select">
                <span className="selection" aria-hidden="true">
                  <span>{options.find(option => option.id === interest)?.label}</span>
                  <span className="compact">{compactInterest[interest]}</span>
                </span>
                <select id="interest" value={interest} name="interest" onChange={e => setInterest(e.target.value)}>
                  {options.map(option => <option value={option.id} key={option.id}>{option.label}</option>)}
                </select>
                <ChevronDown />
              </span>
            </label>
            <label htmlFor="message">
              <textarea {...validation('message')} rows={3} placeholder=" " />
              <span className="field-title">Describe tu proyecto<span className="long-prompt"> o requerimiento actual</span>...</span>
              {errors.message && <small id="message-error" role="alert">{errors.message}</small>}
            </label>
          </fieldset>
          {status === 'error' && <p role="alert" className="send-error">Hubo un error al enviar el mensaje. Por favor, intenta de nuevo o <a href={'mailto:' + EMAIL}>escríbenos directamente al correo</a>.</p>}
          <button type="submit" className="submit" disabled={sending}>
            {sending ? 'Enviando...' : 'Solicitar evaluación estratégica'}
          </button>
        </form>
      )}
    </div>
  );
}
