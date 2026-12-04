-- Limpeza total (época zero_1), leitura gradual pela IA e materiais gerados. Migration aditiva: não apaga nem altera dados.

-- Épocas de limpeza: cada época é aplicada uma única vez no servidor, por qualquer aparelho.
create table if not exists public.epocas (
  id text primary key,
  dispositivo text,
  iniciada_em timestamptz not null default now(),
  concluida_em timestamptz
);
alter table public.epocas enable row level security;
grant select, insert, update, delete on public.epocas to service_role;
revoke all on public.epocas from anon, authenticated;

-- Materiais gerados na leitura gradual: um mapa por janela de texto (tópico + janela).
create table if not exists public.materiais (
  id text primary key,
  topico_id uuid not null,
  janela integer not null default 0,
  chave text,
  total_janelas integer,
  disciplina text,
  topico text,
  mapa jsonb,
  modelo text,
  gerado_em timestamptz,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists materiais_topico_idx on public.materiais (topico_id);
alter table public.materiais enable row level security;
grant select, insert, update, delete on public.materiais to service_role;
revoke all on public.materiais from anon, authenticated;

-- Arquivo lido pela IA (todas as janelas dele geraram material).
alter table public.arquivos add column if not exists lido_em timestamptz;
