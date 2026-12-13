// A página pergunta se o pagamento de teste está ligado.
module.exports = (req, res) => res.status(200).json({ teste: process.env.MODO_TESTE === "1" });
