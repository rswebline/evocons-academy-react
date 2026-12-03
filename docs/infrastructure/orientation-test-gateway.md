# Sprint 3.5a.05 — Gateway Nginx di orientamento

## Configurazione TEST

Il [file Nginx](../../infrastructure/nginx/orientation-test/nginx.conf) avvia un’istanza indipendente su `127.0.0.1:18056` e inoltra solo verso Directus TEST su `127.0.0.1:8056`. PID, log e directory temporanee appartengono al prefisso privato del processo. In questa configurazione usare solo nomi host loopback.

| Metodo e percorso React | Destinazione Directus TEST |
| --- | --- |
| `GET /api/academy/orientation/quiz` | `/academy-orientation/public/quiz` |
| `POST /api/academy/orientation/next` | `/academy-orientation/public/next` |
| `POST /api/academy/orientation/result` | `/academy-orientation/public/result` |

La forma originaria dell’URL deve coincidere con il percorso canonico. Query string, slash aggiuntivi, varianti codificate e URL assoluti sono rifiutati. I metodi diversi da quelli in tabella ricevono 405 con `Allow`. Draft, API amministrative e altri percorsi ricevono 404. Il client React mantiene percorsi, metodo, JSON e involucro `data`. Nginx scarta tutti gli header del client e inoltra solo il tipo di contenuto applicativo, con host fissato e framing gestito dal proxy. Le risposte usano `Cache-Control: no-store`. Header di cookie e redirect sono esclusi. I redirect dell’upstream diventano 502 e il timeout verso l’upstream restituisce 504.

I POST senza framing ricevono 411. I corpi codificati con `Content-Encoding` sono respinti con 415. Nginx accetta fino a 8.192 byte di corpo e completa il buffering prima del proxy, anche per `Transfer-Encoding: chunked`. I timeout sono 5 secondi per la lettura del corpo, 2 per la connessione e 5 per le operazioni di invio o lettura verso l’upstream. Sono limiti di inattività tra operazioni, non una scadenza complessiva della richiesta. [Buffering e timeout Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_request_buffering)

La quota TEST usa il peer TCP reale con 30 richieste al minuto e burst di quattro. Gli header di inoltro del client non determinano l’identità. Una quota locale satura restituisce 429 con `Retry-After: 2`. Un 429 del backend mantiene il proprio intervallo numerico positivo fino a 99 secondi, con ripiego a 2 secondi. [Rate limiting Nginx](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html)

## Confronto delle configurazioni operative

Confronto in sola lettura dei file in `sites-enabled` e del frammento di rate limiting.

- **Produzione.** Il file operativo include edizioni, job families e job roles in più rispetto al modello tracciato. Il corpo dell’enrollment è limitato a 16 KiB come nel modello.
- **Preview.** L’allowlist operativa aggiunge job families e job roles. Il file operativo include la configurazione TLS dedicata. L’accesso anonimo alla homepage HTTPS restituisce 401.
- **Comune.** Il frammento `academy-rate-limit.conf` è identico al file versionato. I due file operativi letti non contengono route di orientamento. Il gateway TEST usa una configurazione separata.

## Collaudo aggregato

Richiede Python 3 e Nginx su Linux con loopback `127.0.0.0/8`. Eseguire senza privilegi dalla root del pacchetto di test:

```bash
python3 tools/test-orientation-gateway.py --nginx /usr/sbin/nginx --live-test
```

La prima fase usa un upstream sintetico in memoria e un listener locale effimero. Verifica l’assenza di richieste upstream per corpi oltre soglia con lunghezza dichiarata o chunked, l’accettazione di 8.192 byte esatti, il rifiuto del framing mancante, l’assenza di credenziali inoltrate, URL e metodi, redirect, errori, timeout e isolamento delle quote tra indirizzi loopback. La modalità `--live-test` aggiunge il collaudo con flag spento su Academy TEST, quindi arresta l’istanza isolata e rimuove i temporanei.

**Operativo verificato.** Le due fasi sono passate con Nginx 1.24.0 sul VPS. Tutte e tre le route restituiscono 404 con il flag spento. Terminato il collaudo, la porta 18056 non risultava in ascolto. PID e timestamp di avvio del master Nginx di sistema e impronte dei tre file operativi erano invariati. Le richieste HEAD alle homepage hanno restituito 200 in produzione e 401 in preview. Il controllo preview è stato anonimo.

