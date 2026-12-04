-- Respostas faladas comparadas com a resposta do cartão e dúvidas tiradas por voz ou texto. Só aditivo e idempotente.
-- O áudio nunca vem para cá: só a transcrição e a avaliação. RLS ligado e sem policies; GRANT próprio à service_role.
create table if not exists public.respostas_faladas (
  id uuid primary key,
  cartao_id uuid,
  topico_id uuid,
  frente text,
  verso text,
  transcricao text,
  origem text,
  editada boolean,
  automatica boolean,
  proximidade integer,
  veredito text,
  avaliacao jsonb,
  nota_sugerida integer,
  nota_final integer,
  modelo text,
  reserva boolean,
  fonte jsonb,
  ocorrido_em timestamptz,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists respostas_faladas_cartao_idx on public.respostas_faladas (cartao_id);
create index if not exists respostas_faladas_data_idx on public.respostas_faladas (ocorrido_em desc);

create table if not exists public.duvidas (
  id uuid primary key,
  tipo text,
  alvo_id text,
  topico_id uuid,
  contexto jsonb,
  trocas jsonb,
  total_trocas integer not null default 0,
  ocorrido_em timestamptz,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists duvidas_data_idx on public.duvidas (ocorrido_em desc);
create index if not exists duvidas_topico_idx on public.duvidas (topico_id);

alter table public.respostas_faladas enable row level security;
alter table public.duvidas enable row level security;
grant select, insert, update, delete on public.respostas_faladas, public.duvidas to service_role;
revoke all on public.respostas_faladas, public.duvidas from anon, authenticated;
