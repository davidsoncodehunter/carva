// POST /api/checkout {c, plano, r, forma?} -> {url} da página de pagamento.
// Brasil: Mercado Pago (Pix e cartão, em reais). Fora: Stripe (cartão, em dólar).
// O valor é decidido AQUI, no servidor; o que o navegador manda não muda o preço.
const { codigoValido, limpar } = require("../lib/licenca");
const { buscar } = require("../lib/banco");
const { precoPara, celularDeTeste, VALOR_TESTE } = require("../lib/preco");
const { juntar } = require("../lib/pagamento");

const BASE = () => process.env.SITE_URL || "https://www.carvaapp.site";
const NOME = { anual: "CarVa - 1 ano", vitalicia: "CarVa - para sempre" };

async function mercadoPago(c, plano, r, centavos) {
  const resp = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.MP_ACCESS_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({
      // Mais dados do produto = menos recusa "risco alto" no antifraude do Mercado Pago.
      items: [{ id: "carva-" + plano, title: NOME[plano], description: "Licença do app CarVa para celular Android (" + (plano === "vitalicia" ? "para sempre" : "1 ano") + ")",
        category_id: "virtual_goods", quantity: 1, currency_id: "BRL", unit_price: centavos / 100 }],
      external_reference: juntar(c, plano, r),
      notification_url: BASE() + "/api/webhook-mp",
      back_urls: { success: BASE() + "/?pago=1", pending: BASE() + "/?pago=1", failure: BASE() + "/?c=" + c },
      auto_return: "approved",
      statement_descriptor: "CARVA",
    }),
  });
  if (!resp.ok) throw new Error("mp " + resp.status + " " + (await resp.text()));
  return (await resp.json()).init_point;
}

async function stripe(c, plano, r, centavos) {
  const f = new URLSearchParams({
    mode: "payment",
    success_url: BASE() + "/?pago=1",
    cancel_url: BASE() + "/?c=" + c,
    client_reference_id: juntar(c, plano, r),
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(centavos),
    "line_items[0][price_data][product_data][name]": NOME[plano],
  });
  const resp = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.STRIPE_SECRET_KEY, "Content-Type": "application/x-www-form-urlencoded" },
    body: f,
  });
  if (!resp.ok) throw new Error("stripe " + resp.status + " " + (await resp.text()));
  return (await resp.json()).url;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("use POST");
  const corpo = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const c = limpar(corpo.c), r = limpar(corpo.r);
  const plano = corpo.plano === "vitalicia" ? "vitalicia" : "anual";
  if (!codigoValido(c)) return res.status(400).send("Código do celular inválido. Ele é como ABCD-1234.");
  const pais = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
  let forma = corpo.forma === "stripe" || corpo.forma === "mp" ? corpo.forma : (pais && pais !== "BR" ? "stripe" : "mp");
  if (forma === "mp" && !process.env.MP_ACCESS_TOKEN) forma = process.env.STRIPE_SECRET_KEY ? "stripe" : null;
  if (forma === "stripe" && !process.env.STRIPE_SECRET_KEY) forma = process.env.MP_ACCESS_TOKEN ? "mp" : null;
  if (!forma) return res.status(503).send("Pagamento ainda não está ligado.");
  try {
    const p = precoPara(await buscar(c));
    const teste = celularDeTeste(c) && forma === "mp";
    const url = forma === "mp" ? await mercadoPago(c, plano, r, teste ? VALOR_TESTE : p[plano]) : await stripe(c, plano, r, p.usd[plano]);
    res.status(200).json({ url });
  } catch (e) {
    console.error(e.message);
    res.status(500).send("Não deu certo abrir o pagamento. Tente de novo.");
  }
};
