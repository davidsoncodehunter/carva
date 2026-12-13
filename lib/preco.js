// Preço do CarVa. O preço só aparece na página de pagamento (o site e o app não
// mostram valor). Quem testou paga o preço especial até 3 dias DEPOIS do fim do
// teste; passou disso, vale o preço cheio. É regra de verdade, conferida aqui.
// Valores em centavos. Para mudar o preço, mude só aqui.
const PRECOS = {
  anual:     { especial: 2990, cheio: 3990 },
  vitalicia: { especial: 4900, cheio: 6900 },
};
const DIAS_DEPOIS_DO_TESTE = 3;

// Fim do preço especial: 23h59 (Brasília) do 3º dia depois do fim do teste.
function fimEspecial(teste) {
  const v = String(teste || "").split(".")[1] || "";
  if (!/^T\d{8}$/.test(v)) return null;
  const fim = new Date(`${v.slice(1, 5)}-${v.slice(5, 7)}-${v.slice(7)}T23:59:59-03:00`);
  return new Date(fim.getTime() + DIAS_DEPOIS_DO_TESTE * 86400000);
}

// {especial, ate, anual, vitalicia} para um celular (linha do banco ou null).
function precoPara(linha) {
  const ate = fimEspecial(linha && linha.teste);
  const especial = !ate || Date.now() <= ate.getTime();   // sem teste registrado: especial
  const tab = (k) => especial ? PRECOS[k].especial : PRECOS[k].cheio;
  return {
    especial, ate: ate ? ate.toISOString() : null,
    anual: tab("anual"), vitalicia: tab("vitalicia"),
    cheio: { anual: PRECOS.anual.cheio, vitalicia: PRECOS.vitalicia.cheio },
  };
}

module.exports = { precoPara, PRECOS };
