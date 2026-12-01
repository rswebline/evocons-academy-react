# Release Academy 2.0 — Homepage e Catalogo

**Stato.** Release chiusa il 2 dicembre 2026 dopo il deployment e il collaudo di produzione confermati dal Product Owner.

- **Commit distribuito.** `42e6e92b15c1a46633b89be46ca16e624485fc69`.
- **Preview approvata.** `92465570fa50-6a3ac7cc6568`.
- **Build.** Export Git pulito, con `npm ci` completato dal lockfile e 19 file identici alla release preview approvata.

## Collaudo in produzione

Esiti comunicati dal Product Owner.

| Controllo | Esito |
| --- | --- |
| Pagine | 3/3 con HTTP 200 |
| Endpoint API | 7/7 con HTTP 200 |
| Integrità dell’artefatto | 19/19 file identici alla build approvata tramite SHA-256 |
| Collaudo visivo e funzionale | Superato su desktop e smartphone |
| Orientamento e manifestazioni d’interesse | Orientamento e invio disabilitati come previsto |
| Rollback | Backup pre-release conservato sul VPS |

La build finale ha superato l’errore `ENOSPC` osservato durante la rifinitura C.03. La [manutenzione dello spazio disco del Mac](../technical-debt.md#spazio-disco-per-la-build-frontend) resta aperta.
