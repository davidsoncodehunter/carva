-- Relatórios que o app manda (o que aconteceu no carro). Só a loja grava e lê.
create table if not exists public.relatorios (
  id bigserial primary key,
  codigo text not null,
  versao text,
  aparelho text,
  linhas text not null,
  criado timestamptz not null default now()
);
create index if not exists relatorios_codigo_criado on public.relatorios (codigo, criado desc);
alter table public.relatorios enable row level security;
