// GET /api/indicacoes?c=ABCD-1234 -> {amigos, meses, max}: o app mostra o placar.
const { codigoValido, limpar, MAX_MESES } = require("../lib/licenca");
const { buscar, contarAmigos } = require("../lib/banco");

module.exports = async (req, res) => {
  const c = limpar(req.query.c);
  if (!codigoValido(c)) return res.status(400).send("codigo invalido");
  try {
    const linha = await buscar(c);
    res.status(200).json({ amigos: await contarAmigos(c), meses: linha?.meses_ganhos || 0, max: MAX_MESES });
  } catch (e) {
    res.status(500).send("erro");
  }
};
