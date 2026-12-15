// GET /api/indicacoes?c=ABCD-1234 -> {amigos, meses, max}: o app mostra o placar.
const { codigoValido, limpar, MAX_MESES } = require("../lib/licenca");
const { buscar, contarAmigos, contarTestando, contar } = require("../lib/banco");

module.exports = async (req, res) => {
  const c = limpar(req.query.c);
  if (!codigoValido(c)) return res.status(400).send("codigo invalido");
  try {
    const linha = await buscar(c);
    res.status(200).json({
      amigos: await contarAmigos(c), meses: linha?.meses_ganhos || 0, max: MAX_MESES,
      testando: await contarTestando(c),
      cliques: await contar(`cliques?r=eq.${encodeURIComponent(c)}&select=id`),
    });
  } catch (e) {
    res.status(500).send("erro");
  }
};
