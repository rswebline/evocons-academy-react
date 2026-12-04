import React from 'react';
import { ArrowRight, BookOpen, ChevronRight, FlaskConical, MessagesSquare, Target } from 'lucide-react';
import { catalogUrl, withUtm } from '../config/app';
import methodPhoto from '../assets/images/academy-method.webp';
import careerPhoto from '../assets/images/academy-career.webp';
import './MethodPage.css';

const kolbSteps = [
  { title: 'Esperienza concreta', description: 'confrontarsi direttamente con una situazione o un’attività.' },
  { title: 'Osservazione riflessiva', description: 'analizzare l’esperienza, i risultati e le difficoltà incontrate.' },
  { title: 'Concettualizzazione astratta', description: 'trasformare le osservazioni in conoscenze, modelli e principi.' },
  { title: 'Sperimentazione attiva', description: 'applicare quanto appreso a situazioni nuove.' },
];

const learningModel = [
  { share: 10, title: 'Formazione strutturata', description: 'acquisizione di conoscenze, strumenti e modelli.' },
  { share: 20, title: 'Apprendimento sociale', description: 'confronto, collaborazione e feedback.' },
  { share: 70, title: 'Apprendimento esperienziale', description: 'applicazione pratica e sperimentazione.' },
];

const courseSteps = [
  { Icon: BookOpen, title: 'Comprendere', description: 'acquisire i concetti fondamentali e sviluppare consapevolezza.' },
  { Icon: FlaskConical, title: 'Sperimentare', description: 'utilizzare strumenti e tecnologie attraverso attività guidate.' },
  { Icon: MessagesSquare, title: 'Confrontarsi', description: 'condividere esperienze, risultati e differenti approcci.' },
  { Icon: Target, title: 'Applicare', description: 'trasferire le conoscenze acquisite a situazioni professionali concrete.' },
];

