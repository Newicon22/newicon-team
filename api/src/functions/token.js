const { app } = require("@azure/functions");

// Dà alla pagina un token vocale temporaneo (10 minuti): la chiave Azure resta qui.
app.http("token", {
  methods: ["GET"],
  authLevel: "anonymous",
  handler: async () => {
    const region = process.env.SPEECH_REGION || "swedencentral";
    const r = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
      method: "POST",
      headers: { "Ocp-Apim-Subscription-Key": process.env.SPEECH_KEY },
    });
    if (!r.ok) return { status: 502, jsonBody: { errore: "Token voce non disponibile" } };
    return { jsonBody: { token: await r.text(), region } };
  },
});
