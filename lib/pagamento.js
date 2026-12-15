// Libera o celular depois que o pagamento é CONFIRMADO pelo Mercado Pago ou pelo Stripe.
// Só os webhooks chamam isto, nunca o navegador. Repetir o mesmo aviso não cobra nem soma de novo.
const { licencaPaga, codigoValido, limpar } = require("./licenca");
const { buscar, salvar } = require("./banco");
const { premiarQuemIndicou } = require("./indicacao");

// "ABCD-1234|anual|EFGH-5678" (o 3º pode ficar vazio)
const juntar = (c, plano, r) => [c, plano, r || ""].join("|");
function separar(txt) {
  const [c, plano, r] = String(txt || "").split("|");
  return { c: limpar(c), plano: plano === "vitalicia" ? "vitalicia" : "anual", r: limpar(r) };
}

async function liberar({ c, plano, r, id, valor, moeda, via }) {
  if (!codigoValido(c)) throw new Error("codigo invalido");
  const antes = await buscar(c);
  if (antes && antes.pagamento_id === id) return "repetido";        // aviso duplicado
  const primeiraCompra = !(antes && antes.pago);
  const indicador = antes?.indicado_por || (codigoValido(r) && r !== c ? r : null);
  await salvar({
    codigo: c, pago: licencaPaga(c, plano, antes?.meses_ganhos || 0), plano,
    pago_em: new Date().toISOString(), indicado_por: indicador,
    valor, moeda, via, pagamento_id: id,
  });
  if (primeiraCompra) await premiarQuemIndicou(indicador);
  return "liberado";
}

module.exports = { liberar, juntar, separar };
