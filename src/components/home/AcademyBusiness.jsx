import React from 'react';
import { Layers, TrendingUp, Users } from 'lucide-react';
import businessPhoto from '../../assets/images/academy-business.webp';
import { businessUrl } from '../../config/app';

const benefits = [
  { text: 'Assessment e scelta dei corsi.', Icon: Users },
  { text: 'Formazione a catalogo nel contesto aziendale.', Icon: Layers },
  { text: 'Applicazione e verifica dei risultati.', Icon: TrendingUp },
];

export default function AcademyBusiness() {
  return (
    <section id="aziende" className="academy-business" aria-labelledby="academy-business-title" tabIndex={-1}>
      <img className="academy-business-photo" src={businessPhoto} alt="" loading="lazy" decoding="async" />
      <div className="academy-home-container academy-business-layout">
        <div>
          <p className="academy-home-eyebrow">Academy for Business</p>
          <h2 className="academy-pathways-title" id="academy-business-title">Le stesse competenze,<br /> un valore per la tua azienda.</h2>
          <p className="academy-pathways-intro">Scegli i percorsi del catalogo Academy per il tuo team. Portiamo in aula esempi ed esercitazioni legati ai ruoli, ai processi e agli strumenti della tua azienda.</p>
          <div className="academy-learning-action">
            <a className="home-button home-button-primary" href={businessUrl}>Scopri le soluzioni per le aziende</a>
          </div>
        </div>
        <ul className="academy-business-benefits">
          {benefits.map(({ text, Icon }) => <li key={text}><Icon aria-hidden="true" />{text}</li>)}
        </ul>
      </div>
    </section>
  );
}
