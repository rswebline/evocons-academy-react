# C.03 — Pagina Corsi e professioni

**Stato.** H.06 e C.03 sono conclusi e integrati in `main` tramite fast-forward. H.06 (`f05991542bfcc9fc79b1f7f931bdf9452852bc9e`) introduce la pagina autonoma `/corsi/` ed è la base di C.03. La revisione finale C.03 (`92465570fa50986ac102476159f47fa83e3e610a`) corrisponde alla release preview `92465570fa50-6a3ac7cc6568`, approvata dal Product Owner.

La pagina contiene Hero, Orientamento, Catalogo, Capire i percorsi e Primi passi. Il catalogo riusa i dati e l'ordinamento H.06. I filtri `ambito` e `tipologia` si applicano a tutto il dataset, prima del limite iniziale di 3, 4 o 6 card. L'espansione si mantiene durante il resize e si azzera al cambio dei filtri. URL, storico e UTM seguono il routing condiviso. Ogni card offre un solo collegamento alla scheda del corso.

La homepage carica `/api/academy/job-families`. Il catalogo carica `/api/academy/job-roles` e raggruppa i ruoli per famiglia nell'ordine restituito dall'API. Il collegamento dalla homepage punta a `/corsi/#capire-i-percorsi`. La sezione professioni rimane indipendente dai filtri catalogo. Il proxy Vite delle due route è limitato al listener loopback esistente e usa il tunnel Directus già previsto. L'artefatto preview usa il gateway pubblico same-origin con base `/api`.

Il questionario v1.1 avvia Q1 sulla situazione professionale attuale. La motivazione di Q2 dipende dalla risposta di Q1 e usa varianti contestuali. Con il flag spento la fascia Orientamento mantiene i due controlli e la CTA disabilitati. Con l’orientamento disponibile la fascia espone la stessa CTA usata nel resto del sito e lascia le selezioni al questionario. Il server di sviluppo mantiene l’accesso al draft.
