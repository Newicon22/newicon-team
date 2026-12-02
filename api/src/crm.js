// Ponte verso il CRM di newicon.it.
// SICUREZZA: l'utente "direttore" è amministratore nel CRM, quindi qui sono permesse
// SOLO queste azioni. Elimina, utenti, importa, password ecc. non partono mai.
const AZIONI_PERMESSE = new Set(["login", "dati", "salva"]);
const URL_CRM = process.env.CRM_URL || "https://newicon.it/crm/api.php";

let cookie = null;

async function chiama(azione, dati = {}) {
  if (!AZIONI_PERMESSE.has(azione)) throw new Error(`Azione CRM non permessa: ${azione}`);
  const r = await fetch(URL_CRM, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-CRM": "1", ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify({ azione, ...dati }),
  });
  const sc = r.headers.get("set-cookie");
  if (sc) cookie = sc.split(",").map((c) => c.split(";")[0].trim()).filter((c) => c.includes("=")).join("; ");
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errore || j.error) throw new Error(j.errore || j.error || `CRM ${r.status}`);
  return j;
}

async function accedi() {
  await chiama("login", { utente: process.env.CRM_UTENTE, password: process.env.CRM_PASSWORD });
}

async function conAccesso(fn) {
  if (!cookie) await accedi();
  try { return await fn(); } catch (e) { await accedi(); return await fn(); }
}

const giorni = (d) => (d ? Math.round((Date.now() - new Date(d).getTime()) / 864e5) : null);

// Riassunto compatto per il modello: niente email/telefoni, solo quello che serve a decidere.
async function situazione() {
  const d = await conAccesso(() => chiama("dati"));
  const clienti = d.clienti || [];
  const oggi = new Date().toISOString().slice(0, 10);
  const righe = clienti
    .filter((c) => c.stato !== "perso")
    .map((c) => ({
      id: c.id,
      nome: c.nome,
      commerciale: c.commerciale || "non assegnato",
      stato: c.stato,
      ricontattare: c.ricontattare || "",
      scaduto: c.ricontattare && c.ricontattare <= oggi,
      giorniDaUltimoContatto: giorni(c.dataContatto),
      giorniDaUltimaFattura: giorni(c.ultimaFattura),
      referente: c.referente || "",
    }));
  return { oggi, totale: righe.length, clienti: righe };
}

async function salvaNota(id, nota, ricontattare) {
  return conAccesso(async () => {
    const d = await chiama("dati");
    const c = (d.clienti || []).find((x) => String(x.id) === String(id));
    if (!c) throw new Error(`Cliente ${id} non trovato`);
    const cliente = { ...c };
    if (ricontattare) cliente.ricontattare = ricontattare;
    await chiama("salva", { cliente, nuovaNota: `[Direttore AI] ${nota}` });
    return c.nome;
  });
}

module.exports = { situazione, salvaNota };
