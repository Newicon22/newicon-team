# New Icon – Team virtuale

Repository **privato** del team di assistenti AI di New Icon (uso interno).

Ogni membro del team è un assistente AI con volto fotorealistico generato (non di persone reali), voce sintetica e un ruolo preciso. Tutti i colleghi che li usano sanno che sono AI.

## Squadra (bozza)

| Ruolo | Cosa fa |
|---|---|
| Direttore commerciale | Legge il CRM, ricorda a Marco chiamate e mail, prepara le bozze di follow-up, organizza riunioni e manda un report ogni volta che Marco dà un feedback |
| Amministrativo | Fatture, scadenze, solleciti |
| Social media manager | Piano editoriale, post, caption, reel |
| Assistenza clienti/app | Supporto per Cassa Comune, Bomber e Passaggi Visette |
| Web/tecnico | Manutenzione di newicon.it, privacy iubenda |

## Struttura prevista

- `agenti/` – istruzioni e carattere di ogni assistente
- `volti/` – immagini AI dei personaggi
- `app/` – pagina "chiamata" con volto, voce e chat
- `crm/` – collegamento al CRM (Radar Contatti → Google Sheet condiviso)
- `report/` – modelli dei report per Marco e per il titolare

## Come è fatto (prototipo v0.1)

- `app/` – pagina della chiamata: scegli il personaggio, parli col microfono o scrivi in chat, lui risponde con la voce Azure e la bocca si muove (visemi Azure sul volto fisso).
- `api/` – Azure Functions:
  - `/api/token`: token vocale temporaneo (la chiave Azure resta sul server);
  - `/api/chat`: risposta del personaggio; per il direttore legge il CRM e può salvare note e date di ricontatto.
  - `api/src/crm.js`: permette SOLO `login`, `dati`, `salva`. Nient'altro.
- `agenti/*.md` → `node scripts/genera-persone.js` → `api/src/persone.json`
- Accesso: solo utenti con ruolo `team` su Azure Static Web Apps.

### Impostazioni da mettere su Azure (Static Web App → Variabili d'ambiente)
Mai nei file del repo.

| Nome | Cosa |
|---|---|
| `SPEECH_KEY` | chiave della risorsa `quiz-voce-newicon` |
| `SPEECH_REGION` | `swedencentral` |
| `ANTHROPIC_API_KEY` | chiave API con credito prepagato (tetto di spesa) |
| `CRM_UTENTE` | `direttore` |
| `CRM_PASSWORD` | password dell'utente DirettoreAi del CRM |

### Da fare
- [ ] Volti AI dei tre personaggi in `app/volti/` (riccardo.jpg, elena.jpg, giulia.jpg)
- [ ] Creare la Static Web App (piano Free) collegata al repo, cartella app `app`, api `api`
- [ ] Invitare Guido e Marco con ruolo `team`
- [ ] Primo test del direttore sul CRM
- [ ] Report giornaliero a Marco e report al titolare (attività programmate)

## Regole

- Repo privato: niente chiavi API o password nei file. Le chiavi stanno solo nella configurazione del servizio.
- Nessun messaggio parte verso i clienti senza che una persona l'abbia controllato.
