import React, { useEffect, useRef, useState } from 'react';
import { assessmentApi, withUtm } from '../config/app';
import { AssessmentRadar } from '../components/home/AiLiteracyAssessment';
import QuizQuestion from '../components/orientation/QuizQuestion';
import QuizNavigation from '../components/orientation/QuizNavigation';
import { downloadReport } from './assessmentPdf.js';
import '../styles/16-orientation.css';
import '../styles/25-assessment.css';

const segments = {
  unspecified: 'Altro / Preferisco non rispondere',
  student: 'Studente',
  employee: 'Dipendente',
  manager: 'Manager o responsabile di funzione',
  freelance: 'Libero professionista o consulente',
  entrepreneur: 'Imprenditore',
  transition: 'In transizione professionale'
};

const format = value => value.toLocaleString('it-IT', { maximumFractionDigits: 2 });

function Profile({ result }) {
  const { index, level, dimensions, strengths, priorities, courses } = result;
  return <section className="orientation-result">
    <h2>{format(index)} / 100 · {level}</h2>
    <p>La media delle sei dimensioni offre un’indicazione formativa, senza valore certificativo o psicometrico.</p>
    <button className="button button-primary" onClick={() => downloadReport(result)}>Scarica il report PDF</button>
    <div className="literacy-profile">
      <AssessmentRadar dimensions={dimensions} />
      <dl>{dimensions.map(d => <div key={d.name}>
        <dt>{d.name}</dt><dd>{format(d.score)} / 100 · {d.level}</dd>
      </div>)}</dl>
    </div>
    <h3>Punti di forza</h3>
    <p>{strengths.join(' · ') || 'Nessuna dimensione ha ancora raggiunto 75 punti.'}</p>
    <h3>Priorità formative</h3>
    <p>{priorities.join(' · ') || 'Tutte le dimensioni raggiungono almeno 50 punti.'}</p>
    <h3>Percorsi consigliati</h3>
    <div className="orientation-courses">
      {courses.map(course => <article className="orientation-course" key={course.slug}>
        <h4><a href={withUtm('/corsi/' + course.slug + '/')}>{course.title}</a></h4>
        <p>{course.reason}</p>
      </article>)}
      {!courses.length && <a href={withUtm('/corsi/')}>Nessun suggerimento specifico. Esplora il catalogo</a>}
    </div>
  </section>;
}

export default function AssessmentPage() {
  const [segment, setSegment] = useState('unspecified');
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [position, setPosition] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const heading = useRef(null);
  const question = quiz?.questions[position];
  const total = quiz?.questions.length;

  useEffect(() => {
    if (question || result) {
      heading.current.focus();
      heading.current.scrollIntoView({ behavior: 'instant' });
    }
  }, [question, result]);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(assessmentApi + (quiz ? '/complete' : '/start'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quiz ? { version: quiz.version, token: quiz.token, answers } : { segment }),
        signal: AbortSignal.timeout(20000)
      });
      if (response.status === 409) {
        setPosition(0);
        setAnswers({});
        setQuiz(null);
        setError('Sessione scaduta o già conclusa. Inizia una nuova valutazione.');
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (quiz) {
        if (data.version !== quiz.version || data.dimensions?.length !== 6) throw new Error();
        setAnswers({});
        setResult(data);
      } else {
        if (!data.token || data.questions?.length !== 24) throw new Error();
        setQuiz(data);
      }
    } catch {
      setError('Servizio temporaneamente non disponibile. Riprova tra poco.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="orientation-page literacy"><div className="container orientation-container">
    <p className="eyebrow">EVOCONS ACADEMY · AI LITERACY {quiz && 'v' + quiz.version}</p>
    <h1 className="orientation-heading" ref={heading} tabIndex={-1}>{result ? 'Il tuo profilo AI Literacy' : 'AI Literacy Assessment'}</h1>
    <div className="orientation-panel" aria-busy={busy}>
      {result ? <Profile result={result} /> : question ? <>
        <div className="orientation-progress">
          <div className="orientation-progress-label">Domanda {position + 1} di {total}</div>
          <progress aria-label="Avanzamento" max={total} value={position + 1}/>
        </div>
        <QuizQuestion key={question.id} busy={busy}
          question={{ text: question.text, id: question.id, answers: question.options.map(o => ({ id: o.id, label: o.text })) }}
          selected={[answers[question.id]]}
          toggle={option => setAnswers({ ...answers, [question.id]: option.id })}/>
        <QuizNavigation step={position + 1} valid={!!answers[question.id]} busy={busy}
          back={() => { setError(''); setPosition(position - 1); }}
          advance={() => position + 1 === total ? submit() : setPosition(position + 1)}/>
      </> : <>
        <strong>24 domande · 8–10 minuti · Gratis, senza registrazione</strong>
        <p>Scopri come usi l’AI, come valuti dati e risultati e dove puoi migliorare. Scegli una risposta per domanda. Puoi tornare indietro prima dell’invio finale.</p>
        <p>Riceverai un profilo indicativo con suggerimenti formativi e un PDF gratuito. Il risultato include esperienze autodichiarate e non ha valore certificativo o psicometrico.</p>
        <label>Contesto professionale (facoltativo)
          <select disabled={busy} value={segment} onChange={event => setSegment(event.target.value)}>
            {Object.entries(segments).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <p>Il contesto serve solo alle statistiche aggregate e non incide sul risultato. Le risposte vengono inviate al server per calcolare il profilo e non sono conservate nelle statistiche. <a href="/privacy/#assessment">Informativa privacy sull’Assessment</a></p>
        <button className="button button-primary" onClick={submit} disabled={busy}>{busy ? 'Attendi…' : 'Inizia'}</button>
      </>}
      {error && <p role="alert" className="orientation-error">{error}</p>}
    </div>
  </div></main>;
}
