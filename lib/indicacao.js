// Indicação de UM nível: quem indicou ganha +1 mês por amigo que pagar, até 12,
// e com 10 amigos pagantes ganha o CarVa para sempre (ordem do Davidson, 16/12).
// (Não existe ganho por amigo do amigo: isso seria pirâmide.)
const { somarMes, licencaPaga, MAX_MESES } = require("./licenca");
const { buscar, salvar, contarAmigos } = require("./banco");
const AMIGOS_PARA_SEMPRE = 10;

async function premiarQuemIndicou(indicador) {
  if (!indicador) return;
  const linha = await buscar(indicador);
  if (!linha) return;                                   // código que nunca usou o app
  // 10 amigos pagantes: vira "para sempre" (o app pega quando conferir o site).
  if (linha.plano !== "vitalicia" && (await contarAmigos(indicador)) >= AMIGOS_PARA_SEMPRE) {
    await salvar({ codigo: indicador, plano: "vitalicia", pago: licencaPaga(indicador, "vitalicia"),
      pago_em: linha.pago_em || new Date().toISOString() });
    return;
  }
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
