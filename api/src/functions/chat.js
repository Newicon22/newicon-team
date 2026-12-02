const { app } = require("@azure/functions");
const PERSONE = require("../persone.json");
const crm = require("../crm");

const MODELLO = process.env.MODELLO || "claude-haiku-5-5";

const REGOLE_AZIONI = `
Quando devi salvare qualcosa nel CRM, alla FINE della risposta aggiungi una riga per ogni salvataggio, esattamente così:
[[SALVA id=<id cliente> | ricontattare=<AAAA-MM-GG o vuoto> | nota=<testo breve>]]
Salva solo dopo che il commerciale ha confermato. Non aggiungere altro dopo queste righe.
Parli a voce: risposte brevi (massimo 4-5 frasi), niente elenchi lunghi, niente markdown.`;

async function chiediModello(system, messaggi) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODELLO, max_tokens: 600, system, messages: messaggi.slice(-20) }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || `Modello ${r.status}`);
  return j.content.map((b) => b.text || "").join("");
}

app.http("chat", {
  methods: ["POST"],
  authLevel: "anonymous",
  handler: async (req, ctx) => {
    try {
      const { persona, messaggi } = await req.json();
      const p = PERSONE[persona];
      if (!p || !Array.isArray(messaggi)) return { status: 400, jsonBody: { errore: "Richiesta non valida" } };

      const utente = req.headers.get("x-ms-client-principal-name") || "collega";
      let system = `${p.istruzioni}\n\nStai parlando con: ${utente}. Oggi è ${new Date().toLocaleDateString("it-IT")}.`;

      if (persona === "direttore") {
        try {
          const s = await crm.situazione();
          system += `\n\nDATI CRM AGGIORNATI (JSON):\n${JSON.stringify(s)}\n${REGOLE_AZIONI}`;
        } catch (e) {
          ctx.warn("CRM non raggiungibile", e.message);
          system += `\n\nIl CRM in questo momento non risponde: dillo e lavora con quello che ti racconta il collega.`;
        }
      } else {
        system += `\nParli a voce: risposte brevi (massimo 4-5 frasi), niente markdown.`;
      }

      let testo = await chiediModello(system, messaggi);
      const azioni = [];
      if (persona === "direttore") {
        const re = /\[\[SALVA id=([^|\]]+)\|\s*ricontattare=([^|\]]*)\|\s*nota=([^\]]+)\]\]/g;
        for (const m of testo.matchAll(re)) {
          try {
            const nome = await crm.salvaNota(m[1].trim(), m[3].trim(), m[2].trim() || null);
            azioni.push(`Salvato nel CRM: ${nome}`);
          } catch (e) {
            azioni.push(`Non salvato (${e.message})`);
          }
        }
        testo = testo.replace(re, "").trim();
      }
      return { jsonBody: { risposta: testo, azioni } };
    } catch (e) {
      return { status: 500, jsonBody: { errore: e.message } };
    }
  },
});
