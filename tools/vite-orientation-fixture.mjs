import { defineConfig } from 'vite';

const prefix = '/api/academy/orientation';
const version = 101;
const flag = process.env.VITE_ACADEMY_ORIENTATION_ENABLED;
const questions = [
  {
    id: 1, code: 'Q1', text: 'Quale obiettivo vuoi approfondire?',
    selection_type: 'single', min_selections: 1, max_selections: 1,
    answers: [{ id: 11, label: 'Automatizzare attività' }, { id: 12, label: 'Esplorare' }],
  },
  {
    id: 2, code: 'Q2', text: 'Quali attività ti interessano?',
    selection_type: 'multiple', min_selections: 1, max_selections: 2,
    answers: [
      { id: 21, label: 'Organizzare dati' },
      { id: 22, label: 'Collegare strumenti' },
      { id: 23, label: 'Nessuna preferenza', is_exclusive: true },
    ],
  },
];
const profile = { code: 'AUT', title: 'Automazione (fixture)', score: 80 };
const recommendation = {
  title: 'Corso dimostrativo', slug: 'ai-per-il-lavoro',
  category: 'base', matching_score: 76, components: { profile: 80 },
  conditional: true, warnings: [{ code: 'experience_gap' }],
};

function send(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(payload));
}

function validHistory(history) {
  return Array.isArray(history) && history.length >= 1 && history.length <= questions.length
    && history.every((step, index) => {
      const question = questions[index];
      if (step?.question_id !== question.id || !Array.isArray(step.answer_ids)) return false;
      const ids = step.answer_ids;
      return ids.length >= question.min_selections && ids.length <= question.max_selections
        && new Set(ids).size === ids.length
        && ids.every(id => question.answers.some(answer => answer.id === id))
        && !(ids.length > 1 && ids.includes(23));
    });
}

async function fixture(request, response, next, mode) {
  const path = request.url ?? '';
  if (!path.startsWith('/api/')) return next();
  if (path === '/api/academy/courses' && request.method === 'GET') {
    return send(response, 200, { data: [], meta: { tags: [] } });
  }
  if (path === prefix + '/quiz' && request.method === 'GET') {
    return send(response, 200, { data: { mode, title: 'Orientamento (fixture locale)', version_id: version, question: questions[0] } });
  }
  if (![prefix + '/next', prefix + '/result'].includes(path) || request.method !== 'POST') {
    return send(response, 404, { error: 'Route fixture non disponibile' });
  }
  try {
    let body = '';
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 8192) return send(response, 413, { error: 'Richiesta troppo grande' });
    }
    const payload = JSON.parse(body);
    if (payload?.version_id !== version || !validHistory(payload.history)) {
      return send(response, 400, { error: 'Storico fixture non valido' });
    }
    const complete = payload.history.length === questions.length;
    if (path.endsWith('/next')) {
      return send(response, 200, { data: { completed: complete, question: questions[payload.history.length] ?? null } });
    }
    if (!complete) return send(response, 400, { error: 'Questionario incompleto' });
    const empty = payload.history[0].answer_ids[0] === 12;
    return send(response, 200, { data: {
      mode, profiles: empty ? [] : [profile], primary_profiles: empty ? [] : [profile],
      recommendations: empty ? [] : [recommendation], unmet_preferences: [],
    } });
  } catch {
    return send(response, 400, { error: 'Richiesta fixture non valida' });
  }
}

// Vite also reads process.env; drop all inherited public variables before resolution.
for (const name of Object.keys(process.env)) {
  if (name.startsWith('VITE_')) delete process.env[name];
}
process.env.VITE_ACADEMY_API_BASE_URL = '/api';
process.env.VITE_ACADEMY_ENROLLMENT_ENABLED = 'false';
if (flag !== undefined) process.env.VITE_ACADEMY_ORIENTATION_ENABLED = flag;

function mount(server, options, mode) {
  if (options.host !== '127.0.0.1' || options.proxy) {
    throw new Error('La fixture richiede loopback e nessun proxy');
  }
  server.middlewares.use((request, response, next) => fixture(request, response, next, mode));
}

export default defineConfig({
  envDir: false,
  server: { host: '127.0.0.1', port: 5180, strictPort: true, cors: false },
  preview: { host: '127.0.0.1', port: 5180, strictPort: true, cors: false },
  plugins: [{
    name: 'orientation-local-fixture',
    configureServer: server => { mount(server, server.config.server, 'draft'); },
    configurePreviewServer: server => { mount(server, server.config.preview, 'published'); },
  }],
});
