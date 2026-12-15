// Contar o link de indicação sem pedir nada a ninguém.
// Quando alguém abre o link "/baixar?r=CODIGO", guardamos o código e um RESUMO do
// endereço de internet (nunca o endereço em si). Quando o app desse celular pede o
// teste grátis, procuramos um clique do mesmo endereço nas últimas 48 h: achou, o
// amigo fica marcado como indicado por quem mandou o link.
const crypto = require("crypto");
const { inserir, listar } = require("./banco");

function resumoIp(req) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || String(req.headers["x-real-ip"] || "");
  if (!ip) return null;
  const sal = process.env.SUPABASE_SERVICE_KEY || "carva";
  return crypto.createHash("sha256").update("carva|" + sal + "|" + ip).digest("hex").slice(0, 32);
}

async function registrarClique(req, r) {
  try {
    await inserir("cliques", { r, ip: resumoIp(req), pais: String(req.headers["x-vercel-ip-country"] || "") });
  } catch (e) { /* sem tabela: só não conta */ }
}

// Quem mandou o link que este celular abriu (ou null).
async function quemIndicou(req, c) {
  try {
    const ip = resumoIp(req);
    if (!ip) return null;
    const desde = new Date(Date.now() - 48 * 3600000).toISOString();
    const l = await listar(`cliques?ip=eq.${ip}&em=gte.${encodeURIComponent(desde)}&order=em.desc&limit=1&select=r`);
    const r = l[0] && l[0].r;
    return r && r !== c ? r : null;
  } catch (e) { return null; }
}

module.exports = { registrarClique, quemIndicou };
