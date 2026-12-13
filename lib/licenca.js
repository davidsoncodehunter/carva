// Assina o código de ativação do CarVa. A chave privada vem da variável
// LICENCA_PRIVADA (configurada na Vercel), nunca do código.
const crypto = require("crypto");

const CODIGO = /^[0-9A-F]{4}-[0-9A-F]{4}$/;
const DIAS_TESTE = 3;

function data(dias) {
  const d = new Date(Date.now() + dias * 86400000);
  const sp = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);
  return sp.replaceAll("-", "");
}

function assinar(codigo, venc) {
  const pem = (process.env.LICENCA_PRIVADA || "").replace(/\\n/g, "\n");
  const msg = Buffer.from(`CV1|${codigo}|${venc}`);
  const der = crypto.sign("sha256", msg, { key: pem });
  return `CV1.${venc}.${der.toString("base64url")}`;
}

const MAX_MESES = 12;      // teto de meses ganhos por indicação
const DIAS_MES = 30;

const licencaTeste = (c) => assinar(c, "T" + data(DIAS_TESTE));
// Anual: 1 ano + os meses já ganhos por indicação.
const licencaPaga = (c, plano, meses = 0) =>
  assinar(c, plano === "vitalicia" ? "0" : data(366 + meses * DIAS_MES));

// Vencimento (yyyymmdd) dentro de uma licença "CV1.<venc>.<assinatura>".
const vencDe = (lic) => String(lic || "").split(".")[1] || "";

// Soma 1 mês a uma licença anual já paga, contando a partir do maior entre hoje e o vencimento.
function somarMes(c, lic) {
  const v = vencDe(lic);
  if (!/^\d{8}$/.test(v) || v === "0") return null;
  const base = new Date(`${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6)}T12:00:00-03:00`);
  const inicio = Math.max(base.getTime(), Date.now());
  const dias = Math.ceil((inicio - Date.now()) / 86400000) + DIAS_MES;
  return assinar(c, data(dias));
}
const codigoValido = (c) => CODIGO.test(String(c || "").toUpperCase().trim());
const limpar = (c) => String(c || "").toUpperCase().trim();

module.exports = { licencaTeste, licencaPaga, somarMes, vencDe, codigoValido, limpar, MAX_MESES };
