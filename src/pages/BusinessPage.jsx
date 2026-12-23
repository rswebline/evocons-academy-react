import React from 'react';
import { ArrowRight, BrainCircuit, ChartColumn, Workflow, Users, ShieldCheck, Compass, Target, Laptop, SlidersHorizontal, Map, ListChecks } from 'lucide-react';
import EditorialPageHero from '../components/EditorialPageHero';
import photo from '../assets/images/academy-method.webp';
import { catalogUrl, companyContactUrl } from '../config/app';
import './MethodPage.css';
import './BusinessPage.css';

const areas = [
  [BrainCircuit, 'Artificial Intelligence', 'Preparare documenti e verificare le risposte degli strumenti di AI.', 'ai'],
  [ChartColumn, 'Data Analytics & Business Intelligence', 'Leggere i dati e costruire report per le decisioni del team.', 'data-analytics'],
  [Workflow, 'Process Automation', 'Individuare le attività ripetitive e automatizzare i passaggi di lavoro.'],
  [Users, 'Digital Productivity & Collaboration', 'Organizzare le attività e condividere informazioni tra colleghi.'],
  [ShieldCheck, 'Cybersecurity Awareness', 'Riconoscere tentativi di frode e proteggere le informazioni aziendali.', 'cybersecurity'],
  [Compass, 'Digital & Business Transformation', 'Valutare come cambia il lavoro con l’introduzione di nuove tecnologie.'],
];

const components = [
  ['Assessment e scelta', 'Partiamo da ciò che il team sa già fare. Confrontiamo le competenze attuali con quelle richieste dai ruoli per individuare i corsi più adatti.'],
  ['Formazione a catalogo', 'Seguiamo il programma del corso scelto e adattiamo esempi, esercitazioni e strumenti ai processi della tua organizzazione.'],
  ['Applicazione e risultati', 'Il team mette in pratica le competenze. Verifichiamo insieme cosa ha imparato e quali cambiamenti si osservano nel lavoro.'],
];

const method = [
  ['Ascoltiamo', 'Definiamo cosa dovrà saper fare il team dopo il corso.'],
  ['Analizziamo', 'Valutiamo le competenze iniziali e concordiamo gli indicatori da osservare.'],
  ['Progettiamo', 'Scegliamo casi ed esercizi per il percorso a catalogo individuato.'],
  ['Applichiamo', 'Il team si esercita su attività vicine al proprio lavoro.'],
  ['Valutiamo', 'Confrontiamo i risultati con il punto di partenza e individuiamo cosa consolidare.'],
];

const examples = [
  ['Reportistica', 'Ridurre i tempi di preparazione', 'Il team ricostruisce un report periodico automatizzando la preparazione dei dati. Si confrontano i tempi prima e dopo l’esercizio, a parità di controlli.'],
  ['Intelligenza artificiale', 'Migliorare la qualità degli elaborati', 'I partecipanti preparano una sintesi con l’AI e la verificano rispetto alle fonti. Una griglia aiuta a rilevare omissioni e imprecisioni.'],
  ['Cybersecurity Awareness', 'Riconoscere i messaggi sospetti', 'Si esaminano email simulate e si prova la procedura di segnalazione. Due esercizi equivalenti permettono di confrontare le classificazioni corrette.'],
  ['Strumenti digitali', 'Lavorare con maggiore autonomia', 'Il team organizza un documento condiviso e assegna i permessi. Si osserva quali passaggi ciascuno riesce a completare senza aiuto.'],
];

const reasons = [
  [Target, 'Competenze rilevanti', 'Ogni corso risponde a un’attività concreta del ruolo.'],
  [Laptop, 'Apprendimento esperienziale', 'Le prove pratiche permettono di sperimentare e correggersi.'],
  [SlidersHorizontal, 'Personalizzazione e contestualizzazione', 'Esempi e strumenti riflettono il lavoro del team.'],
  [Map, 'Orientamento e assessment', 'Il livello di partenza guida la scelta del corso.'],
  [ListChecks, 'Efficacia formativa', 'Le verifiche riguardano sia ciò che si impara sia come lo si usa.'],
];

function Block({ title, children, variant = '' }) {
  return <section className={'biz-block ' + variant}>
    <div className="academy-home-container">
      <h2>{title}</h2>
      {children}
    </div>
  </section>;
}

function Steps({ items }) {
  return <ol className="biz-grid">
    {items.map(([name, text], i) => <li key={name}>
      <strong aria-hidden="true">0{i + 1}</strong>
      <h3>{name}</h3><p>{text}</p>
    </li>)}
  </ol>;
}

function TeamLink() {
  return <a className="biz-link" href={companyContactUrl}>Parliamo della formazione del tuo team <ArrowRight aria-hidden="true" /></a>;
}

export default function BusinessPage() {
  return <main className="academy-editorial-page biz">
    <EditorialPageHero titleId="business-title" breadcrumb="Academy for Business" image={photo}
      title={<>Competenze che <span>generano valore</span> per la tua azienda.</>}>
      <p>Partiamo dai percorsi del catalogo Academy e li portiamo nel lavoro del tuo team, con esempi ed esercitazioni legati ai ruoli, ai processi e agli strumenti che usate ogni giorno.</p>
      <div className="biz-actions">
        <a className="home-button home-button-primary" href={catalogUrl()}>Esplora il catalogo</a>
        <TeamLink />
      </div>
    </EditorialPageHero>
    <Block title="Il catalogo per la tua azienda" variant="biz-areas">
      <a className="biz-link" href={catalogUrl()}>Tutti i corsi <ArrowRight aria-hidden="true" /></a>
      <div className="biz-grid">
        {areas.map(([Icon, name, text, filter]) => <article key={name}>
          <Icon aria-hidden="true" /><h3>{filter
            ? <a href={catalogUrl(filter)}>{name} <ArrowRight aria-hidden="true" size={18} /></a>
            : name}</h3><p>{text}</p>
        </article>)}
      </div>
    </Block>
    <Block title="Quale valore vuoi ottenere?" variant="biz-value">
      <ul><li>Recuperare tempo nelle attività quotidiane</li><li>Decidere sulla base di dati affidabili</li><li>Innovare i processi per restare competitivi</li><li>Prevenire gli errori e proteggere la continuità del lavoro</li></ul>
    </Block>
    <Block title="Dal catalogo al lavoro del team" variant="biz-tint"><Steps items={components} /></Block>
    <Block title="Il metodo EvoCons Academy" variant="biz-five"><Steps items={method} /></Block>
    <Block title="Le competenze in pratica" variant="biz-examples">
      {examples.map(([topic, benefit, text]) => <details key={topic}>
        <summary><span>{topic}</span>{benefit}</summary><p>{text}</p>
      </details>)}
    </Block>
    <Block title="Perché EvoCons Academy" variant="biz-five biz-tint">
      <div className="biz-grid">{reasons.map(([Icon, name, text]) =>
        <article key={name}><Icon aria-hidden="true" /><h3>{name}</h3><p>{text}</p></article>)}</div>
    </Block>
    <Block title="Quali competenze vuoi sviluppare nel tuo team?" variant="biz-close">
      <p>Indica il corso che ti interessa o raccontaci cosa vorresti che il team sapesse fare.</p>
      <TeamLink />
    </Block>
  </main>;
}
