# Roadmap Evocons Academy

## Roadmap approvata dal Product Owner · 22 dicembre 2026

| Sprint | Obiettivo | Perimetro approvato |
| --- | --- | --- |
| 4.07 | Area Risorse | Realizzare l’Area Risorse di Academy. |
| 4.08 | Consolidamento e chiusura | Consolidare Academy e chiudere la milestone. |

**Milestone successiva · Rivisitazione di evocons.it.** Valorizzare anche l’offerta Academy B2C sul sito istituzionale. Il [backlog di evocons.it](backlog-evocons-it.md) registra il problema del box LinkedIn non cliccabile.

## Release concluse

- **Academy 2.0 — Homepage e Catalogo.** Chiusa il 2 dicembre 2026 dopo il collaudo di produzione del commit `42e6e92b15c1a46633b89be46ca16e624485fc69`. [Documentazione di rilascio](releases/academy-2.0.md)

## Sprint conclusi

| Sprint | Esito |
| --- | --- |
| 4.06 — Academy for Business & Contatti | Completato il 23 dicembre 2026. Validazione PO–SA positiva in TEST e PROD per Academy-4.06-r2. React `4b5204a` consolidato su main. [Registro di chiusura](releases/sprint-4.06.md) |
| 4.05 — AI Literacy Assessment 1.0 | Chiuso il 22 dicembre 2026 con approvazione del Solution Architect e pubblicazione in TEST e PROD. Collaudo funzionale positivo e nove brochure su nove verificate in PROD. Revisioni GitHub main React `c13fe49` e API `1a3fc77`. [Registro di chiusura](releases/sprint-4.05.md) |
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

## Pianificazione precedente · 16 dicembre 2026

La sequenza del 22 dicembre sostituisce le priorità del 16 dicembre. La [roadmap precedente](https://github.com/rswebline/evocons-academy-react/blob/c13fe49/docs/roadmap.md) conserva le iniziative allora previste.

## Altre iniziative senza sprint assegnato

Perimetro, priorità e date delle iniziative seguenti saranno definiti con Product Owner e Solution Architect.

| Iniziativa | Obiettivo e decisioni da preparare |
| --- | --- |
| Evocons Content Hub | CMS editoriale in Directus condiviso da evocons.it e academy.evocons.it. Definire modello, responsabilità redazionali, stati di pubblicazione e accesso ai contenuti pubblici. |
| Evocons CRM | Gestione centralizzata di lead e clienti. Definire titolarità, finalità, accessi, conservazione e migrazione delle manifestazioni di interesse. |
| Evocons Editorial Agent | Automazione editoriale con supervisione umana. Definire le fasi in cui l'agente prepara il contenuto e quelle in cui un revisore approva o pubblica. |
| Integrazione reciproca evocons.it e academy.evocons.it | Collegamenti coordinati tra le piattaforme, con voci di navigazione e convenzioni di attribuzione condivise. Il collegamento Academy → Evocons introdotto in H.05 precede l'intervento sul sito corporate. |
