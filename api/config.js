// A página pergunta o que está ligado: pagamento de teste, Mercado Pago, Stripe.
module.exports = (req, res) => res.status(200).json({
  teste: process.env.MODO_TESTE === "1",
  mp: !!process.env.MP_ACCESS_TOKEN,
  stripe: !!process.env.STRIPE_SECRET_KEY,
});
