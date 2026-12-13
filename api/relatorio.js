// POST /api/relatorio -> o app manda o que aconteceu no carro (sem links nem senhas).
// Fica na tabela "relatorios" do Supabase, para o suporte ver e corrigir.
const { codigoValido, limpar } = require("../lib/licenca");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("use POST");
  try {
    const corpo = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const c = limpar(corpo.c);
    if (!codigoValido(c)) return res.status(400).send("código inválido");
    const linhas = String(corpo.linhas || "").slice(-60000);
    if (!linhas.trim()) return res.status(200).json({ ok: true });
    const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/relatorios`, {
      method: "POST",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
        "Content-Type": "application/json", Prefer: "return=minimal",
      },
      body: JSON.stringify({
        codigo: c,
        versao: String(corpo.versao || "").slice(0, 20),
        aparelho: String(corpo.aparelho || "").slice(0, 120),
        linhas,
      }),
    });
    if (!r.ok) return res.status(500).send("erro");
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).send("erro");
  }
};
