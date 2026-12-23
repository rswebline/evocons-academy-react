# Sprint 4.06 · Academy for Business & Contatti · 23 dicembre 2026

**Completato.** PO e SA hanno confermato il rilascio e la validazione positiva di Academy-4.06-r2 in TEST e PROD.

## Funzionalità

- **Academy for Business** (`/aziende/`). Il catalogo è il punto di partenza. L’assessment guida la scelta dei corsi, le esercitazioni riflettono ruoli, processi e strumenti dell’organizzazione e la valutazione riguarda l’applicazione delle competenze. La pagina presenta sei ambiti, inclusa Cybersecurity Awareness, e le cinque fasi della sezione «Il metodo EvoCons Academy».
- **Contatti Academy** (`/contatti/`). I percorsi «Per me» e «Per la mia azienda» preparano oggetto e messaggio per `academy@evocons.it`. L’indirizzo è visibile e copiabile. L’utente completa l’invio nella propria app di posta. Nessun nuovo modulo o endpoint.
- **Navigazione**. Header, footer, homepage e catalogo puntano alle nuove destinazioni. «Porta questo corso nel tuo team» preseleziona il percorso aziendale e il corso. Se il corso non è riconosciuto rimane disponibile il contatto generico.
- **Revisione r2**. Unica variazione rispetto alla prima build 4.06, apertura in una nuova scheda dei link LinkedIn di Risorse, Contatti e footer con `target="_blank"` e `rel="noopener noreferrer"`.

## Rilascio e tracciabilità

| Voce | Riferimento |
| --- | --- |
| Archivio definitivo | `Academy-4.06-r2.tar.gz` |
| SHA256 | `245c3c3537142de622525afc57db2019b75cf95888d76a192046089931894b56` |
| React su GitHub main | `4b5204a7952f19e03742ee561eea6aaa9df4ecde` |
| Backup PROD comunicato dal PO | `academy_20261223_155811` |

Il rilascio riguarda solo il frontend compilato in `frontend/dist/`. La build conserva le impostazioni 4.05 con Orientation, Materials ed Enrollment attivi, base API `/api`, privacy `/privacy/` versione `1.3` e Umami Materials disattivato. Backend, database, infrastruttura e sito istituzionale evocons.it sono rimasti invariati.

## Collaudi

**Locale.** La prima build ha superato i controlli a 320, 390, 768, 1024 e 1440 px. Sulla r2 le prove Chrome con dati sintetici a 390 e 1440 px hanno verificato gli attributi LinkedIn, le CTA, la navigazione da tastiera negli esempi, la preselezione e il cambio del percorso, la ricarica, la composizione delle email e la copia simulata anche in caso di permesso negato. Verificati anche apertura e chiusura della brochure, collegamento all’edizione, abilitazione del modulo di interesse e accesso a orientamento, assessment e privacy. Nessun invio reale nelle prove locali.

**TEST e PROD.** Esito positivo comunicato dal PO a chiusura della validazione con il SA. La chiusura documentale non ha comportato nuove prove sugli ambienti.

## Rollback frontend

1. Identificare l’ambiente e verificare la disponibilità della release precedente. Per PROD il riferimento di ripristino è `academy_20261223_155811`. Per TEST usare la copia precedente dello stesso ambiente.
2. Ripristinare il frontend precedente mediante la procedura del sito, commutando atomicamente il puntatore alla release ripristinata. Conservare gli asset necessari ai client in cache.
3. Controllare homepage, catalogo, orientamento, brochure, manifestazione di interesse e assessment. Nessun ripristino di database, API o infrastruttura.

La procedura è documentata per eventuale necessità. Nessun rollback è stato eseguito durante la chiusura.
