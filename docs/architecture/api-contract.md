# Contratto API frontend–backend

Questa pagina descrive il codice e le configurazioni versionate dei due repository. Le modifiche locali all'enrollment richiedono un confronto con la revisione distribuita. Il backend è la fonte autorevole delle route Directus. Mantieni allineata la pagina omologa nell'altro repository quando cambia il contratto, previa approvazione.

## Route e payload

React aggiunge `/academy` alla base `VITE_ACADEMY_API_BASE_URL`. Con base `/api` le richieste partono da `/api/academy`. Le route in tabella usano quella convenzione.

| Metodo e percorso sotto `/academy` | Route Directus | Contratto |
| --- | --- | --- |
| `GET /courses` | `/academy-catalog/courses` | `data` contiene i corsi pubblicati con tag. `meta.tags` contiene la tassonomia. |
| `GET /courses/:slug/details` | `/academy-catalog/courses/:slug/details` | `data` contiene il corso con gli esiti formativi (`outcomes`). |
| `GET /courses/:slug/modules` | `/academy-catalog/courses/:slug/modules` | `data` contiene l'elenco dei moduli. |
| `GET /courses/:slug/editions` | `/academy-catalog/courses/:slug/editions` | `data` contiene edizioni future pianificate o confermate con calendario attivo, ID, prezzo e date. |
| `GET /courses/:slug/{image,hero-image,overview-image,outcomes-image}` e `GET /courses/:slug/modules/:moduleId/image` | Stessi suffissi sotto `/academy-catalog` | Risposta binaria con tipo MIME, oppure 404 se indisponibile. |
| `POST /enrollment-request` | `/academy-enrollment/enrollment-request` | JSON con dati di contatto, `course_slug`, `edition_id` facoltativo, versione e presa visione dell'informativa, scelta marketing e UTM opzionali. Successo 201. |
| `GET /orientation/quiz` | `/academy-orientation/quiz` | Draft. `data` contiene modalità, `version_id`, titolo e prima domanda. |
| `POST /orientation/next` | `/academy-orientation/next` | Draft. JSON con `version_id` e `history` ordinata di coppie `question_id` / `answer_ids`. Risposta `data.completed` e `data.question`, nulla a percorso concluso. |
| `POST /orientation/result` | `/academy-orientation/result` | Draft. Stesso input di `next`, a percorso completo. `data` contiene `profiles`, `primary_profiles`, `recommendations` e `unmet_preferences`. |

Per il catalogo gestisci 404 e risposte non JSON oltre agli errori interni. L'enrollment può restituire 400 per validazione, 403 per richiesta rifiutata, 404 per corso indisponibile e 422 con `EDITION_NOT_AVAILABLE` per un'edizione indisponibile. Nginx può rispondere 429 per rate limiting. Directus espone anche `GET /academy-enrollment/ping` per diagnostica, fuori dal flusso React.

Le domande del quiz includono ID, testo, tipo di selezione, cardinalità e risposte con ID, etichetta e indicatore di esclusività. Gli ID delle risposte inviati nello storico sono interi. Il server valida versione, percorso e selezioni, con 400 per input invalido e 403 per accesso privo di autorizzazione amministrativa. Le raccomandazioni includono componenti del punteggio, condizioni e avvertenze. `orientation_enabled` è informativo durante lo sviluppo.

## Orientamento pubblico predisposto nel backend

Academy TEST ha verificato le route Directus `GET /academy-orientation/public/quiz`, `POST /academy-orientation/public/next` e `POST /academy-orientation/public/result`. Mantengono la struttura JSON del draft, con `mode: published` su quiz e risultato. Il flag pubblico è disattivato e le route draft del frontend restano riservate al proxy di sviluppo. Il [gateway Nginx TEST](../infrastructure/orientation-test-gateway.md) usa i percorsi React esistenti. Il collaudo end-to-end con Directus TEST ha verificato il routing, i rifiuti prima dell’inoltro oltre 8 KiB, le quote separate e i 404 dopo lo spegnimento del flag. L’attivazione sui virtual host operativi richiede una decisione separata. [Contratto backend](https://github.com/rswebline/evocons-academy-api/blob/main/docs/architecture/api-contract.md)

## Instradamento e stato delle evidenze

- **Versionato.** Vite inoltra catalogo e orientamento a Directus locale. Il comando `npm run dev` usa il binding `127.0.0.1` dichiarato in `vite.config.js`. Il proxy del quiz gestisce l'autenticazione lato server. La modalità `DEV` abilita pagina e CTA. Il proxy Vite copre anche il percorso delle edizioni tramite la regola del catalogo. Le immagini richiedono URL coerenti con l'ambiente.
- **Versionato.** Nginx inoltra catalogo, dettaglio, moduli, immagini e invio della manifestazione d'interesse. La route edizioni è implementata nel backend ma manca nelle regole Nginx versionate. Il draft orientamento è intenzionalmente escluso dalle route pubbliche. L'enrollment richiede una destinazione API appropriata perché il proxy Vite versionato lo esclude.
- **Operativo verificato in 3.5a.03.** Academy TEST è operativo sul VPS con Directus su `127.0.0.1:8056` via tunnel SSH e un MySQL dedicato. Usare TEST con dati sintetici per le prove autorizzate che prevedono scritture.
- **Verificato in locale (T.01d).** Il listener Vite è risultato limitato a `127.0.0.1` con il comando npm su una porta alternativa. La prova ha verificato il socket senza inviare richieste a Directus.
- **Da verificare.** Revisioni distribuite, mapping edizioni, configurazione di sviluppo e collaudo, origini ammesse per enrollment, versione dell'informativa e schema Directus effettivo. Usa configurazioni di test e dati fittizi.
