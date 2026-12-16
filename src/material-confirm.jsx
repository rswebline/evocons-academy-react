import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine } from 'lucide-react';
import { MATERIALS_API, MATERIALS_ENABLED } from './services/materials';
import './styles/fonts.css';
import './styles/01-foundation.css';
import './components/BrochureRequest.css';

function readLink() {
  const token = new URLSearchParams(location.hash.slice(1)).get('token');
  if (location.search || location.hash) {
    history.replaceState(null, '', location.pathname);
  }
  return {
    token: token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null,
    invalidLink: Boolean(token && !/^[A-Za-z0-9_-]{43}$/.test(token)),
  };
}

async function currentGrant(signal) {
  const result = await fetch(`${MATERIALS_API}/session`, {
    cache: 'no-store', referrerPolicy: 'no-referrer', signal,
  });
  const sessions = result.ok ? (await result.json()).grants : [];
  return Array.isArray(sessions) && sessions.length === 1 ? sessions[0] : null;
}

function downloadFile(blob, header) {
  const file = header?.match(/filename="?([A-Za-z0-9._-]+\.pdf)"?/i)?.[1] || 'programma-evocons-academy.pdf';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function MaterialConfirmation({ link }) {
  const token = useRef(link.token);
  const pending = useRef(false);
  const [grant, setGrant] = useState(null);
  const [state, setState] = useState(link.token ? 'ready' : link.invalidLink ? 'invalid' : 'loading');

  useEffect(() => {
    if (!MATERIALS_ENABLED || link.token || link.invalidLink) return;
    const controller = new AbortController();
    currentGrant(controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setGrant(result);
      setState(result ? 'ready' : 'invalid');
    }).catch(() => {
      if (!controller.signal.aborted) setState('invalid');
    });
    return () => controller.abort();
  }, [link]);

  async function confirmAndDownload() {
    if (pending.current || (!token.current && !grant)) return;
    pending.current = true;
    setState('sending');
    try {
      const result = await fetch(`${MATERIALS_API}/${token.current ? 'verify' : 'download'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(token.current ? { token: token.current } : { download_ref: grant.download_ref }),
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
      const reference = result.headers.get('X-Academy-Material-Grant');
      if (reference) {
        token.current = null;
        setGrant({ download_ref: reference });
      }
      if (result.ok && result.headers.get('Content-Type')?.split(';')[0] === 'application/pdf') {
        token.current = null;
        const blob = await result.blob();
        if (!blob.size || blob.size > 10 * 1024 * 1024) throw new Error('Invalid PDF size');
        downloadFile(blob, result.headers.get('Content-Disposition'));
        setState('downloaded');
        return;
      }
      if ([401, 404, 410].includes(result.status)) {
        setState('invalid');
        return;
      }
      setState('retry');
    } catch {
      setState('retry');
    } finally {
      pending.current = false;
    }
  }

  return <main className="material-landing">
    <article aria-labelledby="material-title">
      <a className="material-brand" href="/">evocons <span>academy</span></a>
      {!MATERIALS_ENABLED || state === 'invalid' ? <>
        <h1 id="material-title">Richiedi un nuovo link</h1>
        <p>Questo link potrebbe essere già stato utilizzato o non essere più valido. Puoi richiedere nuovamente il programma dalla scheda del corso.</p>
        <a className="button button-outline" href="/corsi/">Torna ai corsi</a>
      </> : state === 'downloaded' ? <>
        <h1 id="material-title">Download avviato</h1>
        <p role="status">Troverai il programma nei download del browser.</p>
        <a className="button button-outline" href="/corsi/">Torna ai corsi</a>
      </> : <>
        <h1 id="material-title">Scarica il programma</h1>
        <p>Conferma il tuo indirizzo per scaricare il PDF di EvoCons Academy.</p>
        <button className="button button-primary" type="button" onClick={confirmAndDownload}
          disabled={state === 'sending' || state === 'loading'}>
          Conferma email e scarica il PDF <ArrowDownToLine size={17} aria-hidden="true"/>
        </button>
        {state === 'sending' && <p role="status">Stiamo preparando il download…</p>}
        {state === 'retry' && <p role="alert">Il download non è riuscito. Riprova oppure riapri il link ricevuto.</p>}
      </>}
    </article>
  </main>;
}

createRoot(document.getElementById('root')).render(<MaterialConfirmation link={readLink()}/>);
