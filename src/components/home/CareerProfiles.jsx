import React from 'react';
import { Brain, Building2, ChartNoAxesColumnIncreasing, ShieldCheck, Users } from 'lucide-react';

const profiles = [
  {
    theme: 'ai',
    title: 'Artificial Intelligence',
    Icon: Brain,
    roles: ['AI Specialist', 'AI Automation Specialist', 'AI Governance Specialist', 'AI Solutions Consultant'],
  },
  {
    theme: 'data',
    title: 'Data Analytics',
    Icon: ChartNoAxesColumnIncreasing,
    roles: ['Data Analyst', 'Business Intelligence Analyst', 'Data Engineer', 'Data Governance Specialist'],
  },
  {
    theme: 'cyber',
    title: 'Cybersecurity',
    Icon: ShieldCheck,
    roles: ['Cybersecurity Analyst', 'SOC Analyst', 'Cyber Risk Specialist', 'GRC Specialist'],
  },
  {
    theme: 'business',
    title: 'Business Transformation',
    Icon: Building2,
    roles: ['Digital Transformation Manager', 'Business Process Analyst', 'AI Adoption Specialist', 'Change Manager'],
  },
];

export default function CareerProfiles() {
  return (
    <section className="academy-careers" aria-labelledby="academy-careers-title">
      <div className="academy-home-container">
        <p className="academy-home-eyebrow">Nuove competenze, nuove professioni</p>
        <h2 className="academy-pathways-title" id="academy-careers-title">Professioni che evolvono,<br /> nuove opportunità che nascono.</h2>
        <p className="academy-pathways-intro">Le tecnologie trasformano le organizzazioni. Nascono nuovi ruoli e si evolvono quelli tradizionali.</p>
        <ul className="academy-career-grid" aria-label="Esempi di profili professionali">
          {profiles.map(({ theme, title, Icon, roles }) => (
            <li key={theme} className={`academy-career-card academy-career-card--${theme}`}>
              <h3><Icon aria-hidden="true" />{title}</h3>
              <ul className="academy-career-roles">
                {roles.map(role => <li key={role}>{role}</li>)}
              </ul>
            </li>
          ))}
        </ul>
        <div className="academy-career-message">
          <Users aria-hidden="true" />
          <div>
            <p><strong>Non devi necessariamente cambiare lavoro.</strong> Puoi cambiare il modo in cui lavori.</p>
            <p>Marketing, amministrazione, risorse umane, vendite, operations e management: le competenze digitali stanno trasformando ogni funzione aziendale.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