function KolbCycle() {
  return (
    <article className="method-model-card" aria-labelledby="method-kolb-title">
      <h3 id="method-kolb-title">L’apprendimento attraverso l’esperienza</h3>
      <p>Il nostro approccio si ispira al ciclo di apprendimento esperienziale di David Kolb, articolato in quattro momenti complementari:</p>
      <div className="method-kolb-layout">
        <svg className="method-cycle" viewBox="0 0 180 180" aria-hidden="true" focusable="false">
          <defs>
            <marker id="method-cycle-arrow" markerWidth="5" markerHeight="5" refX="3.5" refY="2.5" orient="auto">
              <path d="M0 0 4 2.5 0 5Z" fill="currentColor" />
            </marker>
          </defs>
          <circle cx="90" cy="90" r="44" className="method-cycle-core" />
          <text x="90" y="86">Ciclo</text>
          <text x="90" y="106">di Kolb</text>
          <g className="method-cycle-arcs" markerEnd="url(#method-cycle-arrow)">
            <path d="M111 22 A71 71 0 0 1 155 63" />
            <path d="M158 111 A71 71 0 0 1 117 155" />
            <path d="M69 158 A71 71 0 0 1 25 117" />
            <path d="M22 69 A71 71 0 0 1 63 25" />
          </g>
          <g className="method-cycle-nodes">
            <circle cx="90" cy="19" r="15" /><text x="90" y="24">1</text>
            <circle cx="161" cy="90" r="15" /><text x="161" y="95">2</text>
            <circle cx="90" cy="161" r="15" /><text x="90" y="166">3</text>
            <circle cx="19" cy="90" r="15" /><text x="19" y="95">4</text>
          </g>
        </svg>
        <ol className="method-cycle-steps" role="list">
          {kolbSteps.map(({ title, description }, index) => (
            <li key={title}>
              <span className="method-step-number" aria-hidden="true">{index + 1}</span>
              <p><strong>{title}:</strong> {description}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="method-model-note">Un processo circolare, nel quale ogni esperienza diventa il punto di partenza per un nuovo apprendimento.</p>
    </article>
  );
}

function LearningModel() {
  return (
    <article className="method-model-card" aria-labelledby="method-mix-title">
      <h3 id="method-mix-title">Oltre la formazione tradizionale</h3>
      <p>Il modello 10:20:70 rappresenta un ulteriore riferimento per il nostro approccio allo sviluppo delle competenze:</p>
      <div className="method-share-bar" aria-hidden="true">
        {learningModel.map(({ share }) => <span key={share} style={{ flexGrow: share }} />)}
      </div>
      <ul className="method-share-list" role="list">
        {learningModel.map(({ share, title, description }) => (
          <li key={title}>
            <strong className="method-share-value">{share}%</strong>
            <p><strong>{title}:</strong> {description}</p>
          </li>
        ))}
      </ul>
      <p className="method-model-note">Non una rigida distribuzione delle ore di formazione, ma un modello che valorizza le diverse dimensioni attraverso cui si sviluppano le competenze professionali.</p>
    </article>
  );
}

export default function MethodPage() {
  return (
    <main className="academy-method-page" aria-labelledby="method-page-title">
      <section className="method-page-hero" aria-labelledby="method-page-title">
        <div className="academy-home-container method-hero-content">
          <div className="method-hero-copy">
            <nav aria-label="Percorso di navigazione" className="method-breadcrumb">
              <ol>
                <li><a href={withUtm('/')}>Home</a></li>
                <li><ChevronRight size={15} aria-hidden="true" /><span aria-current="page">Il metodo</span></li>
              </ol>
            </nav>
            <h1 id="method-page-title">La conoscenza si acquisisce.<br /><span>La competenza si costruisce.</span></h1>
            <p>Un modello di apprendimento che integra conoscenza, esperienza e applicazione pratica per trasformare la formazione in capacità professionale.</p>
            <p className="method-hero-principles">Comprendere. Sperimentare. Applicare.</p>
          </div>
          <img src={methodPhoto} alt="" className="method-hero-image" fetchPriority="high" />
        </div>
      </section>

      <section className="method-page-section" aria-labelledby="method-competence-title">
        <div className="academy-home-container method-page-section-grid">
          <h2 id="method-competence-title" className="academy-pathways-title">Dalla conoscenza alla competenza</h2>
          <div className="method-prose">
            <p>Conoscere una tecnologia non significa necessariamente saperla utilizzare. La vera competenza emerge quando siamo in grado di applicare ciò che abbiamo appreso, adattandolo a situazioni, esigenze e contesti differenti.</p>
            <p>EvoCons Academy nasce con questo obiettivo: accompagnare le persone nello sviluppo di competenze concretamente utilizzabili nel proprio contesto professionale.</p>
            <p className="method-highlight">Non semplicemente imparare a utilizzare uno strumento, ma comprendere quando, come e perché utilizzarlo.</p>
          </div>
        </div>
      </section>

      <section className="method-page-section method-page-section-tinted" aria-labelledby="method-model-title">
        <div className="academy-home-container">
          <h2 id="method-model-title" className="academy-pathways-title">Il nostro modello di apprendimento</h2>
          <div className="method-models">
            <KolbCycle />
            <LearningModel />
          </div>
        </div>
      </section>

      <section className="method-page-section" aria-labelledby="method-courses-title">
        <div className="academy-home-container">
          <h2 id="method-courses-title" className="academy-pathways-title">Come si svolgono i nostri corsi</h2>
          <div className="method-course-intro method-prose">
            <h3>Imparare facendo</h3>
            <p>I percorsi EvoCons Academy integrano momenti di approfondimento teorico con attività pratiche, esercitazioni e confronto.</p>
          </div>
          <ul className="method-course-steps" role="list">
            {courseSteps.map(({ Icon, title, description }) => (
              <li key={title}>
                <Icon size={28} aria-hidden="true" />
                <h4>{title}</h4>
                <p>{description}</p>
              </li>
            ))}
          </ul>
          <p className="method-highlight">La tecnologia diventa così uno strumento attraverso cui sviluppare competenze, non il semplice oggetto della formazione.</p>
        </div>
      </section>

      <section className="method-page-section method-page-section-tinted" aria-labelledby="method-teacher-title">
        <div className="academy-home-container method-page-section-grid">
          <h2 id="method-teacher-title" className="academy-pathways-title">Il docente come facilitatore</h2>
          <div className="method-prose">
            <h3>Non soltanto trasmettere conoscenze. Facilitare l’apprendimento.</h3>
            <p>Il docente mette a disposizione competenze tecniche, esperienza professionale e capacità di facilitazione.</p>
            <p>Il suo ruolo non consiste esclusivamente nel fornire risposte, ma anche nel creare le condizioni affinché i partecipanti possano sperimentare, confrontarsi, sviluppare capacità di analisi e costruire progressivamente la propria autonomia.</p>
          </div>
        </div>
      </section>

      <section className="method-page-section" aria-labelledby="method-work-title">
        <div className="academy-home-container method-page-section-grid method-work-grid">
          <img src={careerPhoto} alt="" className="method-work-image" loading="lazy" decoding="async" />
          <div className="method-prose">
            <h2 id="method-work-title" className="academy-pathways-title">Dall’aula al mondo del lavoro</h2>
            <h3>Il valore della formazione si misura nella capacità di utilizzarla.</h3>
            <p>Il nostro obiettivo è favorire lo sviluppo di competenze trasferibili, attraverso cui affrontare nuove esigenze professionali, migliorare i processi di lavoro e cogliere le opportunità offerte dall’evoluzione tecnologica.</p>
            <p>Perché in un mondo in continua trasformazione, imparare a imparare è una delle competenze più importanti.</p>
          </div>
        </div>
      </section>

      <section className="method-page-section method-page-cta" aria-labelledby="method-cta-title">
        <div className="academy-home-container method-cta-grid">
          <div className="method-prose">
            <h2 id="method-cta-title" className="academy-pathways-title">Trasforma la conoscenza in competenza.</h2>
            <p>Scopri i percorsi formativi EvoCons Academy e sviluppa le competenze per affrontare le sfide professionali di oggi e di domani.</p>
          </div>
          <a className="home-button home-button-primary" href={catalogUrl()}>Esplora i corsi <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </section>
    </main>
  );
}
