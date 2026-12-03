# Preview frontend e accesso dedicato a Codex

**Sprint T.01e.2 · Preview operativa**

La preview frontend di Evocons Academy è ospitata su `preview.academy.evocons.it` sul VPS Hetzner esistente. Codex può distribuire e ripristinare autonomamente il solo frontend di preview tramite l’identità SSH dedicata. Il Product Owner conserva il controllo esclusivo del frontend di produzione e del rilascio delle estensioni Directus sul VPS. Codex sviluppa e testa le estensioni in locale. Academy TEST è operativo sul VPS da 3.5a.03, raggiungibile tramite tunnel SSH su `127.0.0.1:8056` e con database dedicato. La preview continua a usare le API pubbliche di sola lettura.

## Evidenze e confini

- **Versionato.** Il frontend usa Vite su loopback. Il virtual host Nginx versionato descrive la produzione. Il modello locale della preview è distinto. Lo script di produzione sincronizza la build con rsync. Il repository API rimane la fonte autorevole delle estensioni Directus.
- **Locale, non versionato.** Esiste uno script di preview che usa SSH, rsync con cancellazione e una verifica HTTP. Va preservato. La sua destinazione e le autorizzazioni correnti sul VPS non sono state verificate. Il flusso adottato usa release affiancate e attivazione atomica.
- **Operativo dichiarato.** Lo sviluppo locale ha accesso a Directus sul VPS tramite tunnel SSH. La chiave di deploy non eredita quell'accesso. Per scritture autorizzate, usare Academy TEST con fixture sintetiche o un’istanza locale isolata.
- **Operativo confermato dal Product Owner.** Preview raggiungibile in HTTPS con autenticazione e consultazione del catalogo. Sul VPS sono attive e collaudate le direttive upstream `proxy_ssl_verify on;` e `proxy_ssl_verify_depth 3;`.
- **Operativo verificato tramite SSH dedicato.** Bubblewrap consente la scrittura in preview, esclude i percorsi host protetti e limita la rete al loopback. PTY, SFTP e forwarding locale e remoto sono stati rifiutati. Il collaudo release ha attivato `09a68827a83d-39a8b341d89e`, poi `7d1f3d1025a8-156712a207ed`, e ha ripristinato la prima. Entrambe erano disponibili al termine della prova.
- **Copertura delle verifiche.** Il catalogo è confermato via HTTPS in preview. Il controllo delle edizioni con GET e HEAD è stato eseguito sul gateway pubblico. Il risultato del rollback è stato verificato tramite il gestore SSH.

La preview serve il frontend statico e consulta le API pubbliche di sola lettura tramite il proprio virtual host. La build usa `/api` come base same-origin e mantiene disabilitato l'invio della manifestazione d'interesse. Per i flussi che richiedono scritture o API draft, usare Academy TEST oppure mock locali. L'orientamento v1.1 resta draft e le versioni del quiz si preservano. Per la 3.5b.01 il futuro instradamento preview dell’orientamento è limitato ad Academy TEST. Trattare l’abilitazione del flag frontend e la configurazione gateway come passaggi distinti. [Contratto](../architecture/api-contract.md#integrazione-frontend-35b01-e-35b02)

Il Product Owner gestisce TLS, configurazione Nginx e protezione dell'intera preview. Il modello usa autenticazione HTTP Basic dedicata alla preview, header di non indicizzazione e una policy browser con connessioni same-origin. I file TLS e di autenticazione sono gestiti sul server dal Product Owner.

Riferimenti: [contratto API](../architecture/api-contract.md), [debito tecnico](../technical-debt.md), [virtual host di produzione](../../infrastructure/nginx/academy.evocons.it.conf), [modello Nginx preview](../../infrastructure/nginx/preview.academy.evocons.it.conf.example).

## Allowlist API della preview

Per ciascuna route il gateway accetta solo `GET` e `HEAD`. `HEAD` usa la stessa risorsa di `GET`, con risposta senza corpo. Le forme sono esatte e ancorate all'intero percorso. Ogni alternativa fra parentesi graffe indica un percorso distinto.

