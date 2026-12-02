# Istruzioni operative per gli agenti

## Prima di intervenire

- Leggi questo file e i documenti in `docs/`. Controlla `git status --short` in entrambi i repository quando l'intervento coinvolge il contratto API. Preserva tutte le modifiche locali, inclusi i file non tracciati. Se una modifica autorizzata si sovrappone al lavoro esistente, verifica la sovrapposizione prima di intervenire.
- Una volta approvati lo Sprint e i criteri di accettazione, procedi autonomamente con implementazione, test e correzione degli errori entro il perimetro autorizzato. Richiedi approvazione per variazioni di perimetro, decisioni architetturali, scritture su database operativi e deploy. Limita il diff al lavoro assegnato e mantieni la compatibilità del contratto salvo modifiche approvate.
- Nelle evidenze e nei report indica separatamente **versionato** (file e revisione consultati), **operativo verificato** (ambiente e prova autorizzata), **da verificare** (stato sconosciuto). Una configurazione nel repository descrive la configurazione versionata.
- Mantieni segreti e dati personali fuori da documentazione, output, fixture e Git. Usa dati fittizi nei collaudi e gestisci i segreti tramite la configurazione dell'ambiente autorizzato. Le variabili `VITE_*` possono finire nel bundle pubblico.
- `evocons-academy-api` è la fonte autorevole delle estensioni Directus. Conserva tutte le versioni del questionario. La v1.1 è draft e riservata allo sviluppo. In sviluppo `orientation_enabled` è informativo.
- Il deploy in produzione richiede autorizzazione esplicita. Prima di un rilascio autorizzato identifica revisione, ambiente, comandi, verifiche e rollback. Riporta le verifiche eseguite e quelle rimaste aperte.

Consulta [architettura](docs/architecture/overview.md), [contratto API](docs/architecture/api-contract.md) e [debito tecnico](docs/technical-debt.md).

## Accesso ai dati di sviluppo

Academy TEST è operativo sul VPS con Directus su `127.0.0.1:8056` via tunnel SSH e un MySQL dedicato. Usare TEST con dati sintetici per le prove autorizzate che prevedono scritture. Prima di qualsiasi prova che possa scrivere, verifica la destinazione e ottieni approvazione se il database è operativo.

## Sviluppo e verifiche frontend

- Usa `src/config/app.js` per percorsi, parametri UTM e configurazione API. Mantieni il routing coerente con i link e il fallback Nginx. Rispetta l'ordine dei fogli globali e mantieni gli stili del quiz nel suo foglio dedicato.
- Tratta `infrastructure/directus/` come copia storica di riferimento. Per modifiche approvate agli endpoint lavora nel repository API.
- Usa il lockfile npm. Con dipendenze disponibili, `npm run dev` serve l'app in sviluppo, `npm run build` genera `dist/` e `npm run preview` serve la build. Verifica i percorsi diretti, gli stati vuoti e di errore, il layout responsive e, per modifiche al quiz, selezioni, ritorno e risultato in sviluppo.
- Per la manifestazione d'interesse usa un backend di test approvato. L'invio registra dati. Verifica in anticipo destinazione e informativa. Il modulo è governato dalla configurazione frontend.
- `tools/deploy-production.sh` costruisce e trasferisce `dist/`. Il deploy richiede il via libera esplicito e la verifica della destinazione. Qualsiasi script locale non tracciato va trattato come lavoro preesistente.
