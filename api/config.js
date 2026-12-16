// A página pergunta o que está ligado: pagamento de teste, Mercado Pago, Stripe.
// O pagamento de teste só aparece nos celulares de teste do dono (?c=): o cliente
// nunca vê "teste" no botão.
const { limpar } = require("../lib/licenca");

module.exports = (req, res) => {
  const permitidos = (process.env.TESTE_CODIGOS || "A275-30CD,9A24-D26E").split(",").map(limpar);
  const c = limpar((req.query && req.query.c) || "");
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    teste: process.env.MODO_TESTE === "1" && permitidos.includes(c),
    mp: !!process.env.MP_ACCESS_TOKEN,
    stripe: !!process.env.STRIPE_SECRET_KEY,
  });
};
