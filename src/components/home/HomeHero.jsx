import React from 'react';
import { catalogUrl, ORIENTATION_ENABLED } from '../../config/app';
import { Building2, ChartNoAxesColumnIncreasing, GraduationCap } from 'lucide-react';
import heroPhoto from '../../assets/images/academy-hero.webp';
import OrientationLink from './OrientationLink';

const highlights = [
  [GraduationCap, 'Formazione pratica', 'e aggiornata'],
  [Building2, 'Esperienza', 'aziendale reale'],
  [ChartNoAxesColumnIncreasing, 'Crescita', 'professionale concreta'],
];

export default function HomeHero() {
  return (
    <section className="academy-hero" aria-labelledby="hero-title">
      <img className="academy-hero-photo" src={heroPhoto} width="1672" height="941" alt="" fetchPriority="high" />
      <div className="academy-home-container academy-hero-content">
        <p className="academy-home-eyebrow">Evocons Academy</p>
        <h1 id="hero-title">Competenze reali<br className="academy-hero-break" /> per un mondo che cambia.</h1>
        <p className="academy-hero-description">
          Formazione in AI, Data e Cybersecurity con un approccio concreto e orientato all’azienda. <strong>Impara, applica, valorizza</strong> le tue competenze nel mondo del lavoro.
        </p>
        <div className="academy-hero-actions">
          <OrientationLink className="home-button home-button-primary" />
          <a className={ORIENTATION_ENABLED ? 'home-button home-button-outline' : 'home-button home-button-primary conversion'} href={catalogUrl()}>Scopri i corsi</a>
        </div>
        <ul className="academy-hero-highlights" aria-label="Caratteristiche della formazione">
          {highlights.map(([Icon, firstLine, secondLine]) => (
            <li key={firstLine}><Icon aria-hidden="true" /><span>{firstLine}<br />{secondLine}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