| Percorso sotto `preview.academy.evocons.it` | Metodi | Risorsa |
| --- | --- | --- |
| `/api/academy/courses` | GET, HEAD | Catalogo pubblico e tassonomia |
| `/api/academy/courses/:slug/details` | GET, HEAD | Scheda corso pubblicata |
| `/api/academy/courses/:slug/modules` | GET, HEAD | Moduli del corso |
| `/api/academy/courses/:slug/editions` | GET, HEAD | Edizioni pubbliche |
| `/api/academy/courses/:slug/{image,hero-image,overview-image,outcomes-image}` | GET, HEAD | Immagini del corso |
| `/api/academy/courses/:slug/modules/:moduleId/image` | GET, HEAD | Immagine del modulo |

- Convalidare `:slug` come `[a-z0-9-]+` e `:moduleId` come UUID nella forma usata dal gateway. Validare e inoltrare il percorso canonico, respingendo rappresentazioni ambigue o non ammesse. Le route non richiedono parametri query per questa integrazione. Usare un upstream fisso verso il gateway pubblico di Academy, con mapping esplicito per ciascuna route. Scartare il corpo della richiesta e gli header di autenticazione, inclusi `Authorization` e `Cookie`, prima dell'inoltro. Nessun token Directus, accesso amministrativo, tunnel o credenziale aggiuntiva.
- Per un altro metodo su percorso consentito rispondere `405` con `Allow: GET, HEAD`. Per gli altri percorsi API rispondere `404` prima del fallback SPA. Lasciare bloccati enrollment, orientamento draft, route Directus amministrative e qualsiasi altro percorso fuori allowlist. Il controllo d'accesso alla preview avviene prima dell'inoltro.
- Il modello inoltra le letture a `https://academy.evocons.it` con SNI, verifica TLS e profondità 3, usando il trust store del sistema. Il gateway pubblico delle edizioni ha restituito GET 200 con JSON `data` conforme e HEAD 200 senza corpo. Il mapping è incluso nel modello preview. La configurazione di produzione nel repository continua a descrivere la propria revisione, che non contiene quella route.
- Collaudare una risposta valida per ogni famiglia di route, il contenuto binario delle immagini, `HEAD` senza corpo, `405` per un metodo escluso e `404` per route bloccate. Per le prove di rifiuto di metodi mutanti usare un upstream sostitutivo, verificando che, anche in caso di configurazione errata, nessuna richiesta raggiunga i servizi operativi. Controllare nei log che il traffico ammesso rimanga entro il mapping previsto.

## Identità SSH e directory

- **Account dedicato** `codex-preview`, via alias locale `academy-preview-deploy`, con autenticazione a chiave pubblica, password e accesso interattivo disabilitati, chiavi autorizzate gestite dal Product Owner e chiave host verificata dal client. Nessuna appartenenza a gruppi privilegiati o di produzione e nessun accesso sudo o ai socket di gestione.
- **Accesso forzato** con regola SSH specifica dell'account. Negare PTY, forwarding TCP e socket, agent forwarding, X11 e comandi di avvio utente. Il comando forzato, di proprietà amministrativa, accetta solo un protocollo a operazioni esplicite per caricare, attivare, elencare e ripristinare release. Deve validare gli argomenti e ignorare i comandi arbitrari. Il comando forzato avvia il gestore delle release dentro Bubblewrap, con dipendenze in sola lettura e un solo mount persistente scrivibile per la preview. Il profilo AppArmor dedicato abilita i namespace per Bubblewrap senza cambiare la policy globale. [Configurazione OpenSSH](https://man.openbsd.org/sshd_config.5)
- **Area di scrittura** sotto la radice del modello `/var/www/academy-preview-releases-v2`, distinta dalle radici web preesistenti. Il document root del modello punta a `current`. Limitarla a ingresso artefatti, release versionate, stato di pubblicazione e puntatore alla release attiva. La radice del confinamento e il codice che gestisce il rilascio sono amministrati dal Product Owner. Nginx legge solo la release attiva, senza servire ingressi, lock o metadati di pubblicazione. Il runtime di rilascio opera come utente preview senza elevazione.
- **Segreti separati.** La chiave privata è custodita dal runner autorizzato. Niente segreti nei file della build, nei log o nelle variabili `VITE_*`. L'identità preview non riceve token Directus operativi, credenziali di database o chiavi di produzione. Prevedere revoca della chiave e log minimali delle operazioni di release.

## Deploy e rollback frontend

