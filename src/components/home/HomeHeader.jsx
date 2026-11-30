import React, { useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { withUtm } from '../../config/app';
import OrientationLink from './OrientationLink';

const existingLinks = [
  ['Perché Academy', '#perche-academy'],
  ['A chi si rivolge', '#destinatari'],
  ['Come funziona', '#metodo'],
];

function UnavailableItem({ children, disclosure = false }) {
  return (
    <span className="home-nav-unavailable" aria-disabled="true" title="In preparazione">
      {children}{disclosure && <ChevronDown size={13} aria-hidden="true" />}
    </span>
  );
}

export default function HomeHeader() {
  const [open, setOpen] = useState(false);
  const menuToggle = useRef(null);
  const developmentMenu = useRef(null);

  function closeNavigation() {
    setOpen(false);
    if (developmentMenu.current) developmentMenu.current.open = false;
  }

  function handleEscape(event) {
    if (event.key !== 'Escape') return;
    if (developmentMenu.current?.open) {
      developmentMenu.current.open = false;
      developmentMenu.current.querySelector('summary')?.focus();
    } else if (open) {
      setOpen(false);
      menuToggle.current?.focus();
    }
  }

  return (
    <header className="home-header" onKeyDown={handleEscape}>
      <div className="home-header-inner">
        <a href="#home" className="home-brand" aria-label="Evocons Academy – homepage">
          <span>evocons</span><span className="home-brand-academy">academy</span>
        </a>
        <button ref={menuToggle} className="home-menu-toggle" type="button" aria-expanded={open} aria-controls="home-navigation" aria-label={open ? 'Chiudi menu' : 'Apri menu'} onClick={() => open ? closeNavigation() : setOpen(true)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav id="home-navigation" className={open ? 'home-nav is-open' : 'home-nav'} aria-label="Navigazione principale">
          <a href="#corsi" onClick={closeNavigation}>Corsi</a>
          {import.meta.env.DEV
            ? <a href={withUtm('/orientamento/')} onClick={closeNavigation}>Orientamento</a>
            : <UnavailableItem>Orientamento</UnavailableItem>}
          <UnavailableItem disclosure>Competenze</UnavailableItem>
          <UnavailableItem disclosure>Risorse</UnavailableItem>
          <details className="home-nav-group" ref={developmentMenu}>
            <summary>Sviluppo professionale <ChevronDown size={13} aria-hidden="true" /></summary>
            <ul>
              {existingLinks.map(([label, target]) => (
                <li key={target}><a href={target} onClick={closeNavigation}>{label}</a></li>
              ))}
            </ul>
          </details>
          <UnavailableItem disclosure>Aziende</UnavailableItem>
        </nav>
        <OrientationLink className="home-button home-button-primary home-header-cta" />
      </div>
    </header>
  );
}
