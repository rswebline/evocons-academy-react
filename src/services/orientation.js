import { ORIENTATION_API_URL } from '../config/app';

const unavailable = 'Orientamento temporaneamente non disponibile. Riprova tra poco.';

function rateLimitMessage(retryAfter) {
  const value = retryAfter?.trim();
  const delay = value && (/^\d+$/.test(value)
    ? Number(value)
    : Math.ceil((Date.parse(value) - Date.now()) / 1000));
  return Number.isSafeInteger(delay) && delay > 0
    ? `Troppe richieste. Riprova tra ${delay} ${delay === 1 ? 'secondo' : 'secondi'}.`
    : 'Troppe richieste. Attendi prima di riprovare.';
}

async function request(endpoint, body, signal) {
  let response;
  try {
    response = await fetch(`${ORIENTATION_API_URL}/${endpoint}`, {
      method: body === undefined ? 'GET' : 'POST',
      signal,
      ...(body === undefined ? {} : {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error(unavailable);
  }

  if (response.status === 404) throw new Error('Questionario non disponibile.');
  if (response.status === 429) throw new Error(rateLimitMessage(response.headers.get('Retry-After')));
  if (response.status >= 500) throw new Error(unavailable);
  if (!response.ok) throw new Error(`Impossibile completare la richiesta di orientamento (${response.status}).`);

  const payload = await response.json().catch(() => null);
  if (!payload?.data) throw new Error('Risposta del servizio non valida.');
  return payload.data;
}

export const getQuiz = signal => request('quiz', undefined, signal);
export const nextQuestion = (version_id, history) => request('next', { version_id, history });
export const getResult = (version_id, history) => request('result', { version_id, history });
