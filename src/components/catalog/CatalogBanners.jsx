import React from 'react';
import { ArrowRight, CheckCircle2, LockKeyhole, MessageCircle, Target, UserRound } from 'lucide-react';
import { contactUrl, ORIENTATION_ENABLED, withEvoconsUtm } from '../../config/app';
import OrientationLink from '../home/OrientationLink';
import heroPhoto from '../../assets/images/academy-catalog-hero.webp';
import advisorPhoto from '../../assets/images/academy-catalog-advisor.webp';

export function CatalogHero() {
  return (
    <section className="catalog-hero" aria-labelledby="catalog-hero-title">
      <div className="academy-home-container catalog-hero-content">
        <p className="academy-home-eyebrow">Evocons Academy — Offerta formativa</p>
        <h1 id="catalog-hero-title">Le competenze di oggi. <span>Le opportunità di domani.</span></h1>
        <p>Sviluppa le tue competenze in Artificial Intelligence, Data Analytics e Cybersecurity con percorsi formativi progettati per il mondo del lavoro.</p>
        <p><strong>Scegli da dove partire. Costruisci il tuo percorso.</strong></p>
        <div className="catalog-actions">
          <a className="home-button home-button-primary" href="#corsi">Esplora i corsi <ArrowRight size={17} aria-hidden="true" /></a>
          <OrientationLink className="home-button home-button-outline" />
        </div>
      </div>
      <div className="catalog-hero-visual">
        <img src={heroPhoto} alt="" fetchPriority="high" />
      </div>
    </section>
  );
}

export function CatalogOrientation() {
  return (
    <section className="academy-home-container catalog-orientation" aria-labelledby="catalog-orientation-title">
      <div>
        <p className="academy-home-eyebrow">Orientamento</p>
        <h2 id="catalog-orientation-title">Non sai ancora quale corso scegliere?</h2>
        <p>Raccontaci la tua situazione attuale e il tuo obiettivo professionale: ti aiuteremo a individuare i percorsi formativi più adatti a te.</p>
      </div>
      {ORIENTATION_ENABLED ? (
        <div className="catalog-orientation-controls">
          <div className="catalog-actions">
            <OrientationLink className="home-button home-button-outline" />
          </div>
        </div>
      ) : <div className="catalog-orientation-controls">
        <label><span><UserRound size={20} aria-hidden="true" /> Da dove parti?</span><select disabled><option>Situazione attuale</option></select></label>
        <label><span><Target size={20} aria-hidden="true" /> Dove vuoi arrivare?</span><select disabled><option>Obiettivo professionale</option></select></label>
        <div className="catalog-actions">
          <button type="button" className="home-button home-button-outline" disabled><LockKeyhole size={17} aria-hidden="true" /> Continua il tuo orientamento</button>
          <span>In preparazione</span>
        </div>
      </div>}
    </section>
  );
}

const firstSteps = [
  'Un confronto sulle tue esigenze',
  'Una scelta formativa consapevole',
  'Una prospettiva di crescita professionale',
];

export function CatalogFirstSteps() {
  return (
    <section className="academy-home-container catalog-first-steps" aria-labelledby="catalog-first-steps-title">
      <div>
        <p className="academy-home-eyebrow">Primi passi</p>
        <h2 id="catalog-first-steps-title">Costruiamo insieme il tuo prossimo passo.</h2>
        <p>Hai individuato un corso ma non sei sicuro che sia quello giusto? Vuoi capire come valorizzare le tue competenze nel mondo del lavoro?</p>
        <p>Confrontati con noi per individuare il percorso più coerente con le tue esigenze e aspirazioni professionali.</p>
        <ul>{firstSteps.map(step => <li key={step}><CheckCircle2 size={18} aria-hidden="true" /> {step}</li>)}</ul>
        <div className="catalog-actions">
          <a className="home-button home-button-primary" href={withEvoconsUtm(contactUrl)} referrerPolicy="no-referrer"><MessageCircle size={17} aria-hidden="true" /> Parla con noi</a>
          <OrientationLink className="home-button home-button-outline catalog-light-button" />
        </div>
      </div>
      <img src={advisorPhoto} alt="" loading="lazy" decoding="async" />
    </section>
  );
}
