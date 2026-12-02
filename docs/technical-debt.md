# Debito tecnico frontend

Le priorità sono proposte. L'attuazione segue il perimetro dello Sprint approvato e le regole di approvazione di [AGENTS.md](../AGENTS.md).

| Priorità | Riscontro versionato o locale | Dipendenza e intervento proposto |
| --- | --- | --- |
| Chiuso in 3.5a.04 | Academy TEST conserva le fixture sintetiche. Collaudo autenticato completato con 24 percorsi e 14 scenari di matching. | Riutilizzare le fixture nel prossimo collaudo con il flag pubblico disattivato fuori dalle prove autorizzate. |
| Alta | Gateway Nginx collaudato in TEST con limite di 8 KiB prima del parsing e quote separate. Flag pubblico spento. | Prima di un rilascio, approvare la topologia operativa, il perimetro di fiducia e la rotazione della credenziale. Verificare framing sulle versioni HTTP effettive e capacità con proxy o più istanze. |
| Alta | React richiede le edizioni. Nginx versionato omette la route, presente nel backend. | Confermare configurazione operativa e revisione Directus. Allineare il mapping previa approvazione e verificare scheda corso e modulo. |
| Media | Copie Directus nel frontend divergenti dall'API autorevole. | Identificare eventuali consumatori delle copie e concordarne il ciclo di vita. |
| Media | Mancano suite automatizzate frontend e workflow CI versionati. | Concordare fixture e ambiente. Coprire routing, catalogo, edizioni, modulo e quiz draft. |
| Media | Deploy manuale con documentazione di sprint e verifiche frammentarie. | Documentare prerequisiti, configurazione pubblica, controlli post-rilascio e rollback. |

**Scelta architetturale.** L'assenza del quiz draft dalle route pubbliche è prevista.

**Da verificare operativamente.** Instradamento edizioni, collaudo funzionale con dati sintetici e compatibilità dell'informativa con la revisione enrollment attiva. Nessuna verifica runtime raccolta per questa pagina.

## Consolidamento T.01d

Le regole Git coprono `env.production` e le varianti locali di `.env`. `.env.example` resta disponibile come modello senza segreti. Il comando `npm run dev` eredita il binding `127.0.0.1` da Vite. Conservare il binding di loopback per gli avvii che attivano il proxy autenticato.

### Inventario per la pulizia proposta

Inventario dei file di progetto, escluse dipendenze, output della build frontend e metadati Git.

| Stato Git | Percorsi |
| --- | --- |
| Versionati | `src/Archivio.zip`, `src/main.jsx.bck.jsx`, `src/main.jsx.sprint0.backup`, `src/styles.css.bck.css`, `src/styles.pre-modularization.css.bak` |
| Locali non tracciati | `src/pages/Home.jsx.filters.bak`, `src/pages/Home.jsx.sprint1.bak`, `src/pages/Home.jsx.taxonomy.bak.2026-11-24T14-25-03-508Z`, `src/styles.css.sprint1.bak`, `src/styles/15-catalog-filters.css.filters.bak`, `infrastructure/directus/academy-catalog/index.bck.js` |
| Copie Directus versionate | `infrastructure/directus/academy-catalog/` e `infrastructure/directus/academy-enrollment/`, inclusi i manifest. La fonte autorevole è il repository API. |

**Consolidamento 3.5a.03.** I backup storici tracciati elencati sopra restano nel repository. La loro rimozione è rinviata a un intervento dedicato.

Proposta di pulizia. Verificare riferimenti nel codice, nelle procedure e nei pacchetti di rilascio. Dopo approvazione, archiviare fuori dal repository gli eventuali file ancora utili e rimuovere i backup, lo ZIP e le copie Directus prive di consumatori. Concordare con il proprietario il trattamento dei backup locali.

## Backlog H.01

| Voce | Evidenza e criterio di completamento |
| --- | --- |
| Sforamento orizzontale a 320 px in «Perché Academy» | **Risolto in H.03.** La nuova griglia del blocco e il layout di «A chi ci rivolgiamo» a colonna singola fino a 360 px eliminano lo sforamento della homepage. Verificato in Chrome a 320, 375, 768, 1024 e 1440 px. |
| Attivazione delle CTA «Trova il tuo percorso» | Header e Hero mantengono le CTA disabilitate nelle build pubbliche. Attivarle dopo l'approvazione del flusso pubblico di orientamento, con una destinazione disponibile e verifiche su accessibilità, navigazione e parametri UTM. Preservare le versioni del quiz e l'accesso riservato alle API draft. |

## Stato di rilascio H.05

| Stato | Priorità | Voce |
| --- | --- | --- |
| Risolto | — | Sezione legacy «A chi ci rivolgiamo» e relativi anchor rimossi. CTA finale e Footer aggiornati. I link disciplinari del Footer usano il filtro del catalogo esistente anche da pagine interne. |
| Residuo | Media | I fallback editoriali dei corsi possono richiedere immagini esterne. Verificare disponibilità e possibilità di usare risorse locali o del catalogo. |
| Residuo | Bassa | Consolidare i test browser in CI e definire una baseline Lighthouse riproducibile. |
| In preparazione | Media | Orientamento pubblico, Assessment, pagine Metodo, Sviluppo professionale, Risorse e Academy for Business. La homepage offre gli anchor alle sezioni disponibili e uno stato esplicito per le destinazioni non ancora pronte. |
| Verifica prima del rilascio | Alta | Confermare sul gateway autenticato il catalogo reale, la matrice di accesso API in sola lettura e l'header di non indicizzazione anche sulle risposte autenticate. Completare il smoke test Safari e confermare con il Product Owner i riferimenti fiscali, le eventuali pagine legali aggiuntive e i profili social da mostrare. |

Il Footer mantiene il link all'informativa Privacy e il riferimento alla ragione sociale verificabile nell'informativa. I collegamenti interni conservano gli UTM già supportati. Verso Evocons si inoltrano solo valori riconosciuti di `utm_source` e `utm_medium`, senza parametri liberi o referer. Le quattro evoluzioni concordate sono registrate nella [roadmap](roadmap.md).

## Corsi in evidenza in homepage

- **Priorità futura.** Valutare fino a tre corsi in evidenza in homepage, selezionati sulla base di dati di interesse e conversione. La definizione delle metriche e dei criteri di selezione precede l’implementazione. H.06 mantiene l’accesso al catalogo tramite la sezione Offerta formativa.

## Spazio disco per la build frontend

- **Superato per Academy 2.0.** Durante la rifinitura C.03, `npm ci` era fallito con `ENOSPC` durante l’estrazione di `lucide-react`. La build finale del 2 dicembre 2026 ha completato `npm ci` dal lockfile in un ambiente temporaneo nuovo. [Esiti del rilascio](releases/academy-2.0.md)
- **Manutenzione del Mac aperta, priorità media.** Misurare il picco di spazio richiesto da installazione, cache e build. Definire una soglia di spazio libero e una procedura di pulizia limitata agli artefatti temporanei del runner. Chiudere la voce dopo avere documentato e verificato entrambe le misure.
