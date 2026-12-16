// GET /api/preco?c=ABCD-1234 -> preço deste celular (especial ou cheio) e até quando.
const { codigoValido, limpar } = require("../lib/licenca");
const { buscar } = require("../lib/banco");
const { precoPara, celularDeTeste, VALOR_TESTE } = require("../lib/preco");

module.exports = async (req, res) => {
  const c = limpar(req.query.c);
  if (!codigoValido(c)) return res.status(400).send("codigo invalido");
  try {
    const pais = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
    const p = precoPara(await buscar(c));
    // Celular de teste: mostra o mesmo R$ 1 que o Mercado Pago vai cobrar.
    if (celularDeTeste(c)) { p.anual = VALOR_TESTE; p.vitalicia = VALOR_TESTE; }
    res.status(200).json({ ...p, pais });
  } catch (e) {
    res.status(500).send("erro");
  }
};
