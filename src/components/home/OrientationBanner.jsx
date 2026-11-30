import React from 'react';
import { CircleCheck } from 'lucide-react';
import orientationPhoto from '../../assets/images/academy-orientation.webp';
import OrientationLink from './OrientationLink';

const steps = [
  'Scopri i percorsi più adatti al tuo profilo.',
  'Ricevi suggerimenti personalizzati.',
  'Definisci il tuo obiettivo di crescita.',
];

export default function OrientationBanner() {
  return (
    <section className="academy-orientation-banner" aria-labelledby="academy-orientation-title">
      <img className="academy-orientation-photo" src={orientationPhoto} alt="" loading="lazy" decoding="async" />
      <div className="academy-home-container academy-orientation-layout">
        <div className="academy-orientation-copy">
          <p className="academy-home-eyebrow">Orientamento</p>
          <h2 className="academy-pathways-title" id="academy-orientation-title">Il prossimo passo è tuo.</h2>
          <p className="academy-pathways-intro">Partiamo da te, dai tuoi interessi e dalle tue aspirazioni.</p>
          <ul className="academy-orientation-steps">
            {steps.map(step => <li key={step}><CircleCheck aria-hidden="true" />{step}</li>)}
          </ul>
        </div>
        <OrientationLink className="home-button academy-orientation-cta" />
      </div>
    </section>
  );
}
