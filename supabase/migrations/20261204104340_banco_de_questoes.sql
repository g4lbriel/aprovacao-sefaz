-- Banco de questões no estilo Cesgranrio (questões de múltipla escolha geradas por IA ou por código) e o estado de agendamento de cada uma.
-- Só mudanças aditivas e idempotentes. RLS ligado e sem policies: acesso só pela service role, em funções do servidor.
create table if not exists public.questoes (
  id uuid primary key,
  topico_id uuid,
  janela text,
  enunciado text,
  alternativas jsonb,
  correta integer,
  porques jsonb,
  truque text,
  tema text,
  fonte jsonb,
  origem text not null default 'ia',
  familia text,
  semente bigint,
  assinatura text,
  modelo text,
  criada_em timestamptz,
  estado jsonb,
  vista integer not null default 0,
  ultima jsonb,
  removida_em timestamptz,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists questoes_topico_idx on public.questoes (topico_id, janela);
create index if not exists questoes_assinatura_idx on public.questoes (assinatura);

-- A missão passa a guardar as questões (q) no lugar de V ou F e simulado; as colunas antigas ficam para ler o histórico.
alter table public.missoes add column if not exists q jsonb;

alter table public.questoes enable row level security;
grant select, insert, update, delete on public.questoes to service_role;
revoke all on public.questoes from anon, authenticated;
