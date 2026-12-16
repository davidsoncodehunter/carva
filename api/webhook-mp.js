// Aviso do Mercado Pago. Não confiamos no aviso: perguntamos ao Mercado Pago, com a nossa
// chave, se o pagamento está mesmo aprovado, e só então liberamos.
const { liberar, separar } = require("../lib/pagamento");
const { PRECOS, celularDeTeste, VALOR_TESTE } = require("../lib/preco");

module.exports = async (req, res) => {
  const corpo = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const id = (req.query && (req.query["data.id"] || req.query.id)) || corpo?.data?.id;
  const tipo = (req.query && req.query.type) || corpo?.type || corpo?.topic;
  if (!id || (tipo && tipo !== "payment")) return res.status(200).send("ignorado");
  try {
    const resp = await fetch("https://api.mercadopago.com/v1/payments/" + encodeURIComponent(id), {
      headers: { Authorization: "Bearer " + process.env.MP_ACCESS_TOKEN },
    });
    if (!resp.ok) return res.status(500).send("mp " + resp.status);   // erro: o MP tenta de novo
    const p = await resp.json();
    if (p.status !== "approved") return res.status(200).send("ainda não aprovado");
    const { c, plano, r } = separar(p.external_reference);
    const minimo = (celularDeTeste(c) ? VALOR_TESTE : PRECOS[plano].especial) / 100;
    if (Number(p.transaction_amount) < minimo) return res.status(200).send("valor menor que o preço");
    const o = await liberar({ c, plano, r, id: "mp-" + id, valor: Math.round(p.transaction_amount * 100), moeda: "BRL", via: "mercadopago" });
    res.status(200).send(o);
  } catch (e) {
    console.error(e.message);
    res.status(500).send("erro");
  }
};
