import { useEffect, useRef, useState, type MouseEventHandler } from 'react';
import { ArrowLeft, ArrowUpRight, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo';

const sections = [
  ['perfil', 'Perfil'], ['servicios', 'Servicios'], ['casos', 'Casos'], ['resultados', 'Clientes'], ['testimonios', 'Testimonios']
];

interface HeaderProps {
  onClose?: () => void;
  active?: string;
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
}

export default function Header({ onClose, active, onNavigate }: HeaderProps) {
  const panel = Boolean(onNavigate);
  const [menuState, setMenuState] = useState<'closed' | 'open' | 'closing'>('closed');
  const menu = menuState === 'open';
  function hideMenu() {
    setMenuState(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'closed' : 'closing');
  }
  const [section, setSection] = useState('');
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (panel) return;
    const targets = [...sections.map(([id]) => id), 'contacto']
      .map(id => document.getElementById(id)!);
    let observer: IntersectionObserver;
    function observe() {
      observer?.disconnect();
      const line = Math.round(window.innerHeight * .36);
      // Una franja bajo la cabecera evita medir todas las secciones al desplazarse.
      observer = new IntersectionObserver(() => {
        const current = targets.find(node => {
          const rect = node.getBoundingClientRect();
          return rect.top <= line && rect.bottom > line;
        });
        setSection(current?.id ?? '');
      }, {rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px 0px`});
      targets.forEach(target => observer.observe(target));
    }
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [panel]);

  useEffect(() => {
    if (!menu) return;
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) hideMenu();
    };
    const width = window.innerWidth;
    const close = () => { if (window.innerWidth !== width) setMenuState('closed'); };
    window.addEventListener('pointerdown', outside);
    window.addEventListener('focusin', outside);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('focusin', outside);
      window.removeEventListener('resize', close);
    };
  }, [menu]);

  const navigate: MouseEventHandler<HTMLAnchorElement> = event => {
    if (menu) hideMenu();
    onNavigate?.(event);
  };

  return (
    <header className="masthead" ref={header} onKeyDown={event => {
      if (menu && event.key === 'Escape') {
        event.preventDefault();
        hideMenu();
        toggle.current?.focus();
      }
    }}>
      <div className="wrap masthead-inner">
        <a className="home-link" href="#inicio" aria-label="Mejora Comunicaciones, inicio" onClick={navigate}>
          <BrandLogo />
        </a>
        <a className="talk" href="#contacto" onClick={navigate}>
          Conversemos <ArrowUpRight aria-hidden="true" />
        </a>
        <button ref={toggle} className="mobile-toggle" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menu} aria-controls={panel ? 'panel-menu' : 'menu'} onClick={() => menu ? hideMenu() : setMenuState('open')}>
          {menu ? <X /> : <Menu />}
        </button>
        <nav id={panel ? 'panel-menu' : 'menu'} aria-label="Principal"
          className={menu ? 'is-open' : menuState === 'closing' ? 'is-closing' : ''}
          onTransitionEnd={event => {
            if (event.target === event.currentTarget && menuState === 'closing' && event.propertyName === 'visibility') {
              setMenuState('closed');
            }
          }}>
          {sections.map(([id, label]) => (
            <a href={'#' + id} key={id} aria-current={(active ?? section) === id ? 'location' : undefined}
              onClick={navigate}>{label}</a>
          ))}
        </nav>
        {onClose && <button type="button" className="close-panel" aria-label="Volver" onClick={onClose}>
          <ArrowLeft aria-hidden="true" /><span>Volver</span>
        </button>}
      </div>
    </header>
  );
}
