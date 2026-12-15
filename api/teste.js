// GET /api/teste?c=ABCD-1234 -> teste grátis de 3 dias, UM por celular.
// Pedir de novo devolve o mesmo teste (já contando), então reinstalar não renova.
const { licencaTeste, codigoValido, limpar } = require("../lib/licenca");
const { buscar, salvar } = require("../lib/banco");
const { quemIndicou } = require("../lib/clique");

module.exports = async (req, res) => {
  const c = limpar(req.query.c);
  if (!codigoValido(c)) return res.status(400).send("codigo invalido");
  try {
    const linha = await buscar(c);
    if (linha && linha.teste) return res.status(200).send(linha.teste);
    const teste = licencaTeste(c);
    const novo = { codigo: c, teste, teste_em: new Date().toISOString() };
    if (!(linha && linha.indicado_por)) {
      const r = await quemIndicou(req, c);            // abriu o link de alguém antes?
      if (r) novo.indicado_por = r;
    }
    await salvar(novo);
    res.status(200).send(teste);
  } catch (e) {
    res.status(500).send("erro");
  }
};
