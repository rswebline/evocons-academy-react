import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, X } from 'lucide-react';
import { brochureAttribution, fetchBrochure, MATERIALS_API, trackBrochure } from '../services/materials';
import './BrochureRequest.css';

export default function BrochureRequest({ slug }) {
  const [brochure, setBrochure] = useState(null);
  const [status, setStatus] = useState('idle');
  const dialog = useRef(null);
  const opener = useRef(null);
  const statusHeading = useRef(null);
  const pending = useRef(false);
  const intent = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchBrochure(slug, { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setBrochure(result);
    }).catch(() => {});
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (status === 'accepted' && dialog.current?.open) statusHeading.current?.focus();
  }, [status]);

  if (!brochure) return null;

  function open() {
    trackBrochure('brochure_cta_click', brochure);
    dialog.current.showModal();
    trackBrochure('brochure_popup_open', brochure);
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = JSON.stringify({
      material_key: brochure.material_key,
      displayed_version: brochure.version,
      email: String(values.get('email')).trim(),
      privacy_notice_version: brochure.privacy_notice_version,
      privacy_notice_acknowledged: values.has('privacy'),
      marketing_notice_version: brochure.marketing_notice_version,
      marketing_consent: values.has('marketing'),
      utm: brochureAttribution(),
    });
    if (intent.current?.payload !== payload) {
      intent.current = { payload, key: crypto.randomUUID() };
    }
    pending.current = true;
    setStatus('sending');
    try {
      const result = await fetch(`${MATERIALS_API}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': intent.current.key },
        body: payload,
        referrerPolicy: 'no-referrer',
      });
      if (result.status === 202) {
        intent.current = null;
        setStatus('accepted');
      } else if (result.status === 409) {
        const updated = await fetchBrochure(slug, { cache: 'no-store' });
        form.reset();
        if (!updated) {
          dialog.current?.close();
          setBrochure(null);
        } else {
          setBrochure(updated);
        }
        intent.current = null;
        setStatus('changed');
      } else {
        setStatus(result.status === 429 ? 'limited' : result.status === 400 ? 'invalid' : 'error');
      }
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  }

  const errors = {
    error: 'La richiesta non è riuscita. Riprova tra qualche istante.',
    limited: 'Hai fatto troppe richieste. Attendi prima di riprovare.',
    changed: 'Il programma o i testi sono stati aggiornati. Rileggi l’informativa e invia di nuovo.',
    invalid: 'Controlla l’indirizzo email e la presa visione dell’informativa.',
  };

  return <section className="section brochure-section" aria-labelledby="brochure-banner-title">
    <div className="container">
      <div className="brochure-banner">
        <div>
          <h2 id="brochure-banner-title">Il programma in dettaglio</h2>
          <p>Consulta obiettivi formativi, argomenti e competenze del corso.</p>
        </div>
        <button ref={opener} className="button button-primary conversion" type="button" onClick={open}>
          Scarica il programma <ArrowDownToLine size={17} aria-hidden="true"/>
        </button>
      </div>
    </div>

    <dialog ref={dialog} className="brochure-dialog" aria-labelledby="brochure-dialog-title"
      onClose={() => opener.current?.focus()}>
      <button className="brochure-close" type="button" aria-label="Chiudi"
        onClick={() => dialog.current.close()}><X size={20} aria-hidden="true"/></button>
      <img className="brochure-preview" src={brochure.preview_url}
        alt={`Anteprima della brochure di ${brochure.title}`} width="1200" height="675" loading="lazy"/>
      <div className="brochure-content">
        <h2 id="brochure-dialog-title">Ricevi il programma</h2>
        {status === 'accepted' ? <div ref={statusHeading} tabIndex={-1} role="status">
          <h3>Controlla la posta</h3>
          <p>Cerca l’email di EvoCons Academy con il link al programma.</p>
        </div> : <>
          <p>Ti invieremo un link per confermare il tuo indirizzo e scaricare il PDF di <strong>{brochure.title}</strong>.</p>
          <form onSubmit={submit} key={`${brochure.version}|${brochure.privacy_notice_version}|${brochure.marketing_notice_version}`}>
            <fieldset disabled={status === 'sending'} className="brochure-fields">
              <label htmlFor="brochure-email">Indirizzo email</label>
              <input id="brochure-email" name="email" type="email" autoComplete="email" maxLength={254} required />
              <label className="brochure-check"><input name="privacy" type="checkbox" required />
                <span>Ho preso visione dell’informativa sul trattamento dei dati.</span>
              </label>
              <a href={brochure.privacy_notice_url} target="_blank" rel="noopener noreferrer">Consulta l’informativa privacy</a>
              <label className="brochure-check"><input name="marketing" type="checkbox" />
                <span>Desidero ricevere aggiornamenti sui corsi e sulle iniziative EvoCons Academy (facoltativo).</span>
              </label>
              <button className="button button-primary conversion" type="submit">
                {status === 'sending' ? 'Invio in corso…' : 'Inviami il link'}
              </button>
            </fieldset>
            {status === 'sending' && <p role="status">Stiamo elaborando la richiesta.</p>}
            {errors[status] && <p role="alert">{errors[status]}</p>}
          </form>
        </>}
      </div>
    </dialog>
  </section>;
}
