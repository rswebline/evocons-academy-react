import React, { useEffect, useState } from 'react';
import { Building2, UserRound, Copy, Mail, Linkedin } from 'lucide-react';
import { API_BASE_URL, businessUrl, catalogUrl, linkedInUrl, ORIENTATION_ENABLED, orientationUrl, withUtm } from '../config/app';
import './ContactPage.css';

const address = 'academy@evocons.it';
const params = new URLSearchParams(window.location.search);
const slug = params.get('corso');
const options = [
  ['persona', UserRound, 'Per me'],
  ['azienda', Building2, 'Per la mia azienda'],
];

function useCourseTitle() {
  const [title, setTitle] = useState('');
  useEffect(() => {
    if (!slug || !/^[a-z0-9-]{1,160}$/.test(slug)) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(API_BASE_URL + '/academy/courses/' + slug + '/details', { signal: controller.signal });
        if (!response.ok) return;
        const { data } = await response.json();
        if (data?.slug === slug && typeof data.title === 'string') setTitle(data.title.trim());
      } catch {
        // Il contatto generico resta disponibile anche senza catalogo.
      }
    }
    load();
    return () => controller.abort();
  }, []);
  return title;
}

function mailLink(company, title) {
  const subject = company ? 'Academy for Business – Formazione a catalogo per il team' : 'EvoCons Academy – Informazioni sui corsi';
  const lines = company ? [
    'vorrei approfondire la formazione per il nostro team.',
    'Azienda e ruoli coinvolti: ',
    'Corso o ambito di interesse: ' + title,
    'Attività e strumenti utilizzati: ',
    'Risultato formativo atteso: ',
  ] : [
    title ? 'vorrei informazioni sul corso ' + title + '.' : 'vorrei informazioni sui percorsi di EvoCons Academy.',
    'Competenze che vorrei sviluppare: ',
    'La mia domanda: ',
  ];
  const body = ['Buongiorno,', ...lines, '', 'Grazie.'].join('\r\n');
  return 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
}

export default function ContactPage() {
  const [company, setCompany] = useState(params.get('tipo') === 'azienda');
  const [feedback, setFeedback] = useState('');
  const title = useCourseTitle();

  function choose(type) {
    setCompany(type === 'azienda');
    const url = new URL(window.location.href);
    url.searchParams.set('tipo', type);
    window.history.replaceState(window.history.state, '', url);
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setFeedback('Indirizzo copiato.');
    } catch {
      setFeedback('Seleziona l’indirizzo e copialo manualmente.');
    }
  }

  return <main className="academy-editorial-page contacts">
    <div className="academy-home-container">
      <nav aria-label="Percorso di navigazione"><a href={withUtm('/')}>Home</a> / <strong aria-current="page">Contatti</strong></nav>
      <h1>Come possiamo <span>aiutarti?</span></h1>
      <div className="contact-grid">
        <section>
          <div className="contact-choice" role="group" aria-label="Per chi cerchi una soluzione?">
            {options.map(([type, Icon, label]) => <button key={type} type="button" onClick={() => choose(type)}
              aria-pressed={company === (type === 'azienda')}><Icon aria-hidden="true" />{label}</button>)}
          </div>
          <div className="contact-message">
            <div aria-live="polite">
              <h2>{company ? 'Quali competenze vuoi sviluppare nel tuo team?' : 'Parliamo del tuo percorso.'}</h2>
              <p>{company ? 'Possiamo aiutarti a scegliere i percorsi a catalogo e contestualizzare la formazione rispetto alle attività della tua organizzazione.'
                : 'Vuoi sapere se il programma di un corso risponde alle tue esigenze? Scrivici per informazioni sui contenuti, sulla partecipazione o sulla scelta del percorso.'}</p>
              {title && <p>Corso di interesse · <strong>{title}</strong></p>}
            </div>
            <a className="home-button home-button-primary" href={mailLink(company, title)}><Mail size={19} aria-hidden="true" />Scrivici via email</a>
            <small>Si aprirà la tua app di posta. Puoi modificare il messaggio prima di inviarlo.</small>
          </div>
        </section>
        <aside>
          <h2>Contatti Academy</h2>
          <strong>{address}</strong>
          <button type="button" onClick={copyAddress}><Copy size={17} aria-hidden="true" />Copia indirizzo</button>
          <small role="status">{feedback}</small>
          <a href={linkedInUrl} target="_blank" rel="noopener noreferrer"><Linkedin size={19} aria-hidden="true" />EvoCons su LinkedIn</a>
          <a href={withUtm('/privacy/')}>Informativa privacy Academy</a>
        </aside>
      </div>
      <nav aria-label="Approfondimenti">
        <a href={catalogUrl()}>Esplora il catalogo</a>
        {ORIENTATION_ENABLED && <a href={orientationUrl}>Trova il tuo percorso</a>}
        <a href={businessUrl}>Academy for Business</a>
      </nav>
    </div>
  </main>;
}
