# Piano – Direttore commerciale AI

## Cosa c'è già
- **CRM**: newicon.it/crm, con dati sul server (WordPress + `crm/api.php`), più utenti (amministratore + commerciali, tra cui Marco), stati cliente (Attivo, Da contattare, In trattativa, Dormiente, Perso), data del contatto, "da ricontattare", ultima fattura.
- **Voci e avatar**: Azure AI Speech (TTS, STT, avatar in tempo reale, Photo Avatar in anteprima). Per l'avatar serve una regione supportata (es. West Europe).

## Cosa c'è sul server (verificato il 02/12/2026, in sola lettura)
- `www/crm/`: `api.php` (~30 KB), `index.html`, cartella `dati/` (protetta) e `.htaccess`.
- `api.php` gestisce già utenti e ruoli (`need_admin`), login, invio mail (`send_mail`) e **promemoria automatici via cron** (`run_promemoria`, `cron_key`).
- Azioni esistenti: stato, setup, login, logout, password, dati, salva, li_azienda, storico_elimina, visto, mail_prova, promemoria_ora, elimina, importa, utente_salva, utente_elimina.
- `www/quiz/` = gioco famiglia (dovrebbe contenere la configurazione Azure).
- ⚠️ Hosting quasi pieno: liberi ~12 MB su ~1 GB. Video e immagini degli avatar non vanno sul sito.

## Architettura
1. **Utente CRM dedicato "Direttore AI"** con un token API, in sola lettura all'inizio. Poi scrittura limitata: note, data del prossimo contatto, appuntamenti.
2. **Pagina "Chiama il direttore"** (newicon.it, area riservata): volto Azure, voce italiana, microfono e chat scritta.
3. **Server ponte** (PHP su newicon.it): tiene la chiave Azure e il token CRM, dà alla pagina solo permessi temporanei.
4. **Report**:
   - mattina → Marco: da richiamare oggi, offerte ferme, clienti dormienti da riattivare, bozze mail;
   - dopo ogni feedback di Marco → report al titolare;
   - venerdì → riepilogo della settimana al titolare.

## Regole
- Marco sa che il direttore è un'AI.
- Le mail ai clienti partono solo dopo il controllo di una persona.
- Niente chiavi o dati dei clienti nel repo.
- Tetto di spesa su Azure.

## Prossimi passi
- [ ] Leggere `crm/api.php` e aggiungere l'utente e il token per l'agente
- [ ] Verificare la risorsa Azure Speech (regione, crediti, avatar disponibili)
- [ ] Definire il carattere e le istruzioni del direttore commerciale
- [ ] Prototipo della pagina chiamata
- [ ] Report giornaliero a Marco (attività programmata)
