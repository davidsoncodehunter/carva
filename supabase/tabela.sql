-- Rodar uma vez no Supabase (SQL Editor) do projeto "carva".
create table if not exists public.licencas (
  codigo        text primary key,          -- código do celular (ABCD-1234)
  teste         text,                      -- código do teste grátis (CV1.T...)
  teste_em      timestamptz,
  pago          text,                      -- código da licença paga (CV1....)
  plano         text,                      -- anual | vitalicia
  pago_em       timestamptz,
  indicado_por  text,                      -- código de quem indicou
  criado_em     timestamptz default now()
);
-- Ninguém de fora lê nem escreve: só a loja, com a chave de serviço.
alter table public.licencas enable row level security;

-- Pagamento real (Mercado Pago e Stripe). Rodar uma vez no SQL Editor.
alter table public.licencas add column if not exists valor         integer;   -- centavos
alter table public.licencas add column if not exists moeda         text;      -- BRL | USD
alter table public.licencas add column if not exists via           text;      -- mercadopago | stripe
alter table public.licencas add column if not exists pagamento_id  text;      -- evita liberar duas vezes
