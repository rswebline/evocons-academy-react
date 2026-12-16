# Architettura frontend

Evocons Academy usa React 19, Vite 6 e Lucide React. `src/main.jsx` monta `App`; `src/config/app.js` classifica il percorso e legge la configurazione pubblica. Header e footer sono condivisi. Nginx prevede il fallback alla pagina di ingresso per le route gestite da React.

| Parte | Responsabilità |
| --- | --- |
| `pages/Home.jsx` | Hero, CTA e catalogo con filtri e tassonomia. |
| `pages/CoursePage.jsx` | Scheda corso, moduli, edizioni e navigazione verso il modulo. |
| `pages/InterestPage.jsx`, `PrivacyPage.jsx` | Manifestazione d'interesse, presa visione e informativa. |
| `pages/OrientationPage.jsx`, `hooks/useOrientation.js`, `components/orientation/` | UI e stato del percorso draft. Il backend decide transizioni e risultati. |
| `services/` | Client per edizioni e orientamento. Catalogo e enrollment chiamano l'API dalle pagine. |
| `styles.css`, `styles/` | Font locali e fogli globali numerati. Il foglio 16 è importato dalla pagina orientamento. |
| `public/`, `scripts/generate-course-page.mjs` | Asset statici e generazione HTML post-build per `/corsi/ai-per-il-lavoro`. |

**Versionato.** Il quiz v1.1 è attivo con `import.meta.env.DEV`. Le estensioni in `infrastructure/directus/` sono copie di riferimento. Il repository API definisce il comportamento autorevole. Per l'instradamento consulta il [contratto API](api-contract.md).

**Operativo verificato in 3.5a.03.** Academy TEST è operativo sul VPS con Directus su `127.0.0.1:8056` via tunnel SSH e un MySQL dedicato. Usare TEST con dati sintetici per le prove autorizzate che prevedono scritture.

**Operativo verificato in 3.5a.04.** Academy TEST conserva le fixture sintetiche. Superati 24 percorsi e 14 scenari di matching. La v1.1 resta draft e il flag pubblico è disattivato. Le route pubbliche Directus sono state verificate in TEST. Il frontend continua a usare il contratto draft in sviluppo. La pubblicazione richiede la mappatura gateway dedicata.

**Operativo verificato in 3.5a.05.** Il limite di 8 KiB è applicato da Nginx prima dell’inoltro. Il gateway quota il client TCP e Directus conserva le protezioni globali e di concorrenza. I percorsi React restano invariati. In TEST sono stati osservati 120 successi complessivi da client distinti prima del 429 globale. Backend e gateway sono tornati allo stato chiuso al termine della prova. [Runbook del gateway](../infrastructure/orientation-test-gateway.md)

**Operativo verificato in 3.5b.04.** La preview protetta serve le letture del catalogo tramite il gateway pubblico e inoltra le sole tre API di orientamento ad Academy TEST. Il candidato sintetico 1.3 è pubblicato in TEST e la v1.1 resta draft amministrativa. Il gateway sostituisce le credenziali del client con una credenziale interna server-side e Directus la verifica insieme al peer fidato. [Runbook preview](../infrastructure/orientation-preview-plan.md)

**Da verificare.** Controlli obbligatori prima del rilascio in produzione. [Matrice](../infrastructure/orientation-preview-plan.md#evidenze-operative-e-controlli-di-rilascio)


## Commercial Launch · brochure ed Enrollment

Il candidato collega nove brochure alla scheda corso. `BrochureRequest.jsx` usa i metadati Materials e mostra la CTA quando la versione privacy coincide con `src/config/privacyNotice.js`. La pagina di conferma invia il token solo dopo un gesto esplicito, poi usa il grant di sessione per il recupero del download. `InterestPage.jsx` invia i dati Enrollment con privacy 1.3. La distinzione tra presa visione e scelta marketing appartiene al contratto API.

La configurazione del candidato `academy-commercial-launch-2026-12-16` usa Node 20.14.0, npm 10.7.0 e il lockfile. Dopo `npm ci`, riprodurre gli asset con:

```bash
VITE_ACADEMY_API_BASE_URL=/api VITE_ACADEMY_MATERIALS_ENABLED=true \
VITE_ACADEMY_ENROLLMENT_ENABLED=true VITE_ACADEMY_PRIVACY_URL=/privacy/ \
VITE_ACADEMY_PRIVACY_VERSION=1.3 VITE_ACADEMY_ORIENTATION_ENABLED=false \
VITE_ACADEMY_UMAMI_MATERIALS_ENABLED=false npm run build
```

I frammenti Nginx Materials definiscono le route pubbliche autorizzate, separano sessione e scritture dalla cache e prevedono un elenco locale dei PDF privati. La configurazione effettiva comprende il virtual host completo e la lista custodita dall’operatore. Il candidato frontend mantiene Orientation fuori dal perimetro del lancio.
