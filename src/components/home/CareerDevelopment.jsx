import React from 'react';
import { ArrowUpRight, CircleCheck, TrendingUp } from 'lucide-react';
import careerPhoto from '../../assets/images/academy-career.webp';
import { careerUrl } from '../../config/app';

const dimensions = [
  ['Identità professionale', 'Consapevolezza delle competenze e definizione degli obiettivi.'],
  ['Posizionamento professionale', 'Personal branding, CV, LinkedIn e valorizzazione del proprio profilo.'],
  ['Crescita professionale', 'Coaching, soft skill e preparazione alle opportunità lavorative.'],
];

export default function CareerDevelopment() {
  return (
    <section id="sviluppo-professionale" className="academy-career-development" aria-labelledby="academy-career-development-title" tabIndex={-1}>
      <img className="academy-career-development-photo" src={careerPhoto} alt="" loading="lazy" decoding="async" />
      <div className="academy-home-container academy-career-development-layout">
        <div>
          <p className="academy-home-eyebrow">Sviluppo professionale</p>
          <h2 className="academy-pathways-title" id="academy-career-development-title">Dalle competenze<br /> alle opportunità.</h2>
          <p className="academy-pathways-intro">Ti accompagniamo a valorizzare il tuo profilo, prepararti al mercato del lavoro e cogliere nuove opportunità di crescita.</p>
          <ul className="academy-career-development-dimensions">
            {dimensions.map(([title, description]) => (
              <li key={title}>
                <CircleCheck size={17} aria-hidden="true" />
                <div><strong>{title}</strong><p>{description}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="academy-career-development-action">
          <TrendingUp className="academy-career-development-chart" aria-hidden="true" />
          <a className="home-button home-button-primary" href={careerUrl}>
            Scopri il percorso <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
