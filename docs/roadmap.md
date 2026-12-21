# Roadmap Evocons Academy

## Sprint 4.05 · AI Literacy Assessment v1.0

Consolidato il 21 dicembre 2026, in attesa di autorizzazione SA al rilascio. CTA e pagina `/ai-literacy-assessment/`, questionario gratuito di 24 domande, profilo su sei dimensioni, suggerimenti dal catalogo e PDF generato nel browser. Supplemento privacy 1.0 approvato da PO e SA. Cancellazione automatica con finestra di 36 mesi UTC. Prova concorrente MySQL/InnoDB superata su TEST secondo il PO, con 19 contatori corretti. Prossimi passi autorizzati separatamente dal SA: aggiornare TEST, verificare la cancellazione e il ripristino delle brochure, poi promuovere lo stesso pacchetto in PROD.

## Release concluse

- **Academy 2.0 — Homepage e Catalogo.** Chiusa il 2 dicembre 2026 dopo il collaudo di produzione del commit `42e6e92b15c1a46633b89be46ca16e624485fc69`. [Documentazione di rilascio](releases/academy-2.0.md)

## Sprint conclusi

| Sprint | Esito |
| --- | --- |
| 4.01 — Scopri il metodo | Accettato il 4 dicembre 2026 da Stefano (PO) e Charlie (SA). Pagina `/metodo/` completata. Reva **PASS** sul commit `87c0b65ff623eeba4a5599a900b6a7e38f882c20`. Tempo di esecuzione **5 minuti e 7 secondi**. Il commit accettato è la baseline incrementale per lo Sprint 4.02. [Registro di esecuzione](sprint-4.01-registro-esecuzione.md) |
| 3.5b.05 e Sprint 3.5b | Chiusura formale il 4 dicembre 2026. Matrice tecnica approvata dal Solution Architect con 7 PASS su 7 e valutazione funzionale del questionario in preview accettata dal Product Owner. Release di riferimento `9932ed3bd770-1154efe68c1f`. [Matrice](infrastructure/orientation-preview-plan.md#chiusura-tecnica-35b-e-collaudo-browser-35b05) |
| 3.5b.04 | Gateway preview approvato. Le tre API di orientamento raggiungono Academy TEST e richiedono Basic Auth. [Evidenze e controlli aperti](infrastructure/orientation-preview-plan.md#evidenze-operative-e-controlli-di-rilascio) |
| 3.5b.03 | Dati TEST e loader amministrativo approvati. Candidata 1.3 draft equivalente alla v1.1, fixture PMI allineata al catalogo e ramo pubblico spento. |
| 3.5b.02 | Integrazione frontend approvata. Flag spento di default, sviluppo draft preservato e collaudo locale con fixture superato. [Contratto](architecture/api-contract.md#integrazione-frontend-35b01-e-35b02) |
| 3.5a.06 | Collaudo tecnico conclusivo approvato. Sprint 3.5a chiuso con 7 PASS, 0 FAIL e 3 verifiche obbligatorie trasferite alla 3.5b. [Matrice e checklist](infrastructure/orientation-test-gateway.md#35a06--checklist-tecnica-conclusiva) |
| 3.5a.05 | Gateway Nginx isolato collaudato con Directus TEST. Limite di 8 KiB prima del proxy, 30 richieste/minuto per client e 120 globali verificate. Flag spento, fixture a draft, credenziale temporanea rimossa e listener arrestato. |
| 3.5a.04 | Hardening orientamento approvato. In Academy TEST sono passati 24 percorsi e 14 scenari di matching. Separazione draft/pubblico verificata, fixture sintetiche conservate e flag pubblico spento. |
| 3.5a.03 | Academy TEST operativo e isolato, con confronto MySQL a zero differenze funzionali. |
| H.06 | Catalogo dinamico separato dalla homepage e disponibile in `/corsi/`. Armonizzate le schede corso e mantenuti filtri, URL e UTM. |
| C.03 | Completate le cinque sezioni della pagina Corsi e l'integrazione delle professioni con le API C.02. Il Product Owner ha approvato la release preview `92465570fa50-6a3ac7cc6568`. |

H.06 precede C.03 nella genealogia di `main`. Consulta la [documentazione della pagina Corsi](architecture/catalog-page.md).

## Roadmap approvata · 16 dicembre 2026

1. **Release Consolidation.** Identificare i sorgenti del Commercial Launch e riconciliarli con gli artefatti PROD.
2. **Commercial Lead Management.** Notifiche interne, conferma Enrollment al prospect e dashboard Directus.
3. **Metodo, formatori e Academy for Business.** Usare la pagina Metodo già disponibile e completare i contenuti approvati.
4. **Orientation e AI Literacy Assessment.** Riprendere il gate pubblico di Orientation e definire l’assessment come percorso distinto.
5. **Career Development.** Evolvere la pagina Sviluppo professionale e il collegamento al catalogo.
6. **Knowledge Hub.** Consolidare risorse, tassonomia e responsabilità editoriali.

La roadmap registra l’ordine approvato. Le singole iniziative seguono il mandato di avvio applicabile.

## Iniziative future

La 3.5b.01 ha definito le destinazioni della preview. [Decisioni e contratto](architecture/api-contract.md#integrazione-frontend-35b01-e-35b02)

**Sprint 3.5c da avviare.** Il nuovo modello operativo multi-agent richiede l’approvazione del Solution Architect e del Product Owner. La [checklist 3.5c](infrastructure/orientation-preview-plan.md#controlli-trasferiti-alla-35c) raccoglie i controlli editoriali, funzionali, algoritmici e di sicurezza obbligatori prima del rilascio.

Perimetro, priorità e date delle iniziative seguenti saranno definiti con Product Owner e Solution Architect.

| Iniziativa | Obiettivo e decisioni da preparare |
| --- | --- |
| Evocons Content Hub | CMS editoriale in Directus condiviso da evocons.it e academy.evocons.it. Definire modello, responsabilità redazionali, stati di pubblicazione e accesso ai contenuti pubblici. |
| Evocons CRM | Gestione centralizzata di lead e clienti. Definire titolarità, finalità, accessi, conservazione e migrazione delle manifestazioni di interesse. |
| Evocons Editorial Agent | Automazione editoriale con supervisione umana. Definire le fasi in cui l'agente prepara il contenuto e quelle in cui un revisore approva o pubblica. |
| Integrazione reciproca evocons.it e academy.evocons.it | Collegamenti coordinati tra le piattaforme, con voci di navigazione e convenzioni di attribuzione condivise. Il collegamento Academy → Evocons introdotto in H.05 precede l'intervento sul sito corporate. |

### Sprint 4.05 · Build PROD

Orientation e Materials devono essere entrambi attivi in fase di compilazione. Nel contesto PROD già configurato, conservando URL privacy, impostazioni Enrollment e gli altri valori approvati, usare:

```sh
bash scripts/build-sprint-405.sh
```

I due flag richiedono la stringa esatta true. Il flag Umami non abilita Materials. La configurazione successiva sul server non modifica il bundle già compilato. Verificare anche la pipeline che esegue npm run build durante il rilascio. Il supplemento Assessment 1.0 non sostituisce la versione 1.3 dei moduli.
