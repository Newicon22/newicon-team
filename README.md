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

## Regole

- Repo privato: niente chiavi API o password nei file. Le chiavi stanno solo nella configurazione del servizio.
- Nessun messaggio parte verso i clienti senza che una persona l'abbia controllato.
