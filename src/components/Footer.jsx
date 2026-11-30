import React from 'react';
import { ArrowUpRight, Linkedin } from 'lucide-react';
import { catalogUrl, contactUrl, evoconsUrl, isInnerPage, withEvoconsUtm, withUtm } from '../config/app';

const footerGroups = [
  {
    title: 'Corsi',
    links: [
      { label: 'Artificial Intelligence', discipline: 'ai' },
      { label: 'Data Analytics', discipline: 'data-analytics' },
      { label: 'Cybersecurity', discipline: 'cybersecurity' },
      { label: 'Tutti i corsi', discipline: 'all' },
    ],
  },
  {
    title: 'Percorsi',
    links: [
      { label: 'Orientamento', devPath: '/orientamento/' },
      { label: 'AI Literacy Assessment', anchor: 'assessment' },
      { label: 'Sviluppo professionale', anchor: 'sviluppo-professionale' },
      { label: 'Per le aziende', anchor: 'aziende' },
    ],
  },
  {
    title: 'Risorse',
    links: [
      { label: 'Guide e articoli', anchor: 'risorse' },
      { label: 'Casi di studio' },
      { label: 'Webinar' },
      { label: 'Newsletter' },
    ],
  },
  {
    title: 'Evocons Academy',
    links: [
      { label: 'Chi siamo', anchor: 'perche-academy' },
      { label: 'Il metodo', anchor: 'metodo' },
      { label: 'I formatori', anchor: 'formatori' },
      { label: 'Contatti', external: contactUrl },
    ],
  },
];

function FooterLink({ label, discipline, anchor, devPath, external, onSelectDiscipline }) {
  if (discipline) {
    return (
      <a href={catalogUrl(discipline)} onClick={event => {
        if (onSelectDiscipline && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          event.preventDefault();
          onSelectDiscipline(discipline);
        }
      }}>{label}</a>
    );
  }
  if (anchor) return <a href={isInnerPage ? withUtm(`/#${anchor}`) : `#${anchor}`}>{label}</a>;
  if (devPath && import.meta.env.DEV) return <a href={withUtm(devPath)}>{label}</a>;
  if (external) return <a href={withEvoconsUtm(external)} referrerPolicy="no-referrer">{label}</a>;

  return <span className="footer-link-unavailable" aria-disabled="true">{label} <small>In preparazione</small></span>;
}

export default function Footer({ onSelectDiscipline }) {
  return (
    <footer className="academy-footer" aria-label="Informazioni Evocons Academy">
      <div className="academy-home-container footer-top">
        <div className="footer-intro">
          <a href={isInnerPage ? withUtm('/') : '#home'} className="home-brand footer-brand" aria-label="Evocons Academy – homepage">
            <span>evocons</span><span className="home-brand-academy">academy</span>
          </a>
          <p>Formazione sulle competenze digitali per persone e aziende.</p>
          <p className="footer-online">Online, ovunque tu sia.</p>
          <a className="footer-social" href="https://it.linkedin.com/company/evocons" aria-label="EvoCons su LinkedIn" referrerPolicy="no-referrer">
            <Linkedin size={19} aria-hidden="true" />
          </a>
          <p className="footer-ecosystem">Evocons Academy è parte dell’ecosistema Evocons.</p>
          <a className="footer-corporate" href={withEvoconsUtm(evoconsUrl)} referrerPolicy="no-referrer">
            Scopri Evocons <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <nav className="footer-navigation" aria-label="Navigazione nel piè di pagina">
          {footerGroups.map(({ title, links }) => (
            <div className="footer-links" key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map(link => <li key={link.label}><FooterLink {...link} onSelectDiscipline={onSelectDiscipline} /></li>)}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="academy-home-container footer-bottom">
        <p>© {new Date().getFullYear()} Evocons Academy · EvoCons S.r.l.s.</p>
        <a href={withUtm('/privacy')}>Privacy</a>
      </div>
    </footer>
  );
}
