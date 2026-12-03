# Sprint 3.5b.04 — Piano gateway preview

**Stato.** Candidato in revisione. Installazione, reload, attivazione del flag e pubblicazione della candidata attendono approvazione operativa.

## Baseline e differenze conservate

Il riferimento è il file effettivo `sites-enabled/preview.academy.evocons.it`. SHA-256 `4bd7ab61a660305b8f888a54701644eec1856590ffa75b2cdc6601edbbd00107`. Include TLS dedicato e allowlist già estesa a job families e job roles. Il catalogo instrada verso `https://academy.evocons.it` con verifica TLS, solo letture e header e corpo del client esclusi. La homepage preview via HTTPS ha restituito 401 senza autenticazione. Nella verifica corrente la connessione ha usato HTTP/1.1.

Il [renderer](../../tools/plan-orientation-preview.py) verifica l’impronta ed entra nel candidato solo con due include aggiunti. L’include in contesto HTTP introduce mappe e zona di quota. L’include nel server HTTPS aggiunge le tre location esatte. Il renderer rifiuta drift, ancoraggi ambigui e header inattesi. Mantiene byte per byte il resto del virtual host operativo e replica CSP e `X-Robots-Tag` nelle location che dichiarano altri header, per la semantica di ereditarietà di Nginx 1.24. Il candidato esaminato ha impronta `e6b074984ba45dacb2dd3ff0b0fc1ec2502ee28ae0759ce5a40cabd52ef82da0`.

## Instradamento e credenziali

Le route React mantengono gli stessi URL, metodi e payload:

| Preview | Solo Academy TEST |
| --- | --- |
| `GET /api/academy/orientation/quiz` | `127.0.0.1:8056/academy-orientation/public/quiz` |
| `POST /api/academy/orientation/next` | `127.0.0.1:8056/academy-orientation/public/next` |
| `POST /api/academy/orientation/result` | `127.0.0.1:8056/academy-orientation/public/result` |

Le richieste valide attraversano Basic Auth ereditata dal server. Alcuni rifiuti di protocollo avvengono prima della fase di accesso e non inoltrano richieste. Header del browser, Basic Auth, cookie e indirizzi inoltrati sono esclusi dall’upstream. Le location rifiutano URI non canonici, query, metodi non consentiti, POST senza framing e corpi compressi. Il limite di 8 KiB e il buffering precedono l’inoltro anche con chunked. Il gateway applica 30 richieste/minuto per peer TCP, burst quattro, 429 e `Retry-After`. Directus mantiene il limite globale di 120 al minuto e quattro operazioni concorrenti. Prima dell’attivazione confermare che nessun Real IP operativo sostituisca il peer con un header non fidato.

Generare una chiave dedicata da 256 bit solo al momento dell’attivazione autorizzata. Inserirla nel file `gateway-key.conf` root-owned con permessi 0600 e nell’override Compose privato del solo Directus TEST. Controllare il peer IPv4 effettivo del bridge, come nel collaudo isolato, prima di abilitare l’esenzione della quota per peer. La chiave resta fuori da Git, frontend, riepiloghi e dump delle configurazioni. Nginx inserisce l’header interno e Directus lo accetta solo con il peer previsto. La directory candidata non contiene il file con la chiave. [Modello di fiducia e quote](orientation-test-gateway.md)

## Piano da approvare

