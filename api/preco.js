// GET /api/preco?c=ABCD-1234 -> preço deste celular (especial ou cheio) e até quando.
const { codigoValido, limpar } = require("../lib/licenca");
const { buscar } = require("../lib/banco");
const { precoPara } = require("../lib/preco");

module.exports = async (req, res) => {
  const c = limpar(req.query.c);
  if (!codigoValido(c)) return res.status(400).send("codigo invalido");
  try {
    const pais = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
    res.status(200).json({ ...precoPara(await buscar(c)), pais });
  } catch (e) {
    res.status(500).send("erro");
  }
};
