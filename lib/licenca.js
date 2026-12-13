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

const licencaTeste = (c) => assinar(c, "T" + data(DIAS_TESTE));
const licencaPaga = (c, plano) => assinar(c, plano === "vitalicia" ? "0" : data(366));
const codigoValido = (c) => CODIGO.test(String(c || "").toUpperCase().trim());
const limpar = (c) => String(c || "").toUpperCase().trim();

module.exports = { licencaTeste, licencaPaga, codigoValido, limpar };