## Attivazione futura e rollback

Per il collaudo positivo con Directus reale, richiedere prima l’autorizzazione alle sole operazioni privilegiate in Academy TEST. Usare le fixture sintetiche conservate, attivare il flag tramite override del solo servizio Directus TEST, verificare le tre route attraverso il gateway loopback e riportare la fixture a draft e il flag a false. Riavviare solo Directus TEST e confermare i tre 404 prima di arrestare il processo Nginx isolato. Se il ripristino del flag fallisce, fermare Directus TEST. Le procedure e le fixture sono nel repository backend. [Runbook hardening backend](https://github.com/rswebline/evocons-academy-api/blob/main/docs/operations/orientation-hardening-test.md)

Un eventuale rilascio pubblico richiede approvazione separata, un diff rispetto alle configurazioni effettive e un piano di rollback per la sola nuova mappatura. Definire i peer fidati prima di usare informazioni d’inoltro. Verificare insieme le quote al gateway e il limite aggregato del backend, che può vedere il gateway come unico peer. I test coprono HTTP/1.x sul listener di prova. Ripetere le verifiche di framing sulle versioni HTTP effettivamente terminate dal futuro gateway, verificare le protezioni contro richieste lente e monitorare i limiti sotto il carico atteso. In questa fase il rollback del gateway TEST consiste nell’arrestare il solo processo con prefisso privato. Il primo collaudo positivo è documentato sotto. La verifica successiva con le quote corrette è documentata nella sezione finale.

## Collaudo end-to-end autorizzato in Academy TEST

Il collaudo approvato ha confermato il percorso pubblico, il limite con framing fisso e chunked, il rifiuto di gzip e il ripristino a draft con i tre 404. La quota per peer di Directus bloccava più client distinti dopo 30 successi complessivi, perché tutti arrivavano dallo stesso peer Nginx.

Lo [script aggregato](../../tools/validate-orientation-gateway-test.sh) per la correzione verifica binding, UUID MySQL e stato draft delle fixture conservate. Modifica temporaneamente solo lo stato della fixture 1.2 e dei riferimenti sintetici necessari, mantenendo la v1.1 in draft. Attiva il flag con un override privato del solo Directus TEST. Le credenziali amministrative non escono dal container.

```bash
bash tools/validate-orientation-gateway-test.sh PERCORSO_OVERRIDE_LIVENESS UUID_MYSQL_TEST ENTRY_POINT_CANDIDATO
```

La prova segue quiz, next e result, verifica 8.192 e 8.193 byte con e senza chunked e controlla che gzip riceva 415 anche se la dimensione compressa resta sotto soglia. Usa indirizzi loopback distinti per esaurire il budget comune di Directus senza esaurire quelli individuali del gateway. Il report riporta separatamente il 429 per singolo peer Nginx e quello condiviso a valle. L’uscita ripristina il flag spento e la fixture a draft, verifica i tre 404 e l’assenza del listener temporaneo. PID, worker e impronte delle configurazioni operative vengono confrontati prima e dopo.

### Correzione approvata delle quote

Nginx applica 30 richieste/minuto per client. Directus applica sempre il limite globale di 120 al minuto e quello di quattro richieste contemporanee. La quota Directus di 30 al minuto per peer resta per gli altri ingressi. Il riconoscimento del gateway richiede contemporaneamente il peer IPv4 configurato e una credenziale casuale di 256 bit confrontata a tempo costante. Entrambi sono opzionali e l’esenzione resta disattivata quando mancano o sono invalidi.

Nginx scarta gli header del chiamante. L’include privato `gateway-auth/*.conf` aggiunge la credenziale solo alla richiesta verso Directus e vive nel prefisso temporaneo con permessi 0600. Il gateway e Directus comunicano su loopback e sulla rete Docker privata. Custodire e ruotare il segreto come credenziale interna. Evitare dump di configurazione o log degli header quando è attivo. Un futuro canale fuori dall’host richiede una nuova verifica del trasporto e del perimetro di fiducia.

Lo script installa l’entry point candidato solo in TEST e genera una credenziale effimera. Dopo il collaudo elimina l’override temporaneo, spegne il flag e annulla la pubblicazione sintetica. In caso di errore durante la prova, tenta anche di ripristinare l’entry point precedente. Il collaudo riesce solo se i client distinti superano la vecchia soglia di 30 successi complessivi e Directus risponde 429 dopo 120 successi. Il peer ingress è verificato dalla configurazione Docker e la prova end-to-end conferma che coincide con il peer osservato dal backend.


### Esito operativo approvato

Il collaudo della correzione è terminato con exit code 0. Le tre route hanno completato il flusso sintetico. Con lunghezza dichiarata e chunked sono passati 8.192 byte e sono stati respinti 8.193. Le richieste gzip hanno ricevuto 415 e quelle senza framing 411. Il gateway ha distinto i peer TCP. Directus ha consentito 120 successi complessivi e poi ha restituito 429 con `Retry-After: 58`.

Il report ha confermato il ripristino a draft e il riavvio a flag spento. Il controllo indipendente via SSH ha verificato i tre 404, l’assenza del listener temporaneo, dell’override contenente la chiave e del prefisso Nginx temporaneo. PID, worker e file operativi sono risultati invariati nel confronto prima/dopo.

Per futuri collaudi, generare la chiave per la singola esecuzione. Rimuovere override e include privato dopo aver ricreato Directus con il flag spento. Per un eventuale rilascio, conservare la chiave in configurazione privata a permessi minimi e usare file 0600 per l’include. Ruotare la chiave con il ramo pubblico chiuso e aggiornare entrambi i lati prima della riattivazione. Evitare `nginx -T`, dump Compose e logging degli header durante l’impiego della credenziale.

## 3.5a.06 — Checklist tecnica conclusiva

Revisioni esaminate: backend `3e06738f8bc3a33d0e28ad3277882fbbfcaa2c89`, frontend `47f385e1cf594330964e691dd4aa07c4f4c13f1f`. L’hash SHA-256 dell’entry point orientamento in Academy TEST corrisponde al file della revisione backend. Il file Nginx usato dalla prova mirata corrisponde alla revisione frontend. Le verifiche aggiunte interessano solo gli strumenti di test.

### Evidenze e lacune verificate

- **E1 · Academy TEST, 3.5a.04.** `summary.log` in `academy-test-3.5a.04-result.Dg43XF` sul VPS. Esito 0, 24/24 percorsi, 14/14 scenari di matching, draft negato a un utente autenticato senza ruolo amministrativo, verifica delle collezioni riservate, concorrenza osservata. Backup gzip verificato nuovamente senza ripristino.
- **E2 · Academy TEST, 3.5a.05.** `summary.log` in `academy-gateway-3.5a.05-result.SHpKbF` sul VPS. Esito 0, flusso positivo e limiti HTTP/1.x verificati, fixture a draft, 120 successi da peer distinti prima del 429 globale con `Retry-After: 58`. I file `nginx-before.txt` e `nginx-after.txt` coincidono.
- **E3 · Backend locale, 3.5a.06.** Due test mirati con orologio controllato e richieste sospese. Le quote peer e globale restituiscono 429 fino al confine della finestra, con `Retry-After` da 60 a 1. Le richieste riprendono al confine. Quattro richieste ancora in elaborazione occupano tutti gli slot anche dopo il cambio finestra e il rilascio di uno slot ne ammette una sola.
- **E4 · Nginx senza privilegi, 3.5a.06.** Su Nginx 1.24 con upstream sintetico, il sesto accesso dello stesso peer riceve 429 con `Retry-After: 2` e non raggiunge l’upstream. Un secondo peer procede. Il primo è riammesso dopo l’attesa. L’istanza temporanea è stata arrestata e il processo di sistema è rimasto invariato.
- **E5 · Stato corrente in sola lettura, 3.5a.06.** Tre 404 sulle route pubbliche, listener Directus TEST solo su `127.0.0.1:8056`, timeout esterno sulla stessa porta, nessun listener su 18056. Assenti l’override temporaneo e il prefisso Nginx privato. Nginx di sistema e Directus PROD attivi. Ripristino applicativo e isolamento verificati senza carico su PROD.

Comandi delle sole verifiche aggiunte, dalle root dei rispettivi repository:

```bash
node --test --test-name-pattern '3.5a.06' tools/test-orientation-hardening.mjs
python3 tools/test-orientation-gateway.py --nginx /usr/sbin/nginx --recovery-test
```

### Matrice di accettazione

| Requisito | Esito | Evidenza e perimetro |
| --- | --- | --- |
| Contratto `quiz`, `next`, `result`, scoring e matching con fixture | PASS | E1 e E2. Percorsi React, involucro JSON e regressioni dei risultati. |
| Separazione draft/published e collezioni riservate | PASS | E1 e E2. Accesso controllato e v1.1 rimasta draft. |
| Limite di 8 KiB prima dell’inoltro, chunked, framing mancante e gzip | PASS | E2 su HTTP/1.x. Accettazione a 8.192 byte e rifiuto a 8.193. |
| Modello di fiducia e quote separate | PASS | E2. Client distinti superano il vecchio limite comune di 30 e rispettano il limite globale di 120. Test di header falsificati e peer non fidato nel backend. |
| Saturazione, concorrenza e recupero dopo il 429 | PASS | E1 ed E2 per la saturazione osservata. E3 per i confini Directus e il rilascio degli slot. E4 per il recupero Nginx. |
| Flag spento, revoca della credenziale temporanea e isolamento | PASS | E2 ed E5. Il servizio è tornato alla configurazione base senza override di prova e i file che custodivano la credenziale sono assenti. |
| Rollback operativo del flag, della fixture e del listener | PASS | E2 ed E5. Ripristino a draft, tre 404, processo temporaneo assente e configurazioni Nginx operative invariate nel confronto. |
| Recupero end-to-end con attesa reale del reset globale su Directus | NOT VERIFIED | Il confine è coperto in E3. Rinviabile alla preview con fixture e topologia approvate. |
| Framing sulle versioni HTTP effettive della preview, proxy fidati e capacità aggregata | NOT VERIFIED | Dipende dalla futura topologia. E2 ed E4 coprono il gateway isolato su HTTP/1.x e un’unica istanza Directus. |
| Ripristino effettivo del backup su istanza isolata e rollback della mappatura preview | NOT VERIFIED | Backup integro e procedura documentata. Eseguire prima di fare affidamento sul ripristino in preview. |

**Chiusura approvata.** Il Solution Architect ha approvato la chiusura tecnica della 3.5a.06 e dello Sprint 3.5a. La matrice conserva l’esito originale del collaudo, con 7 PASS, 0 FAIL e 3 NOT VERIFIED. Le tre verifiche residue passano alla checklist 3.5b e sono obbligatorie prima del rilascio in produzione.

### Condizioni di ingresso della 3.5b

1. Approvare perimetro, destinazione preview, revisioni, fixture sintetiche e criteri di accettazione. Mantenere come baseline le revisioni e il modello di fiducia verificati in 3.5a.
2. Concordare TLS e versioni HTTP terminate dal gateway, peer IPv4 fidato, accessi e gestione privata della credenziale. Definire verifica e rotazione con ramo pubblico chiuso e mantenere il flag disattivato fuori dalle prove autorizzate.
3. Definire quote e capacità per la topologia effettiva, inclusi NAT, proxy e repliche. Includere il recupero reale dopo `Retry-After` nel collaudo preview.
4. Approvare il perimetro del rilascio, il backup e il rollback della sola mappatura preview. Pianificare una prova di ripristino isolata con criteri di arresto e responsabilità definite.


### Checklist 3.5b — Verifiche obbligatorie prima del rilascio in produzione

- [ ] **Recupero end-to-end delle quote Directus.** Con fixture sintetiche nella preview approvata, raggiungere la quota globale senza carico su PROD. Registrare il 429, rispettare `Retry-After` e verificare che una richiesta valida torni a essere accettata dopo il reset reale.
- [ ] **Framing, fiducia e capacità della topologia effettiva.** Sulle versioni HTTP terminate dal gateway verificare soglia di 8 KiB, rifiuto prima dell’inoltro e gestione delle richieste compresse. Verificare i peer fidati, l’isolamento delle quote con client distinti e la capacità aggregata con NAT, proxy e repliche previsti.
- [ ] **Ripristino e rollback.** Ripristinare il backup su un’istanza isolata e verificarne l’esito. Provare il rollback della sola mappatura preview, confermando stato del flag e continuità dei servizi preesistenti.

Registrare ambiente, revisione, esito ed evidenza per tutti e tre i controlli. Il rilascio in produzione richiede tre PASS e un’autorizzazione separata. La 3.5b.04 ha verificato parte dei controlli in preview. Alla chiusura tecnica della 3.5b le verifiche residue passano alla [checklist 3.5c](orientation-preview-plan.md#controlli-trasferiti-alla-35c).
