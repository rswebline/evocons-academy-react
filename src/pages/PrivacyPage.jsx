import React from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, ChartNoAxesCombined, GraduationCap, Menu, MonitorPlay, Sparkles, Users, X, Lightbulb, BriefcaseBusiness, Clock3, Code2, Workflow, Target, Laptop, MapPin, CheckCircle2, CalendarDays } from 'lucide-react';
import { withUtm } from '../config/app';
import { ACADEMY_PRIVACY_NOTICE_VERSION } from '../config/privacyNotice';

function PrivacyPage() {
  React.useEffect(() => {
    document.title = 'Informativa privacy | Evocons Academy';
  }, []);
  return <main className="interest-page" id="home">
    <section className="interest-intro"><div className="container">
      <a className="course-back" href={withUtm('/#')}>← Torna ad Academy</a>
      <p className="eyebrow">EVOCONS ACADEMY · PRIVACY</p>
      <h1>Informativa sul <span>trattamento dei dati.</span></h1>
      <p>Informativa ai sensi dell’articolo 13 del Regolamento (UE) 2016/679 (GDPR).</p>
    </div></section>
    <section className="interest-section"><div className="container">
      <article className="interest-panel" style={{maxWidth: 920, margin: '0 auto', lineHeight: 1.8}}>
        <p><strong>Versione {ACADEMY_PRIVACY_NOTICE_VERSION} — 16 dicembre 2026.</strong></p>
        <p>Questa informativa descrive il trattamento dei dati personali effettuato durante la navigazione sul sito Evocons Academy, attraverso il modulo di manifestazione d’interesse per i percorsi formativi e quando richiedi una brochure.</p>
        <h2>1. Titolare del trattamento</h2>
        <p>EvoCons S.r.l.s.<br/>Via Nicola Coviello, 32 — 00165 Roma (RM)<br/>Email: <a href="mailto:privacy@evocons.it">privacy@evocons.it</a></p>
        <h2>2. Dati trattati</h2>
        <p>
          In relazione alle manifestazioni d'interesse sono trattati
          nome, cognome, indirizzo email, numero telefonico (facoltativo),
          corso di interesse, scelte relative alle comunicazioni
          promozionali e informazioni tecniche necessarie a documentare
          la richiesta e le scelte espresse. Durante la navigazione
          possono inoltre essere trattati dati tecnici relativi alle
          richieste HTTP, al dispositivo, al browser e alle prestazioni
          delle pagine, secondo quanto descritto nella sezione 10.
        </p>

        <p>
          Quando un visitatore accede al sito attraverso collegamenti
          contenenti parametri di campagna (UTM), EvoCons può raccogliere
          informazioni relative alla provenienza dichiarata del
          collegamento, al canale e alla campagna di riferimento.
          Tali parametri possono essere mantenuti negli indirizzi
          dei collegamenti interni durante la navigazione e associati
          alla manifestazione d'interesse eventualmente inviata.
          Non vengono memorizzati tramite sessionStorage o localStorage
          per questa finalità.
        </p>
        <p>Se richiedi una brochure, raccogliamo l’indirizzo email, il materiale richiesto, le scelte privacy e marketing e le informazioni tecniche necessarie a registrare la verifica dell’indirizzo e il download. I parametri di campagna ammessi, se presenti, possono essere associati anche alla richiesta della brochure.</p>
        <h2>3. Finalità e basi giuridiche</h2>
        <p><strong>Richieste sui corsi.</strong> Utilizziamo i dati per rispondere alle manifestazioni d’interesse e fornire informazioni sui programmi, sulle modalità di partecipazione e sulle prossime date. La base giuridica è l’articolo 6, paragrafo 1, lettera b), GDPR (misure precontrattuali richieste dall’interessato).</p>
        <p><strong>Richiesta e download della brochure.</strong> Usiamo l’indirizzo email per inviarti un link valido per 24 ore dalla richiesta. La conferma esplicita dell’indirizzo apre una sessione di accesso temporaneo al materiale, per un massimo di 15 minuti. Il trattamento serve a dare seguito alla richiesta e si fonda sull’articolo 6, paragrafo 1, lettera b), GDPR, per le misure precontrattuali richieste dall’interessato.</p>
        <p><strong>Newsletter e comunicazioni promozionali.</strong> Solo con consenso facoltativo potremo inviare aggiornamenti sui corsi, workshop, eventi e iniziative EvoCons. La base giuridica è l’articolo 6, paragrafo 1, lettera a), GDPR. Il consenso può essere revocato in qualsiasi momento scrivendo a <a href="mailto:privacy@evocons.it">privacy@evocons.it</a>, senza pregiudicare la liceità del trattamento precedente alla revoca.</p>
        <p>
  <strong>Analisi dell'efficacia delle iniziative di comunicazione.</strong>
  {' '}Le informazioni relative alla provenienza delle
  manifestazioni d'interesse e delle richieste di brochure sono utilizzate per valutare
  l'efficacia delle campagne informative e promozionali,
  comprendere quali iniziative generano richieste sui
  percorsi formativi e migliorare la comunicazione di EvoCons.
  Il trattamento è oggetto di valutazione sulla base del
  legittimo interesse del titolare, ai sensi dell'articolo 6,
  paragrafo 1, lettera f), GDPR, tenendo conto della necessità
  e proporzionalità rispetto alle finalità perseguite.
