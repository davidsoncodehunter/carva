# CarVa — loja

Página de compra e de baixar do app CarVa, e a parte que libera o celular.

- `public/` — páginas (`/` comprar, `/baixar` baixar o app).
- `api/teste` — teste grátis de 3 dias, um por celular.
- `api/licenca` — o app pergunta se o celular já pagou.
- `api/pagar-teste` — pagamento simulado (só com `MODO_TESTE=1`).
- `supabase/tabela.sql` — tabela `licencas`.

Variáveis na Vercel: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `LICENCA_PRIVADA` e, só para testar, `MODO_TESTE=1`.
Nenhuma chave fica neste repositório.
