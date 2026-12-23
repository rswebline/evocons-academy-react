import React from 'react';
import { ArrowRight } from 'lucide-react';
import aiPhoto from '../../assets/images/discipline-ai.webp';
import dataPhoto from '../../assets/images/discipline-data.webp';
import cyberPhoto from '../../assets/images/discipline-cybersecurity.webp';
import UnavailableHomeAction from './UnavailableHomeAction';

const resources = [
  {
    discipline: 'Artificial Intelligence',
    title: 'L’intelligenza artificiale sta cambiando il mercato',
    url: 'https://it.linkedin.com/posts/evocons_intelligenzaartificiale-ai-digitaltransformation-activity-7479851144073076736-ztlO',
    image: aiPhoto,
  },
  {
    discipline: 'Data Analytics',
    title: 'Da Excel/Power BI al supporto della AI',
    url: 'https://it.linkedin.com/posts/stefano-rago-business-consultant_da-excelpower-bi-al-supporto-della-ai-activity-7528423255221616640-mK_x',
    image: dataPhoto,
  },
  {
    discipline: 'Cybersecurity',
    title: 'Cyber-attacchi globali a 24 trilioni di dollari: come proteggersi nell’era dell’Agentic AI',
    url: 'https://it.linkedin.com/posts/evocons_cyber-attacchi-globali-a-24-trilioni-di-dollari-activity-7399456683086987265-gfWf',
    image: cyberPhoto,
  },
];

export default function EditorialResources() {
  return (
    <section id="risorse" className="academy-resources" aria-labelledby="academy-resources-title" tabIndex={-1}>
      <div className="academy-home-container academy-resources-layout">
        <div>
          <p className="academy-home-eyebrow">Risorse</p>
          <h2 className="academy-pathways-title" id="academy-resources-title">Approfondisci,<br /> resta aggiornato.</h2>
          <p className="academy-pathways-intro">Guide, articoli, casi di studio e webinar per continuare a esplorare i temi dell’AI, dei dati e della cybersecurity.</p>
          <div className="academy-learning-action">
            <UnavailableHomeAction>Esplora le risorse</UnavailableHomeAction>
          </div>
        </div>
        <ul className="academy-resources-cards">
          {resources.map(({ discipline, title, url, image }) => (
            <li key={discipline}>
              <a className="academy-resource-card" href={url} target="_blank" rel="noopener noreferrer">
                <img src={image} alt="" loading="lazy" decoding="async" />
                <div className="academy-resource-copy">
                  <p className="academy-resource-discipline">{discipline}</p>
                  <h3>{title}</h3>
                  <span className="academy-resource-destination">LinkedIn <ArrowRight size={16} aria-hidden="true" /></span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
