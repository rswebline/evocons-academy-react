import React from 'react';
import { ChartNoAxesColumnIncreasing, GraduationCap, Lightbulb } from 'lucide-react';
import UnavailableHomeAction from './UnavailableHomeAction';

const axes = [
  { label: 'Conoscenza', value: 80, x: 165, y: 22, anchor: 'middle' },
  { label: 'Utilizzo', value: 65, x: 245, y: 77, anchor: 'start' },
  { label: 'Dati', value: 42, x: 245, y: 158, anchor: 'start' },
  { label: 'Sicurezza', value: 70, x: 165, y: 215, anchor: 'middle' },
  { label: 'Etica', value: 50, x: 85, y: 158, anchor: 'end' },
  { label: 'Pensiero critico', value: 85, x: 85, y: 77, anchor: 'end' },
];
const gridLevels = [20, 40, 60, 80, 100];
const center = [165, 115];
const radius = 76;

function radarPoint(axis, value) {
  const angle = axis * Math.PI / 3 - Math.PI / 2;
  const distance = radius * value / 100;
  return [
    (center[0] + distance * Math.cos(angle)).toFixed(2),
    (center[1] + distance * Math.sin(angle)).toFixed(2),
  ];
}

const points = axes.map(({ value }, index) => radarPoint(index, value));

function AssessmentRadar() {
  return (
    <figure className="academy-assessment-radar">
      <svg viewBox="0 0 330 226" role="img" aria-labelledby="assessment-radar-title assessment-radar-description">
        <title id="assessment-radar-title">Radar illustrativo delle competenze</title>
        <desc id="assessment-radar-description">{axes.map(({ label, value }) => `${label}: ${value} su 100`).join('. ')}.</desc>
        <g className="academy-radar-grid">
          {gridLevels.map(level => <polygon key={level} points={axes.map((_, index) => radarPoint(index, level).join(',')).join(' ')} />)}
          {axes.map(({ label }, index) => {
            const [x, y] = radarPoint(index, 100);
            return <line key={label} x1={center[0]} y1={center[1]} x2={x} y2={y} />;
          })}
        </g>
        <polygon className="academy-radar-area" points={points.map(point => point.join(',')).join(' ')} />
        {axes.map(({ label, x, y, anchor }, index) => (
          <g key={label}>
            <circle className="academy-radar-point" cx={points[index][0]} cy={points[index][1]} r="4" />
            <text className="academy-radar-label" x={x} y={y} textAnchor={anchor}>{label}</text>
          </g>
        ))}
      </svg>
      <figcaption>Esempio illustrativo di un profilo di competenze.</figcaption>
    </figure>
  );
}

const outcomes = [
  { text: 'Valuta il tuo livello attuale.', Icon: ChartNoAxesColumnIncreasing },
  { text: 'Scopri le aree di crescita.', Icon: Lightbulb },
  { text: 'Ricevi percorsi formativi su misura.', Icon: GraduationCap },
];

export default function AiLiteracyAssessment() {
  return (
    <section id="assessment" className="academy-assessment" aria-labelledby="academy-assessment-title" tabIndex={-1}>
      <div className="academy-home-container academy-assessment-layout">
        <div>
          <p className="academy-home-eyebrow">AI Literacy Assessment</p>
          <h2 className="academy-pathways-title" id="academy-assessment-title">Misura le tue competenze sull’AI e sul digitale.</h2>
          <p className="academy-pathways-intro">Un assessment guidato per conoscere il tuo livello, individuare i punti di forza e ricevere suggerimenti personalizzati di formazione.</p>
          <div className="academy-learning-action">
            <UnavailableHomeAction>Fai il tuo assessment</UnavailableHomeAction>
          </div>
        </div>
        <AssessmentRadar />
        <ul className="academy-assessment-outcomes">
          {outcomes.map(({ text, Icon }) => <li key={text}><Icon aria-hidden="true" />{text}</li>)}
        </ul>
      </div>
    </section>
  );
}
