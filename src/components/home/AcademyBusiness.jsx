import React from 'react';
import { Layers, TrendingUp, Users } from 'lucide-react';
import businessPhoto from '../../assets/images/academy-business.webp';
import UnavailableHomeAction from './UnavailableHomeAction';

const benefits = [
  { text: 'Percorsi personalizzati per team e ruoli.', Icon: Users },
  { text: 'Assessment e analisi dei fabbisogni.', Icon: Layers },
  { text: 'Accompagnamento alla trasformazione.', Icon: TrendingUp },
];

export default function AcademyBusiness() {
  return (
    <section id="aziende" className="academy-business" aria-labelledby="academy-business-title" tabIndex={-1}>
      <img className="academy-business-photo" src={businessPhoto} alt="" loading="lazy" decoding="async" />
      <div className="academy-home-container academy-business-layout">
        <div>
          <p className="academy-home-eyebrow">Academy for Business</p>
          <h2 className="academy-pathways-title" id="academy-business-title">Le stesse competenze,<br /> un valore per la tua azienda.</h2>
          <p className="academy-pathways-intro">Percorsi formativi, assessment e progetti su misura per sviluppare le competenze del tuo team e accompagnare la trasformazione digitale della tua organizzazione.</p>
          <div className="academy-learning-action">
            <UnavailableHomeAction>Scopri le soluzioni per le aziende</UnavailableHomeAction>
          </div>
        </div>
        <ul className="academy-business-benefits">
          {benefits.map(({ text, Icon }) => <li key={text}><Icon aria-hidden="true" />{text}</li>)}
        </ul>
      </div>
    </section>
  );
}
