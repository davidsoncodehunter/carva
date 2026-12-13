// Indicação de UM nível: quem indicou ganha +1 mês por amigo que pagar, até 12.
// (Não existe ganho por amigo do amigo: isso seria pirâmide.)
const { somarMes, MAX_MESES } = require("./licenca");
const { buscar, salvar } = require("./banco");

async function premiarQuemIndicou(indicador) {
  if (!indicador) return;
  const linha = await buscar(indicador);
  if (!linha) return;                                   // código que nunca usou o app
  const meses = linha.meses_ganhos || 0;
  if (meses >= MAX_MESES) return;
  const novo = { codigo: indicador, meses_ganhos: meses + 1 };
  // Já tem o anual: a licença ganha +1 mês agora. Sem licença paga: o mês
  // fica guardado e entra quando ele assinar. Vitalícia: nada a somar.
  if (linha.pago && linha.plano === "anual") {
    const lic = somarMes(indicador, linha.pago);
    if (lic) novo.pago = lic;
  }
  await salvar(novo);
}

module.exports = { premiarQuemIndicou };
