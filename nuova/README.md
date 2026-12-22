# Diario Vetro (prova)

Versione staccata del Diario: legge i dati veri, non li modifica mai. Non sostituisce `../index.html`.

- `dati.js`: query, stessa logica di piano e progressione della PWA, caricamento. `loadPayload()` è l'unico punto legato a dove gira la pagina (oggi il connettore Supabase in claude.ai).
- `standard.js`: modalità Standard (oggi, scheda con inserimento, andamenti). `prova.js`: le serie segnate qui vanno nel database della pagina (`prova/`), non nel Diario.
- `corpo.js`: figura muscolare e serie attribuite a ogni muscolo. `app.js`: modalità Atleta, interruttore, grafici, movimento. `stile.css`: vetro e i tre aspetti.
- `privato.json` (storico, record, tappe) contiene dati personali: si pubblica solo con la pagina privata, mai nel repository.

Foto: "Copper Mountain" di Eduardo Battaglia, CC BY-SA 2.0, da ubuntu-wallpapers, colori modificati. Le versioni modificate mantengono la stessa licenza. Font Manrope, SIL OFL 1.1.
