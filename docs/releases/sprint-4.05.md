# Sprint 4.05 · AI Literacy Assessment 1.0 · 22 dicembre 2026

**Sprint chiuso.** Il Solution Architect ha approvato il rilascio. Il 22 dicembre 2026 il team ha pubblicato l’Assessment in TEST e PROD. Il collaudo funzionale ha avuto esito positivo. In produzione sono state verificate con successo tutte e nove le brochure.

## Configurazione operativa comunicata alla chiusura

La collection Directus `academy_assessments` è configurata per il JSON versionato del questionario. La tabella MySQL `academy_assessment_analytics` contiene le statistiche aggregate. Gli endpoint REST diretti `/items/academy_assessments` e `/items/academy_assessment_analytics` sono protetti dall’accesso pubblico. Il frontend usa le route applicative di avvio e completamento.

## Revisioni pubblicate su GitHub main

| Componente | Revisione pubblicata | Contenuto |
|---|---|---|
| React | c13fe494deba45d0791055f7b9f4ae7456018e2b | Supplemento 1.0, rimozione delle risposte dallo stato al risultato, roadmap e build di rilascio |
| API | 1a3fc775f5542c2e673a3df7ee83e9af7635d006 | Cancellazione automatica delle statistiche scadute, prove mirate e procedura operativa |

PO e SA hanno approvato il supplemento privacy 1.0, le basi giuridiche e 36 mesi di conservazione. Il contratto privacy dei moduli resta 1.3. La finestra mensile UTC include il mese corrente e i 35 precedenti. L’estensione elimina le righe scadute del solo ai-literacy all’avvio e ogni ora, per tutte le versioni e tutti i segmenti. Recupera eventuali ritardi alla riattivazione. I backup seguono la propria procedura di conservazione.

## Operativo verificato dal team su VPS TEST

Esito MySQL/InnoDB comunicato dal PO prima del consolidamento. Su 40 sessioni e 240 invii concorrenti, 40 completamenti, 200 duplicati respinti, 40 ulteriori replay respinti, 19 contatori corretti e nessun residuo. La prova riguarda la concorrenza in un solo processo, precedente all’aggiunta della cancellazione automatica. Nessuna riesecuzione.

## Verifiche finali locali

Due nuovi test superati con node --test tools/test-assessment-retention.mjs su fixture. Coperti passaggio d’anno, mese corrente incluso, giorno bisestile, esclusione di altri assessment, idempotenza e nuovo tentativo dopo errore. Build finale Vite 6.4.6 riuscita. Controllo statico del bundle superato per Orientation, CTA «Scarica il programma», pagina di conferma Materials, API e testo privacy. Nessun PDF privato o script SQL nel dist. Le suite storiche e le prove browser precedenti non sono state ripetute.

## Tracciabilità

Gli esiti di pubblicazione e collaudo sono quelli comunicati dal PO il 22 dicembre 2026. Il consolidamento documentale conserva le revisioni applicative rilasciate e il pacchetto originale Academy-4.05.tar.gz. Le istruzioni pre-rilascio incluse nell’archivio descrivono lo stato precedente alla pubblicazione.

## Prossimi passi approvati dal PO

Lo Sprint 4.06 comprende Academy for Business & Contatti, con pagina Aziende, pagina Contatti Academy e riallineamento delle CTA. Seguono l’Area Risorse nello Sprint 4.07 e la chiusura della milestone Academy nello Sprint 4.08. La successiva rivisitazione di evocons.it comprende la valorizzazione dell’offerta Academy B2C. Il box LinkedIn non cliccabile è registrato nel backlog del sito istituzionale.

[Roadmap](../roadmap.md) · [Backlog evocons.it](../backlog-evocons-it.md)

## Build pubblicata

Orientation e Materials devono essere entrambi attivi in fase di compilazione. Nel contesto PROD già configurato, conservando URL privacy, impostazioni Enrollment e gli altri valori approvati, usare:

```sh
bash scripts/build-sprint-405.sh
```

I due flag richiedono la stringa esatta true. Il flag Umami non abilita Materials. La configurazione successiva sul server non modifica il bundle già compilato. Verificare anche la pipeline che esegue npm run build durante il rilascio. Il supplemento Assessment 1.0 non sostituisce la versione 1.3 dei moduli.
