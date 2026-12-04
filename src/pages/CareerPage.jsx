import React from 'react';
import { ArrowRight, ArrowUpRight, Compass, Layers, Lightbulb } from 'lucide-react';
import EditorialPageHero from '../components/EditorialPageHero';
import { catalogUrl, methodUrl } from '../config/app';
import careerPhoto from '../assets/images/academy-career.webp';
import './CareerPage.css';

const dimensions = [
  {
    number: '01',
    title: 'Consapevolezza',
    format: 'AI & Digital Literacy',
    Icon: Lightbulb,
    description: 'Comprendere le tecnologie digitali, riconoscerne le potenzialità e i limiti, sviluppare consapevolezza e acquisire gli strumenti fondamentali per utilizzarle responsabilmente.',
  },
  {
    number: '02',
    title: 'Competenza applicativa',
    format: 'Micro-corsi · 10 ore',
    Icon: Layers,
    description: 'Sviluppare competenze mirate in specifici ambiti applicativi, attraverso percorsi focalizzati sull’utilizzo concreto delle tecnologie nei contesti professionali.',
  },
  {
    number: '03',
    title: 'Specializzazione',
    format: 'Professional · 50 ore',
    Icon: Compass,
    description: 'Integrare conoscenze, strumenti e metodologie attraverso percorsi strutturati, orientati ad affrontare esigenze professionali più articolate.',
  },
];

const growthOptions = [
  { title: 'Upskilling', description: 'arricchire le competenze già possedute per migliorare la propria efficacia professionale.' },
  { title: 'Reskilling', description: 'acquisire nuove competenze per affrontare differenti attività, responsabilità o ruoli.' },
  { title: 'Continuous Learning', description: 'mantenere aggiornate le proprie conoscenze attraverso un processo di apprendimento continuo.' },
];

export default function CareerPage() {
  return (
    <main className="academy-career-page academy-editorial-page" aria-labelledby="career-page-title">
      <EditorialPageHero
        titleId="career-page-title"
        title={<>Il tuo futuro professionale <span>si costruisce oggi.</span></>}
        breadcrumb="Sviluppo professionale"
        image={careerPhoto}
        principles="Comprendere il cambiamento. Sviluppare competenze. Evolvere professionalmente."
      >
        <p>Le tecnologie evolvono, le professioni si trasformano, le competenze acquisiscono nuove dimensioni.</p>
        <p>EvoCons Academy ti accompagna nello sviluppo delle capacità necessarie per affrontare il cambiamento e cogliere nuove opportunità professionali.</p>
      </EditorialPageHero>

      <section className="method-page-section" aria-labelledby="career-evolution-title">
        <div className="academy-home-container method-page-section-grid">
          <h2 id="career-evolution-title" className="academy-pathways-title">L’evoluzione delle competenze</h2>
          <div className="method-prose">
            <h3>Il cambiamento tecnologico è anche un cambiamento professionale.</h3>
            <p>L’intelligenza artificiale e le tecnologie digitali stanno trasformando il modo in cui lavoriamo, prendiamo decisioni, collaboriamo e creiamo valore.</p>
            <p>Non si tratta necessariamente di cambiare professione, ma di comprendere come la propria professionalità possa evolvere attraverso nuove competenze.</p>
            <p className="method-highlight">Non tutti devono diventare specialisti di intelligenza artificiale. Tutti devono poter comprendere come l’intelligenza artificiale può evolvere la propria professionalità.</p>
          </div>
        </div>
      </section>

      <section className="method-page-section method-page-section-tinted" aria-labelledby="career-path-title">
        <div className="academy-home-container method-page-section-grid">
          <h2 id="career-path-title" className="academy-pathways-title">Un percorso, non semplicemente un corso</h2>
          <div className="method-prose">
            <h3>Ogni competenza può diventare il punto di partenza per la successiva.</h3>
            <p>EvoCons Academy propone un ecosistema formativo nel quale conoscenze e competenze possono essere sviluppate progressivamente, attraverso percorsi complementari.</p>
            <p>Il punto di partenza dipende dalle esperienze, dalle conoscenze già acquisite e dagli obiettivi professionali di ciascuno.</p>
            <p className="method-highlight">Non esiste un unico percorso valido per tutti. Esistono differenti possibilità di crescita.</p>
          </div>
        </div>
      </section>

      <section className="method-page-section" aria-labelledby="career-dimensions-title">
        <div className="academy-home-container">
          <h2 id="career-dimensions-title" className="academy-pathways-title">Dall’alfabetizzazione alla specializzazione</h2>
          <div className="method-course-intro method-prose">
            <h3>Tre dimensioni dello sviluppo professionale.</h3>
          </div>
          <ol className="method-course-steps career-dimensions" role="list">
            {dimensions.map(({ number, title, format, Icon, description }) => (
              <li key={title}>
                <div className="career-dimension-visual" aria-hidden="true">
                  <Icon size={28} />
                  <span>{number}</span>
                </div>
                <h4>{title}</h4>
                <p className="career-dimension-format">{format}</p>
                <p>{description}</p>
              </li>
            ))}
          </ol>
          <p className="method-highlight">Una progressione possibile, non un itinerario obbligatorio. Il punto di ingresso dipende dalle competenze già possedute e dagli obiettivi individuali.</p>
        </div>
      </section>

      <section className="method-page-section method-page-section-tinted" aria-labelledby="career-identity-title">
        <div className="academy-home-container method-page-section-grid">
          <h2 id="career-identity-title" className="academy-pathways-title">Competenze e identità professionale</h2>
          <div className="method-prose">
            <h3>Evolvere senza necessariamente ricominciare.</h3>
            <p>Lo sviluppo professionale può assumere forme differenti:</p>
            <ul className="career-growth-options">
              {growthOptions.map(({ title, description }) => (
                <li key={title}><strong>{title}:</strong> {description}</li>
              ))}
            </ul>
            <p>L’esperienza professionale rappresenta un patrimonio da valorizzare, integrandolo con le opportunità offerte dalle nuove tecnologie.</p>
          </div>
        </div>
      </section>

      <section className="method-page-section method-page-cta" aria-labelledby="career-cta-title">
        <div className="academy-home-container method-cta-grid">
          <div className="method-prose">
            <h2 id="career-cta-title" className="academy-pathways-title">Costruisci il prossimo passo del tuo percorso professionale.</h2>
            <p>Esplora l’offerta formativa EvoCons Academy e individua le competenze che desideri sviluppare.</p>
          </div>
          <div className="career-cta-actions">
            <a className="home-button home-button-primary" href={catalogUrl()}>Esplora i corsi <ArrowRight size={17} aria-hidden="true" /></a>
            <a className="career-method-link" href={methodUrl}>Scopri il metodo <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
    </main>
  );
}
