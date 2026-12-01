import React from 'react';
import { ArrowRight, Users } from 'lucide-react';
import { withUtm } from '../../config/app';
import { useJobRoles } from '../../services/jobRoles';
import JobFamiliesStatus from '../catalog/JobFamiliesStatus';
import { jobFamilyVisual } from '../catalog/jobFamilyVisuals';

export default function CareerProfiles() {
  const { status, data: families } = useJobRoles('job-families');
  return (
    <section className="academy-careers" aria-labelledby="academy-careers-title">
      <div className="academy-home-container">
        <p className="academy-home-eyebrow">Nuove competenze, nuove professioni</p>
        <h2 className="academy-pathways-title" id="academy-careers-title">Professioni che evolvono,<br /> nuove opportunità che nascono.</h2>
        <p className="academy-pathways-intro">Le tecnologie trasformano le organizzazioni. Nascono nuovi ruoli e si evolvono quelli tradizionali.</p>
        {families.length > 0 ? (
          <ul className="academy-career-grid" aria-label="Esempi di profili professionali">
            {families.map(({ id, code, name, roles }) => {
              const { theme, Icon } = jobFamilyVisual(code);
              return (
                <li key={id} className={`academy-career-card academy-career-card--${theme}`}>
                  <h3><Icon aria-hidden="true" />{name}</h3>
                  <ul className="academy-career-roles">
                    {roles.map(role => <li key={role.id}>{role.name}</li>)}
                  </ul>
                </li>
              );
            })}
          </ul>
        ) : <JobFamiliesStatus status={status} />}
        <div className="academy-career-message">
          <Users aria-hidden="true" />
          <div>
            <p><strong>Non devi necessariamente cambiare lavoro.</strong> Puoi cambiare il modo in cui lavori.</p>
            <p>Marketing, amministrazione, risorse umane, vendite, operations e management: le competenze digitali stanno trasformando ogni funzione aziendale.</p>
          </div>
        </div>
        <a className="home-button home-button-outline career-catalog-link" href={withUtm('/corsi/#capire-i-percorsi')}>Capire i percorsi <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
