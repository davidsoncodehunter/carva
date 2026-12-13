// GET /api/licenca?c=ABCD-1234 -> o app pergunta se este celular já pagou.
const { codigoValido, limpar } = require("../lib/licenca");
const { buscar } = require("../lib/banco");

module.exports = async (req, res) => {
  const c = limpar(req.query.c);
  if (!codigoValido(c)) return res.status(400).send("codigo invalido");
  try {
    const linha = await buscar(c);
    if (linha && linha.pago) return res.status(200).send(linha.pago);
    res.status(404).send("nao pago");
  } catch (e) {
    res.status(500).send("erro");
  }
};
