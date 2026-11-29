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

**Operativo dichiarato.** Lo sviluppo locale accede a Directus sul VPS tramite tunnel SSH. Non è ancora disponibile un ambiente dati di collaudo isolato.

**Operativo verificato.** Nessuna verifica runtime in questo sprint.

**Da verificare.** Configurazione effettiva dei proxy, destinazioni di collaudo e mappatura fra revisioni e release.