1. **Preflight e backup.** Rieseguire il rendering sulla baseline effettiva, controllare vhost attivi, TLS, Basic Auth, CSP, flag e binding TEST. Preparare backup privato del file realpath di preview, dei relativi include e di `academy_test`. Salvare stato delle fixture e revisioni. Verificare che il rollback rimetta in servizio il catalogo preview.
2. **Attivazione chiusa.** Installare solo gli include e il file preview candidato, mantenendo flag TEST spento. Fare `nginx -t -q`. Un reload della preview richiede il reload del master Nginx condiviso con gli altri virtual host. Approvare esplicitamente questa operazione prima di procedere. Rollback immediato in caso di sintassi o smoke test falliti.
3. **Pubblicazione sintetica controllata.** Verificare per UUID la destinazione `academy_test` e l’equivalenza della 1.3 con la v1.1. Salvare stati originali. Modificare solo il quiz padre, la candidata 1.3 e gli otto profili sintetici necessari al risultato pubblico, nella stessa transazione TEST. Lasciare 1.0, 1.1 e 1.2 draft. Confermare l’accesso admin alla v1.1 dopo la pubblicazione del padre. Attivare il flag server-side solo in TEST tramite override privato. La build preview con il flag frontend acceso è un rilascio distinto da approvare.
4. **Collaudo.** Verificare 401 anonimo, Basic Auth autorizzata, TLS, CSP e noindex. Controllare che catalogo e professioni conservino la destinazione attuale e rifiutino i metodi mutanti. Sulle tre API orientamento verificare quiz, next e result, esclusione dei draft e degli endpoint riservati, 8 KiB esatti e rifiuti prima dell’upstream, gzip, redirect, errori, timeout, quote e recupero dopo il 429 con client distinti nella topologia effettiva. Verificare gli altri virtual host con smoke test in lettura. Non permettere fallback sull’orientamento PROD.
5. **Fine prova e rollback.** Spegnere il flag e ricreare solo Directus TEST. Verificare i tre 404 dietro Basic Auth e riportare 1.3, padre e profili agli stati salvati. Ripristinare il file preview precedente se l’attivazione è temporanea o un controllo fallisce, validare e ricaricare il master previa approvazione. Rimuovere chiave e override quando entrambi i lati sono tornati allo stato chiuso. Confermare stato catalogo, worker e assenza di credenziali di prova. Conservare il backup TEST per un ripristino isolato.

### Comando aggregato di preflight

Dalla directory privata del pacchetto sul VPS, dopo approvazione del preflight privilegiato:

```bash
bash tools/preflight-orientation-preview.sh PERCORSO_OVERRIDE_LIVENESS UUID_MYSQL_TEST
```

Verifica la sintassi Nginx operativa senza dump, crea una copia candidata privata, controlla il container TEST, il flag spento e i conteggi della 1.1 e 1.3 in una transazione in sola lettura. Il comando non installa i file, non genera credenziali e non pubblica la fixture.

## Evidenze preliminari

