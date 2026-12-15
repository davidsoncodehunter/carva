// Aviso do Stripe. Confere a assinatura (STRIPE_WEBHOOK_SECRET) antes de acreditar em qualquer coisa.
const crypto = require("crypto");
const { liberar, separar } = require("../lib/pagamento");
const { PRECOS_USD } = require("../lib/preco");

function lerCru(req) {
  return new Promise((ok, erro) => {
    const partes = [];
    req.on("data", (x) => partes.push(x));
    req.on("end", () => ok(Buffer.concat(partes)));
    req.on("error", erro);
  });
}

function assinaturaBoa(cru, cabecalho, segredo) {
  const t = /t=(\d+)/.exec(cabecalho || "")?.[1];
  const v1 = [...String(cabecalho || "").matchAll(/v1=([0-9a-f]+)/g)].map((m) => m[1]);
  if (!t || !v1.length || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const esperado = crypto.createHmac("sha256", segredo).update(`${t}.${cru.toString("utf8")}`).digest("hex");
  return v1.some((h) => h.length === esperado.length && crypto.timingSafeEqual(Buffer.from(h), Buffer.from(esperado)));
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("use POST");
  const cru = await lerCru(req);
  if (!assinaturaBoa(cru, req.headers["stripe-signature"], process.env.STRIPE_WEBHOOK_SECRET || "")) {
    return res.status(400).send("assinatura inválida");
  }
  const ev = JSON.parse(cru.toString("utf8"));
  if (ev.type !== "checkout.session.completed" && ev.type !== "checkout.session.async_payment_succeeded") {
    return res.status(200).send("ignorado");
  }
  const s = ev.data.object;
  if (s.payment_status !== "paid") return res.status(200).send("ainda não pago");
  try {
    const { c, plano, r } = separar(s.client_reference_id);
    if (s.currency !== "usd" || s.amount_total < PRECOS_USD[plano].especial) return res.status(200).send("valor menor que o preço");
    const o = await liberar({ c, plano, r, id: "st-" + s.id, valor: s.amount_total, moeda: "USD", via: "stripe" });
    res.status(200).send(o);
  } catch (e) {
    console.error(e.message);
    res.status(500).send("erro");
  }
};
module.exports.config = { api: { bodyParser: false } };
