// Tabela "licencas" no Supabase, pela API REST (sem biblioteca extra).
const URL = () => process.env.SUPABASE_URL;
const CHAVE = () => process.env.SUPABASE_SERVICE_KEY;

async function buscar(codigo) {
  const r = await fetch(`${URL()}/rest/v1/licencas?codigo=eq.${encodeURIComponent(codigo)}&select=*`, {
    headers: { apikey: CHAVE(), Authorization: `Bearer ${CHAVE()}` },
  });
  if (!r.ok) throw new Error("banco " + r.status);
  const linhas = await r.json();
  return linhas[0] || null;
}

async function salvar(linha) {
  const r = await fetch(`${URL()}/rest/v1/licencas`, {
    method: "POST",
    headers: {
      apikey: CHAVE(), Authorization: `Bearer ${CHAVE()}`,
      "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(linha),
  });
  if (!r.ok) throw new Error("banco " + r.status + " " + (await r.text()));
}

// Quantos amigos indicados por este código já pagaram.
async function contarAmigos(codigo) {
  const r = await fetch(`${URL()}/rest/v1/licencas?indicado_por=eq.${encodeURIComponent(codigo)}&pago=not.is.null&select=codigo`, {
    headers: { apikey: CHAVE(), Authorization: `Bearer ${CHAVE()}`, Prefer: "count=exact", Range: "0-0" },
  });
  const total = (r.headers.get("content-range") || "").split("/")[1];
  return Number(total) || 0;
}

// Quantos indicados por este código ainda estão testando (não pagaram).
async function contarTestando(codigo) {
  return contar(`licencas?indicado_por=eq.${encodeURIComponent(codigo)}&pago=is.null&select=codigo`);
}

// Genéricos (tabela "cliques"). Se a tabela ainda não existir, só não conta.
async function contar(caminho) {
  try {
    const r = await fetch(`${URL()}/rest/v1/${caminho}`, {
      headers: { apikey: CHAVE(), Authorization: `Bearer ${CHAVE()}`, Prefer: "count=exact", Range: "0-0" },
    });
    if (!r.ok) return 0;
    return Number((r.headers.get("content-range") || "").split("/")[1]) || 0;
  } catch (e) { return 0; }
}
async function inserir(tabela, linha) {
  const r = await fetch(`${URL()}/rest/v1/${tabela}`, {
    method: "POST",
    headers: { apikey: CHAVE(), Authorization: `Bearer ${CHAVE()}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(linha),
  });
  return r.ok;
}
async function listar(caminho) {
  const r = await fetch(`${URL()}/rest/v1/${caminho}`, { headers: { apikey: CHAVE(), Authorization: `Bearer ${CHAVE()}` } });
  return r.ok ? r.json() : [];
}

module.exports = { buscar, salvar, contarAmigos, contarTestando, contar, inserir, listar };
