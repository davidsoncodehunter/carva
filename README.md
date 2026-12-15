# CarVa — loja

Página de compra e de baixar do app CarVa, e a parte que libera o celular.

- `public/` — páginas (`/` comprar, `/baixar` baixar o app), `CarVa.apk` e `versao.json` (o app confere se há versão nova).
- `api/teste` — teste grátis de 3 dias, um por celular. Marca quem indicou (clique no link do mesmo endereço nas últimas 48 h).
- `api/licenca` — o app pergunta se o celular já pagou.
- `api/checkout` — abre o pagamento: Mercado Pago no Brasil, Stripe fora. O preço é decidido no servidor.
- `api/webhook-mp`, `api/webhook-stripe` — confirmam o pagamento e liberam o celular.
- `api/clique`, `api/indicar`, `api/indicacoes` — link de indicação: cliques, testando, assinaram.
- `api/pagar-teste` — pagamento simulado, só com `MODO_TESTE=1` e só nos códigos de `TESTE_CODIGOS`.
- `supabase/tabela.sql` — tabelas `licencas` e `cliques` (rodar o arquivo inteiro no SQL Editor).

Variáveis na Vercel: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `LICENCA_PRIVADA`;
pagamento: `MP_ACCESS_TOKEN`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`;
teste: `MODO_TESTE=1` e `TESTE_CODIGOS` (padrão: os 2 celulares de teste).
Nenhuma chave fica neste repositório.

Publicar o app: suba `versionCode`/`versionName` em `app/build.gradle` e rode `ferramentas/publicar-app.sh`.
Nunca mande o cliente baixar de novo pelo site para atualizar: o carro deixa de mostrar o CarVa.
