// Preço do CarVa. O preço só aparece na página de pagamento (o site e o app não
// mostram valor). Quem testou paga o preço especial até o fim do teste (23h59 do
// último dia); passou disso, vale o preço cheio. É regra de verdade, conferida aqui.
// Valores em centavos. Para mudar o preço, mude só aqui.
const PRECOS = {
  anual:     { especial: 2990, cheio: 3990 },
  vitalicia: { especial: 9900, cheio: 12900 },
};
// Fora do Brasil (Stripe, em dólar, centavos): mais caro que no Brasil.
const PRECOS_USD = {
  anual:     { especial: 1299, cheio: 1699 },
  vitalicia: { especial: 3499, cheio: 4499 },
};
const DIAS_DEPOIS_DO_TESTE = 0;   // 16/12 (Davidson): oferta só durante os 3 dias de teste
// Celulares de teste (MODO_TESTE=1 e código em TESTE_CODIGOS) pagam R$ 1 de verdade,
// só para conferir que o pagamento libera o app. Clientes nunca entram aqui.
const VALOR_TESTE = 100;
function celularDeTeste(c) {
  if (process.env.MODO_TESTE !== "1") return false;
  const lista = (process.env.TESTE_CODIGOS || "A275-30CD,9A24-D26E").split(",").map((x) => x.trim().toUpperCase());
  return lista.includes(String(c || "").toUpperCase());
}

// Fim do preço especial: 23h59 (Brasília) do 3º dia depois do fim do teste.
function fimEspecial(teste) {
  const v = String(teste || "").split(".")[1] || "";
  if (!/^T\d{8}$/.test(v)) return null;
  const fim = new Date(`${v.slice(1, 5)}-${v.slice(5, 7)}-${v.slice(7)}T23:59:59-03:00`);
  return new Date(fim.getTime() + DIAS_DEPOIS_DO_TESTE * 86400000);
}

// {especial, ate, anual, vitalicia} para um celular (linha do banco ou null).
function precoPara(linha) {
  // Preço único (16/12): sem "preço de quem testou". Volta sozinho se especial e cheio forem diferentes.
  const temOferta = PRECOS.anual.especial !== PRECOS.anual.cheio || PRECOS.vitalicia.especial !== PRECOS.vitalicia.cheio;
  const ate = temOferta ? fimEspecial(linha && linha.teste) : null;
  const especial = !ate || Date.now() <= ate.getTime();   // sem teste registrado: especial
  const tab = (k) => especial ? PRECOS[k].especial : PRECOS[k].cheio;
  return {
    especial, ate: ate ? ate.toISOString() : null,
    anual: tab("anual"), vitalicia: tab("vitalicia"),
    cheio: { anual: PRECOS.anual.cheio, vitalicia: PRECOS.vitalicia.cheio },
    usd: {
      anual: PRECOS_USD.anual[especial ? "especial" : "cheio"],
      vitalicia: PRECOS_USD.vitalicia[especial ? "especial" : "cheio"],
      cheio: { anual: PRECOS_USD.anual.cheio, vitalicia: PRECOS_USD.vitalicia.cheio },
    },
  };
}

module.exports = { celularDeTeste, VALOR_TESTE, precoPara, PRECOS, PRECOS_USD };
