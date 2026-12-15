// POST /api/pagar-teste -> pagamento SIMULADO. Só funciona com MODO_TESTE=1 na
// Vercel. Desligar (apagar a variável) antes de vender, senão libera de graça.
const { licencaPaga, codigoValido, limpar } = require("../lib/licenca");
const { buscar, salvar } = require("../lib/banco");
const { premiarQuemIndicou } = require("../lib/indicacao");
const { precoPara } = require("../lib/preco");

module.exports = async (req, res) => {
  if (process.env.MODO_TESTE !== "1") return res.status(403).send("pagamento de teste desligado");
  if (req.method !== "POST") return res.status(405).send("use POST");
  const corpo = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const c = limpar(corpo.c);
  const plano = corpo.plano === "vitalicia" ? "vitalicia" : "anual";
  if (!codigoValido(c)) return res.status(400).send("Código do celular inválido. Ele é como ABCD-1234.");
  // Só os celulares de teste do dono. Sem isso, qualquer um se liberaria de graça.
  const permitidos = (process.env.TESTE_CODIGOS || "A275-30CD,9A24-D26E").split(",").map(limpar);
  if (!permitidos.includes(c)) return res.status(403).send("Pagamento de teste só nos celulares de teste.");
  const r = limpar(corpo.r);
  try {
    const antes = await buscar(c);
    const primeiraCompra = !(antes && antes.pago);
    const indicador = antes?.indicado_por || (codigoValido(r) && r !== c ? r : null);
    await salvar({
      codigo: c, pago: licencaPaga(c, plano, antes?.meses_ganhos || 0), plano,
      pago_em: new Date().toISOString(), indicado_por: indicador,
      valor: precoPara(antes)[plano],
    });
    if (primeiraCompra) await premiarQuemIndicou(indicador);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).send("erro");
  }
};
