import React from 'react';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { catalogUrl } from '../../config/app';
import aiPhoto from '../../assets/images/discipline-ai.webp';
import dataPhoto from '../../assets/images/discipline-data.webp';
import cyberPhoto from '../../assets/images/discipline-cybersecurity.webp';

const disciplines = [
  { title: 'Artificial Intelligence', slug: 'ai', image: aiPhoto },
  { title: 'Data Analytics', slug: 'data-analytics', image: dataPhoto },
  { title: 'Cybersecurity', slug: 'cybersecurity', image: cyberPhoto },
];

export default function TrainingOffer() {
  return (
    <section className="academy-offer" aria-labelledby="academy-offer-title">
      <div className="academy-home-container academy-offer-layout">
        <div>
          <p className="academy-home-eyebrow">Offerta formativa</p>
          <h2 className="academy-pathways-title" id="academy-offer-title">Impara oggi. Applica domani.</h2>
          <p className="academy-pathways-intro">Corsi pratici, aggiornati e orientati al mondo del lavoro, per sviluppare competenze subito spendibili in azienda.</p>
        </div>
        <ul className="academy-offer-cards">
          {disciplines.map(({ title, slug, image }) => (
            <li key={slug}>
              <a className="academy-offer-card" href={catalogUrl(slug)}>
                <img src={image} alt="" loading="lazy" decoding="async" />
                <span>{title}<ArrowRight size={16} aria-hidden="true" /></span>
              </a>
            </li>
          ))}
          <li>
            <a className="academy-offer-all" href={catalogUrl()}>
              <LayoutGrid size={23} aria-hidden="true" />
              <span><strong>Esplora</strong><br /> tutto il catalogo</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