</p>
        <h2>4. Conferimento dei dati</h2>
        <p>Nome, cognome e indirizzo email sono necessari per gestire le manifestazioni d’interesse. Il telefono e il consenso marketing sono facoltativi. La mancata prestazione del consenso marketing non impedisce l’invio della richiesta.</p>
        <p>Per ricevere la brochure serve l’indirizzo email. La scelta relativa alle comunicazioni promozionali è facoltativa e puoi scaricare il materiale anche lasciandola vuota.</p>
        <h2>5. Modalità e destinatari</h2>
        <p>I dati sono trattati mediante strumenti informatici, con misure tecniche e organizzative appropriate. Le informazioni raccolte dal modulo sono archiviate su infrastruttura Hetzner presso il datacenter di Falkenstein, Germania. I dati delle manifestazioni d’interesse sono gestiti esclusivamente da EvoCons e non sono comunicati ad Accademia Informatica o ad altri partner formativi per loro autonome finalità commerciali. Possono accedervi persone autorizzate da EvoCons e fornitori tecnici che trattano dati per suo conto, nei limiti delle rispettive funzioni e degli accordi applicabili.</p>
        <p>Per inviare le email di verifica e consegna della brochure utilizziamo il servizio SMTP di Aruba, che riceve l’indirizzo di destinazione e i dati necessari all’invio del messaggio.</p>
        <h2>6. Conservazione</h2>
        <p>Le manifestazioni d’interesse sono conservate per un massimo di 24 mesi dall’ultima interazione significativa, salvo l’instaurazione di un rapporto contrattuale o ulteriori obblighi applicabili. EvoCons effettua controlli periodici sulle scadenze di conservazione. Alla scadenza del periodo applicabile, i dati sono sottoposti a cancellazione, salvo che sussista un diverso obbligo di conservazione. Per finalità promozionali, il periodo previsto è di massimo 24 mesi dalla raccolta del consenso, salvo revoca anticipata.</p>
        <p>Conserviamo le richieste di brochure con indirizzo non verificato per 30 giorni dalla richiesta della brochure. Conserviamo i dati dei prospect verificati che non hanno espresso il consenso marketing per 12 mesi dalla verifica dell’indirizzo email. I dati trattati per finalità marketing sono conservati per un massimo di 24 mesi dalla raccolta del consenso, con cessazione anticipata in caso di revoca. Se i dati servono anche a una finalità distinta, si applica il periodo previsto per quella finalità.</p>
        <p>Conserviamo le evidenze del consenso per cinque anni dalla cessazione del trattamento cui il consenso si riferisce, previa verifica della necessità e proporzionalità della conservazione. Manteniamo le altre evidenze delle scelte privacy per il periodo strettamente necessario a documentare il rispetto degli obblighi e tutelare i diritti coinvolti.</p>
        <h2>7. Diritti degli interessati</h2>
        <p>Nei casi previsti dal GDPR, puoi richiedere accesso, rettifica, cancellazione, limitazione, portabilità e opposizione al trattamento. Puoi inoltre revocare il consenso promozionale. Per esercitare i tuoi diritti scrivi a <a href="mailto:privacy@evocons.it">privacy@evocons.it</a>. Puoi proporre reclamo al <a href="https://www.garanteprivacy.it/" target="_blank" rel="noopener noreferrer">Garante per la protezione dei dati personali</a>.</p>
        <h2>8. Decisioni automatizzate</h2>
        <p>Le manifestazioni d’interesse non sono utilizzate per assumere decisioni basate unicamente su trattamenti automatizzati che producano effetti giuridici o analogamente significativi.</p>
        <h2>9. Aggiornamenti</h2>
        <p>Questa informativa potrà essere aggiornata per riflettere modifiche normative, organizzative o tecnologiche.</p>
        <h2>10. Dati di navigazione e analisi delle prestazioni</h2>
        <p>Durante la consultazione del sito academy.evocons.it, i sistemi informatici utilizzati per erogare il servizio possono trattare informazioni tecniche necessarie al funzionamento, alla sicurezza e alla gestione delle richieste, quali indirizzi IP, date e orari di accesso, risorse richieste e informazioni relative al browser.</p>
        <p>Per monitorare l'utilizzo del sito e migliorarne le prestazioni, EvoCons utilizza Cloudflare Web Analytics, un servizio di analisi statistica delle visite e delle prestazioni delle pagine web.</p>
        <p>Secondo la documentazione del fornitore, Cloudflare Web Analytics non utilizza cookie, Local Storage o tecniche di fingerprinting per identificare individualmente i visitatori. Il servizio raccoglie metriche relative alle visualizzazioni e alle prestazioni delle pagine.</p>
        <p>Cloudflare dichiara di conservare i dati dei beacon non campionati per sette giorni e di mantenere successivamente dati aggregati e campionati. Le statistiche sono consultabili nella dashboard per un periodo fino a sei mesi.</p>
        <p>Il trattamento dei dati tecnici necessari all'erogazione e alla sicurezza del sito si fonda, nei limiti applicabili, sul legittimo interesse del titolare a garantire il funzionamento e la protezione del servizio, ai sensi dell'articolo 6, paragrafo 1, lettera f), GDPR. Le finalità statistiche sono oggetto di distinta valutazione di necessità e proporzionalità.</p>
        <p>Cloudflare opera attraverso un'infrastruttura internazionale. Eventuali trasferimenti di dati personali verso Paesi esterni allo Spazio Economico Europeo sono soggetti alle garanzie applicabili secondo la documentazione contrattuale del fornitore.</p>
        <p>I caratteri tipografici del sito sono ospitati direttamente sull'infrastruttura Evocons Academy e non richiedono collegamenti ai server Google Fonts.</p>
        <h2 id="assessment" style={{ scrollMarginTop: '7rem' }}>11. AI Literacy Assessment</h2>
        <p><strong>Supplemento 1.0 del 21 dicembre 2026.</strong> Questa sezione riguarda solo la valutazione gratuita delle competenze AI. Puoi partecipare senza registrarti, fornire un indirizzo email o accettare comunicazioni promozionali.</p>
        <p>All’avvio puoi indicare il tuo contesto professionale. Serve a capire quali esigenze formative emergono nei diversi gruppi e non influisce sul risultato. Se non rispondi, la compilazione confluisce nella categoria «Altro / Preferisco non rispondere».</p>
        <p>Per ottenere il profilo devi rispondere alle 24 domande. Al termine, il browser invia le risposte al server. Il sistema assegna punti alle risposte, calcola la media delle sei aree e suggerisce fino a tre corsi in base alle competenze da rafforzare e ai requisiti di ingresso. Il risultato è indicativo, non certifica competenze e non decide l’ammissione ai corsi.</p>
        <p>Un codice temporaneo permette di verificare la sessione e prevenire invii duplicati. È valido per un’ora al massimo. Il server lo elimina al completamento o, dopo la scadenza, al successivo avvio di una valutazione. Il browser genera il PDF sul tuo dispositivo. Il servizio non crea uno storico personale e non collega le risposte alle richieste di brochure o alle manifestazioni d’interesse.</p>
        <p>Per migliorare l’offerta formativa conserviamo conteggi e somme per mese, versione e contesto professionale. Riguardano avvii, completamenti, livelli, punteggi per area, esigenze formative e corsi suggeriti. La tabella statistica non contiene singole risposte, codici di sessione, indirizzi IP o identificativi personali. Per i dati tecnici di navigazione e i tuoi diritti consulta le sezioni 10 e 7.</p>
              </article>
            </div></section>
          </main>;
        }

export default PrivacyPage;
