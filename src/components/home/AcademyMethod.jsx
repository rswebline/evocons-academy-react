import React from 'react';
import { ArrowUpRight, Building2, CircleCheck, Code2, Target, Users } from 'lucide-react';
import methodPhoto from '../../assets/images/academy-method.webp';
import { methodUrl } from '../../config/app';

const practices = [
  'Casi d’uso e scenari reali.',
  'Project work e applicazioni pratiche.',
  'Feedback e confronto continuo.',
];

const dimensions = [
  { title: 'Competenze specialistiche', Icon: Code2 },
  { title: 'Esperienza aziendale', Icon: Building2 },
  { title: 'Metodologia didattica', Icon: Users },
  { title: 'Orientamento professionale', Icon: Target },
];

export default function AcademyMethod() {
  return (
    <section id="metodo" className="academy-method" aria-labelledby="method-title" tabIndex={-1}>
      <img className="academy-method-photo" src={methodPhoto} alt="" loading="lazy" decoding="async" />
      <div className="academy-home-container academy-method-layout">
        <div className="academy-method-copy">
          <p className="academy-home-eyebrow">Metodo e formatori</p>
          <h2 className="academy-pathways-title" id="method-title">Un metodo pratico.<br /> Con chi vive l’azienda.</h2>
          <p className="academy-pathways-intro">Apprendimento esperienziale, casi reali e progetti concreti. Il nostro modello formativo unisce competenze specialistiche, esperienza aziendale e capacità di orientamento professionale.</p>
          <ul className="academy-method-practices">
            {practices.map(practice => <li key={practice}><CircleCheck aria-hidden="true" />{practice}</li>)}
          </ul>
          <div className="academy-learning-action">
            <a className="home-button home-button-primary" href={methodUrl}>
              Scopri il metodo <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <ul id="formatori" className="academy-method-dimensions" aria-label="Criteri di selezione dei formatori" tabIndex={-1}>
          {dimensions.map(({ title, Icon }) => <li key={title}><Icon aria-hidden="true" /><span>{title}</span></li>)}
        </ul>
      </div>
    </section>
  );
}
