import React from 'react';

const wefSource = 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/3-skills-outlook/';
const statistics = [
  {
    value: '61,2%',
    description: 'Delle entrate programmate in Italia richiede competenze Internet e multimediali.',
    source: 'Unioncamere · Excelsior 2025',
    url: 'https://excelsior.unioncamere.net/pubblicazioni/2025/le-competenze-digitali',
  },
  {
    value: '57,5%',
    description: 'Delle imprese dell’UE che hanno cercato specialisti ICT ha incontrato difficoltà nel reperirli.',
    source: 'Eurostat · Dati 2023',
    url: 'https://ec.europa.eu/eurostat/statistics-explained/index.php?title=ICT_specialists_-_statistics_on_hard-to-fill_vacancies_in_enterprises',
  },
  {
    value: '39%',
    description: 'Delle competenze attuali dei lavoratori cambierà o diventerà obsoleto entro il 2030.',
    source: 'WEF · Future of Jobs Report 2025',
    url: wefSource,
  },
  {
    value: 'Top 3',
    description: 'AI e Big Data, reti e Cybersecurity, alfabetizzazione tecnologica: le aree di competenza a più rapida crescita.',
    source: 'WEF · Future of Jobs Report 2025',
    url: wefSource,
  },
];

export default function MarketScenario() {
  return (
    <section className="academy-market" aria-labelledby="market-title">
      <div className="academy-home-container academy-market-layout">
        <div className="academy-market-intro">
          <p className="academy-home-eyebrow">Scenario di mercato</p>
          <h2 id="market-title">Il lavoro cambia.<br /> Le competenze fanno la differenza.</h2>
          <p>La trasformazione digitale sta ridefinendo le professioni, i processi aziendali e le opportunità di carriera.</p>
        </div>
        <ul className="academy-market-statistics">
          {statistics.map(({ value, description, source, url }) => (
            <li key={value}>
              <strong className="academy-market-value">{value}</strong>
              <p>{description}</p>
              <a className="academy-market-source" href={url}>{source}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