- **Operativo verificato in sola lettura.** Impronta del virtual host preview, include TLS e differenze di allowlist, HTTPS 401 anonimo, Academy TEST chiuso. Nessuna direttiva Real IP rilevata nei file Nginx operativi esaminati. Il renderer ha prodotto il candidato dalla baseline reale e ha rifiutato una modifica simulata della baseline.
- **Verificato con fixture.** Nginx 1.24 non privilegiato, listener effimero e upstream sintetico. Basic Auth restituisce 401 senza credenziali, Authorization e Cookie sono esclusi dal proxy, CSP presente su 200, 405, 413 e 429, limite chunked applicato e Retry-After corretto. Master di sistema invariato.
- **Da verificare dopo approvazione.** Sintassi globale del candidato installato, credenziali Basic Auth reali senza esporle nei log, prova positiva della 1.3 attraverso HTTPS e capacità e recupero nella topologia preview. Rimangono obbligatorie le [verifiche prima della produzione](orientation-test-gateway.md#checklist-35b--verifiche-obbligatorie-prima-del-rilascio-in-produzione).

## Comando aggregato di attivazione predisposto

Lo [script di attivazione](../../tools/activate-orientation-preview.py) usa l’impronta candidata approvata e quelle dei frammenti. Il pacchetto contiene il runner backend della 3.5b.03 pubblicata. Il comando richiede una sessione SSH interattiva. Prima delle modifiche il Product Owner deve digitare `AUTORIZZO RELOAD PREVIEW`, fornire le proprie credenziali Basic Auth tramite prompt e autenticare sudo. La password Basic Auth resta in memoria e non passa nella riga di comando.

```bash
python3 tools/activate-orientation-preview.py PERCORSO_OVERRIDE_LIVENESS UUID_MYSQL_TEST
```

Dopo le verifiche di baseline e destinazione, il comando salva backup privati della preview e del solo TEST. Conserva gli identificativi e gli stati attesi della fixture. La pubblicazione è una transazione che riguarda il padre sintetico, la sola 1.3 e gli otto profili sintetici. Il comando verifica la v1.1 amministrativa dopo la pubblicazione del padre. Attiva il flag esclusivamente nel container TEST, installa la sola configurazione preview approvata, esegue `nginx -t` e ricarica il master condiviso. Il PID deve restare invariato. La prova HTTPS usa TLS con verifica del certificato e loopback verso la preview effettiva. Verifica risposte anonime e autenticate, percorso di nove domande, profilo LIT, raccomandazione e punteggio attesi, rifiuto della v1.1 dal ramo pubblico, formato e quota. Le richieste ai servizi preesistenti sono in sola lettura. Il comando confronta le risposte baseline e le impronte delle configurazioni degli altri virtual host.

## Verifica del passaggio ai nuovi worker Nginx

Nella baseline operativa il blocco `location ^~ /api/` termina la richiesta di orientamento con `404` nella fase di rewrite, prima della fase di accesso che applica la Basic Auth. Le tre location esatte del candidato prevalgono su quel blocco e, per le richieste canoniche, raggiungono il controllo Basic Auth ereditato dal server HTTPS.

Il comando di reload può restituire il controllo prima che i nuovi worker servano richieste. Dopo il reload il runner attende fino a 15 secondi la comparsa di un nuovo worker sotto lo stesso master e una risposta `401` con il realm Basic Auth della preview per ciascuna delle tre route. Solo allora avvia il collaudo HTTPS. Se la verifica scade, esegue il rollback e attende il ritorno delle risposte baseline sulle tre route.

Il [test di regressione](../../tools/test-preview-activation-readiness.py) usa un processo Nginx temporaneo e un upstream sintetico su loopback. Ritarda il passaggio ai nuovi worker, riproduce i tre `404` e verifica che la readiness li rifiuti. Dopo il passaggio osserva tre `401` con challenge Basic Auth senza richieste anonime all’upstream e verifica l’inoltro di una richiesta autenticata senza header `Authorization`.

In caso di errore il comando tenta di fermare Directus TEST, ripristinare il file preview, ricaricare la baseline quando necessario e riportare le fixture a draft. Ricrea TEST con flag spento e rimuove i file della credenziale. Verifica di nuovo condizioni iniziali, bozza e continuità. Un rollback non interamente verificato restituisce stato 2 e indica i passaggi da completare. Conservare il percorso privato delle evidenze mostrato dal comando.

Con esito 0 restano operativi la mappatura backend nella preview protetta, la 1.3 sintetica pubblicata solo in TEST e la credenziale nei due file root-owned 0600. Nessuna build frontend viene installata. Per un rollback successivo, partire dal file preview e dallo stato sintetico salvati nel percorso delle evidenze. Fermare TEST, ripristinare il file e validare prima dell’eventuale reload condiviso autorizzato. Avviare TEST con configurazione base, ripristinare gli stati sintetici e rimuovere i due file della credenziale. Verificare che preview e catalogo conservino le risposte iniziali.

## Evidenze operative e controlli di rilascio

**Versionato.** Candidato Nginx identificato dall’impronta indicata sopra. Il runner attende il passaggio ai nuovi worker e confronta le impronte dei virtual host e il PID del master prima e dopo l’attivazione.

**Operativo verificato.** Evidenze private VPS nella directory `academy-orientation-3.5b.04-result.4_cs96fd`. Via SSH l’impronta effettiva della preview coincide con il candidato e i 12 file dei virtual host preesistenti coincidono con l’inventario pre-attivazione. Nginx e Directus PROD risultano attivi. Il master Nginx PID 3676727 è in esecuzione dal 22 novembre UTC, prima dell’attivazione. Il catalogo pubblico risponde HTTP 200. I listener Directus sono distinti e limitati a loopback. Su tutte e tre le route canoniche della preview, la richiesta anonima con framing valido riceve HTTP 401.

| Controllo | Esito | Evidenza |
| --- | --- | --- |
| Basic Auth, continuità del master, virtual host preesistenti e catalogo PROD | PASS | Ricontrollo SSH e HTTPS dopo l’attivazione. |
| Quiz 1.3 TEST, esclusione v1.1 e collezioni riservate, scoring e matching sintetici | PASS | Collaudo operativo accettato dal Solution Architect. |
| Framing HTTP/1.1, corpo compresso, quote per peer e recupero dopo il burst | PASS | Collaudo operativo accettato dal Solution Architect. |
| Recupero end-to-end dopo esaurimento della quota globale | NOT VERIFIED | Controllo obbligatorio della checklist 3.5b. |
| Framing su tutte le versioni HTTP e capacità della topologia di rilascio | NOT VERIFIED | La prova preview copre HTTP/1.1 e client distinti. Restano le verifiche di topologia della checklist 3.5b. |
| Ripristino effettivo del backup su istanza isolata | NOT VERIFIED | Il rollback della mappatura è stato verificato durante il primo tentativo. Il ripristino isolato resta obbligatorio. |
