import React from 'react';
import { ArrowRight, Building2, Code2, TrendingUp } from 'lucide-react';

const benefits = [
  { title: 'Impara', text: 'Acquisisci competenze tecniche concrete.', Icon: Code2 },
  { title: 'Applica', text: 'Portale nei processi e nei contesti aziendali.', Icon: Building2 },
  { title: 'Valorizza', text: 'Trasformale in opportunità di crescita professionale.', Icon: TrendingUp },
];

export default function WhyAcademy() {
  return (
    <section id="perche-academy" className="academy-why" aria-labelledby="why-title">
      <div className="academy-home-container academy-why-layout">
        <div>
          <p className="academy-home-eyebrow">Perché Evocons Academy</p>
          <h2 className="academy-pathways-title" id="why-title">Non basta saper fare.<br /> Bisogna saper fare in azienda.</h2>
          <p className="academy-pathways-intro">Uniamo competenze tecniche, esperienza aziendale e orientamento professionale per prepararti ad affrontare contesti reali e generare valore fin da subito.</p>
          <a href="#metodo" className="home-button home-button-primary academy-learning-action">
            Scopri il nostro approccio <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
        <ul className="academy-why-benefits">
          {benefits.map(({ title, text, Icon }) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
