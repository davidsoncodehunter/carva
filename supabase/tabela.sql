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