1. Costruire da una revisione identificata in una copia pulita usando il lockfile. Usare configurazione esplicita di preview, fixture ove necessarie ed escludere dotfile, backup e configurazioni locali. Controllare le route, gli asset e i riferimenti generati prima del caricamento.
2. Inviare un artefatto statico con revisione e checksum. Validare dimensione, contenuti, integrità e ID release. Rifiutare percorsi assoluti o fuori radice, symlink, hard link e tipi speciali. Estrarre come utente non privilegiato in una directory nuova. Conservare un limite a dimensione, numero di file e spazio totale prima dell'estrazione.
3. Serializzare le operazioni. Verificare che la directory rientri nella radice preview, poi attivare il puntatore con sostituzione atomica sullo stesso filesystem. Nginx deve poter servire la release senza ricariche a ogni deploy. Eseguire smoke test HTTPS su homepage, percorsi diretti e asset. Verificare le letture dell'allowlist e che le route escluse restino bloccate. Controllare dal browser che le richieste usino il gateway same-origin della preview.
4. In caso di regressione ripristinare una release nota tramite il comando dedicato, ripetere gli smoke test e registrare revisione ed esito. Conservare inizialmente almeno la release precedente e fino a tre release riuscite. Applicare quota e retention esclusivamente alla radice preview, senza cancellare la release attiva o quella necessaria al rollback.

## Verifiche da ripetere dopo modifiche infrastrutturali

| Verifica | Criterio di accettazione |
| --- | --- |
| Identità SSH | La chiave dedicata consente solo le operazioni di release. Comandi arbitrari, shell, PTY e forwarding sono respinti. Account e processo di rilascio sono privi di sudo. |
| Filesystem | Confermare isolamento, mount, gruppi, ACL, risoluzione dei symlink e permessi effettivi. Account e runtime non possono scrivere radici web di produzione, estensioni e volumi Directus, file di database, configurazioni Nginx o SSH, unità di servizio o socket amministrativi. Le directory di preview non contengono alias verso questi percorsi. |
| Applicazione e rete | La preview inoltra soltanto le letture in allowlist al gateway pubblico. Scritture, API amministrative e draft restano bloccate e il runner non dispone di credenziali operative. Verificare anche l'assenza di automazioni che promuovono il push o il deploy preview verso la produzione. |
| Prove negative | Validare il rifiuto di comandi e destinazioni fuori perimetro con risorse sostitutive. Per i percorsi reali usare controlli di accesso effettivo in sola lettura, senza tentare scritture su produzione. |
| Flusso completo | Pubblicazione e rollback di due release di prova, verifica HTTPS e log correlabili a identità e revisione. Il Product Owner accetta le evidenze prima di abilitare l'accesso autonomo. |

## Diagnostica manuale in sola lettura

Il Product Owner esegue [lo script Bash](../../tools/diagnose-preview-access.sh) sul VPS, passando come argomenti le radici candidate o effettive per preview e produzione e, se noto, il nome dell'account candidato. L'help indica il formato. Lo script usa etichette fisse, restituisce esistenza e caratteristiche essenziali dei percorsi e capacità disponibile, e verifica in sola lettura alcuni permessi se eseguito direttamente come identità candidata. Non stampa percorsi, account, ACL nominative, processi, indirizzi, configurazioni, chiavi o token. Nessuna autenticazione remota, connessione di rete o scrittura è prevista dallo script. Per condividere l'output, esaminarlo prima.

La diagnostica integra la ricognizione manuale. Il Product Owner deve confermare separatamente:

- radici effettive del virtual host, possibilità di scegliere una radice preview separata, DNS/TLS e controllo d'accesso;
- policy SSH effettiva per l'account candidato, gruppi e ACL rilevanti, disponibilità del confinamento, assenza di accesso a socket e servizi amministrativi;
- separazione dai percorsi Directus e database, destinazione del gateway pubblico e presenza effettiva del mapping edizioni;
- capacità di riservare spazio per ingresso, release e log. Per dimensionare la quota misurare la build, riservare spazio per tre release più una in ingresso e conservare margine per il VPS. Non sono previsti nuovi processi Directus o database in questa milestone.

Il rilascio del frontend in preview usa il canale SSH dedicato. Le modifiche a Nginx, SSH e AppArmor e ogni intervento su produzione rimangono di competenza del Product Owner.
