// POST /api/indicar {c, r} -> o site marca quem indicou este celular (se ainda não marcado).
const { codigoValido, limpar } = require("../lib/licenca");
const { buscar, salvar } = require("../lib/banco");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("use POST");
  const corpo = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const c = limpar(corpo.c), r = limpar(corpo.r);
  if (!codigoValido(c) || !codigoValido(r) || c === r) return res.status(400).send("codigo invalido");
  try {
    const linha = await buscar(c);
    if (linha && (linha.indicado_por || linha.pago)) return res.status(200).send("já marcado");
    if (!(await buscar(r))) return res.status(200).send("código de amigo desconhecido");
    await salvar({ codigo: c, indicado_por: r });
    res.status(200).send("ok");
  } catch (e) {
    res.status(500).send("erro");
  }
};
