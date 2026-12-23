import React, { useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { businessUrl, isBusinessPage, careerUrl, catalogUrl, isCareerPage, isCatalogPage, isInnerPage, isOrientationPage, orientationUrl, ORIENTATION_ENABLED, withUtm } from '../../config/app';
import OrientationLink from './OrientationLink';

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

  function closeNavigation() {
    setOpen(false);
  }

  function handleEscape(event) {
    if (event.key === 'Escape' && open) {
      closeNavigation();
      menuToggle.current?.focus();
    }
  }

  const homeAnchor = anchor => isInnerPage ? withUtm(`/#${anchor}`) : `#${anchor}`;

  return (
    <header className="home-header" onKeyDown={handleEscape}>
      <div className="home-header-inner">
        <a href={isInnerPage ? withUtm('/') : '#home'} className="home-brand" aria-label="Evocons Academy – homepage">
          <span>evocons</span><span className="home-brand-academy">academy</span>
        </a>
        <button ref={menuToggle} className="home-menu-toggle" type="button" aria-expanded={open} aria-controls="home-navigation" aria-label={open ? 'Chiudi menu' : 'Apri menu'} onClick={() => open ? closeNavigation() : setOpen(true)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav id="home-navigation" className={open ? 'home-nav is-open' : 'home-nav'} aria-label="Navigazione principale">
          <a href={catalogUrl()} aria-current={isCatalogPage ? 'page' : undefined} onClick={closeNavigation}>Corsi</a>
          {ORIENTATION_ENABLED
            ? <a href={orientationUrl} aria-current={isOrientationPage ? 'page' : undefined} onClick={closeNavigation}>Orientamento</a>
            : <UnavailableItem>Orientamento</UnavailableItem>}
          <UnavailableItem disclosure>Competenze</UnavailableItem>
          <a href={homeAnchor('risorse')} onClick={closeNavigation}>Risorse</a>
          <a href={careerUrl} aria-current={isCareerPage ? 'page' : undefined} onClick={closeNavigation}>Sviluppo professionale</a>
          <a href={businessUrl} aria-current={isBusinessPage ? 'page' : undefined} onClick={closeNavigation}>Aziende</a>
        </nav>
        <OrientationLink className="home-button home-button-primary home-header-cta" />
      </div>
    </header>
  );
}
