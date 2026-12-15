// GET /api/clique?r=ABCD-1234 -> o site avisa que alguém abriu o link de indicação.
const { codigoValido, limpar } = require("../lib/licenca");
const { registrarClique } = require("../lib/clique");

module.exports = async (req, res) => {
  const r = limpar(req.query.r);
  if (!codigoValido(r)) return res.status(400).send("codigo invalido");
  await registrarClique(req, r);
  res.status(204).end();
};
