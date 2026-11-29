# Debito tecnico frontend

Le priorità sono proposte. L'attuazione segue il perimetro dello Sprint approvato e le regole di approvazione di [AGENTS.md](../AGENTS.md).

| Priorità | Riscontro versionato o locale | Dipendenza e intervento proposto |
| --- | --- | --- |
| Alta | Non è ancora disponibile un ambiente dati di collaudo isolato. Lo sviluppo locale usa Directus sul VPS via tunnel SSH. | Predisporre un'istanza con database e accessi separati, schema riproducibile e dati fittizi. Usarla per i flussi con scritture e le regressioni. |
| Alta | Il proxy Vite dell'orientamento autentica le richieste verso Directus. | Verificare che il server sia raggiungibile esclusivamente da localhost con `npm run dev` e con gli altri avvii supportati. La configurazione Vite indica loopback, ma lo script npm passa `--host 0.0.0.0`. Confermare il binding effettivo e correggere la configurazione previa approvazione. |
| Media | Le modalità di pubblicazione dell'orientamento sono ancora da definire. | Prima di qualsiasi esposizione, approvare un piano per accesso con privilegi minimi, trattamento dei dati, limitazione delle richieste, verifiche in collaudo isolato e rollback. Preservare il draft e le versioni esistenti. |
| Alta | React richiede le edizioni. Nginx versionato omette la route, presente nel backend. | Confermare configurazione operativa e revisione Directus. Allineare il mapping previa approvazione e verificare scheda corso e modulo. |
| Alta | Il file locale `env.production` è non tracciato e sfugge alla regola `.env.*`. | Concordare il trattamento con il proprietario del working tree e prevenire l'inclusione accidentale di configurazioni locali. |
| Media | Copie Directus nel frontend divergenti dall'API autorevole. | Identificare eventuali consumatori delle copie e concordarne il ciclo di vita. |
| Media | Mancano suite automatizzate frontend e workflow CI versionati. | Concordare fixture e ambiente. Coprire routing, catalogo, edizioni, modulo e quiz draft. |
| Media | Deploy manuale con documentazione di sprint e verifiche frammentarie. | Documentare prerequisiti, configurazione pubblica, controlli post-rilascio e rollback. |
| Bassa | Backup e archivio versionati in `src/`. | Verificare riferimenti e necessità storiche prima di qualsiasi pulizia approvata. |

**Scelta architetturale.** L'assenza del quiz draft dalle route pubbliche è prevista.

**Da verificare operativamente.** Instradamento edizioni, disponibilità del backend di collaudo e compatibilità dell'informativa con la revisione enrollment attiva. Nessuna verifica runtime raccolta per questa pagina.
