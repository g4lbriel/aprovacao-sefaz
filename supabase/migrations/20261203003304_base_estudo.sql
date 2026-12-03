-- Reconstruída a partir do esquema já aplicado no projeto (versão 20261203003304, base_estudo).
-- RLS ligado e sem policies: acesso só por service role, em funções do servidor.

create table if not exists public.eventos (
  id uuid primary key,
  tipo text not null,
  payload jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

create table if not exists public.estado (
  chave text primary key,
  valor jsonb not null,
  atualizado_em timestamptz not null default now()
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  disciplina text not null,
  topico text,
  frente text not null,
  verso text not null,
  fsrs jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now()
);

alter table public.eventos enable row level security;
alter table public.estado enable row level security;
alter table public.cards enable row level security;
