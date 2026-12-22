# Diario Vetro

App principale, pubblicata in `/nuova/`. Legge i dati con la funzione `vetro_sync()` e scrive in `diario_docs`, la stessa tabella e lo stesso formato del Diario precedente (`../index.html`), che resta online come riserva. Il proprietario vede solo questi. Un secondo utente (tabella `vu_utenti`) ha un'area sua: legge con `vu_sync()` e scrive in `vu_docs`.

- `accesso.js`: login (sessione separata, `vetro-auth`), lettura, copia per l'uso offline, service worker. `dati.js`: stessa logica di piano e progressione del Diario.
- `registro.js`: salvataggio di serie e giornate libere, con coda offline. `standard.js`: modalità Standard. `app.js`: modalità Atleta, colori, grafici. `corpo.js`: figura muscolare. `stile.css`: vetro, sfondi, stili.
- `programmi.js`: programmi pronti e calcolo delle calorie. `ospite.js`: domande iniziali, modifiche rapide e collegamenti del secondo utente. `collegato.html`: ritorno da FatSecret.
- A ogni rilascio aumentare `V` in `sw.js`.
- Mai dati personali nel repository: storico, record e tappe stanno nella riga `privato` di `vetro_docs`.

Foto: "Copper Mountain" di Eduardo Battaglia, CC BY-SA 2.0, da ubuntu-wallpapers, colori modificati. Le versioni modificate mantengono la stessa licenza. Font Manrope, SIL OFL 1.1.
