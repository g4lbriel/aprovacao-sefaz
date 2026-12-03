-- Registro completo do que o Gabriel responde e do que o sistema produz, para consultar depois (aba Histórico).
-- Só mudanças aditivas e idempotentes. Sem chaves estrangeiras de propósito (os eventos chegam em ordem por
-- aparelho, mas aparelhos diferentes podem chegar fora de ordem). RLS ligado e sem policies: acesso só pela
-- service role, em funções do servidor, e cada tabela nova precisa do próprio GRANT.

-- Uma linha por missão do dia (conteúdo preparado e resultado). O id nasce no aparelho.
create table if not exists public.missoes (
  id uuid primary key,
  topico_id uuid,
  disciplina text,
  topico text,
  parte integer,
  total_partes integer,
  fase text,
  rodada integer,
  modelo_mapa text,
  modelo_questoes text,
  mapa jsonb,
  vf jsonb,
  sim jsonb,
  resultado jsonb,
  preparada_em timestamptz,
  iniciada_em timestamptz,
  concluida boolean not null default false,
  concluida_em timestamptz,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists missoes_topico_idx on public.missoes (topico_id, parte);
create index if not exists missoes_concluida_idx on public.missoes (concluida_em desc);

-- Toda resposta: V ou F, simulado e avaliação de cartão. O id é o id do evento (reenviar não duplica).
create table if not exists public.respostas (
  id uuid primary key,
  tipo text not null,
  topico_id uuid,
  missao_id uuid,
  ocorrido_em timestamptz not null,
  correta boolean,
  enunciado text,
  marcada text,
  gabarito text,
  explicacao text,
  tempo_ms integer,
  dados jsonb not null default '{}'::jsonb,
  dispositivo text,
  criado_em timestamptz not null default now()
);
create index if not exists respostas_tipo_idx on public.respostas (tipo, ocorrido_em desc);
create index if not exists respostas_topico_idx on public.respostas (topico_id);
create index if not exists respostas_missao_idx on public.respostas (missao_id);

-- Caderno de erros: o erro e a classificação que o Gabriel deu.
create table if not exists public.erros (
  id uuid primary key,
  tipo text,
  topico_id uuid,
  missao_id uuid,
  ocorrido_em timestamptz,
  enunciado text,
  pensou text,
  certo text,
  fonte text,
  caixa text,
  truque text,
  resolvido boolean not null default false,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists erros_topico_idx on public.erros (topico_id);

-- Redações e discursivas: proposta, texto escrito e correção completa. O id é o da proposta.
create table if not exists public.redacoes (
  id uuid primary key,
  modo text,
  topico_id uuid,
  titulo text,
  tema text,
  proposta jsonb,
  dados_proposta jsonb,
  modelo_proposta text,
  reserva_proposta boolean,
  proposta_em timestamptz,
  texto text,
  avaliacao jsonb,
  dados_avaliacao jsonb,
  nota_total numeric,
  nota_maxima numeric,
  linhas integer,
  modelo_correcao text,
  reserva_correcao boolean,
  motivo_reserva text,
  avaliada_em timestamptz,
  dispositivo text,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists redacoes_proposta_idx on public.redacoes (proposta_em desc);

-- Versões melhoradas de uma redação, para ler e comparar depois.
create table if not exists public.redacao_versoes (
  id uuid primary key,
  redacao_id uuid not null,
  texto_melhorado text,
  alteracoes jsonb,
  parecer text,
  parecer_texto text,
  modelo text,
  reserva boolean,
  dados jsonb not null default '{}'::jsonb,
  criado_em_app timestamptz,
  dispositivo text,
  criado_em timestamptz not null default now()
);
create index if not exists redacao_versoes_redacao_idx on public.redacao_versoes (redacao_id);

-- Sugestões de cartão geradas pela IA e o que foi decidido sobre elas.
create table if not exists public.cartoes_sugeridos (
  id uuid primary key,
  topico_id uuid,
  frente text,
  verso text,
  citacao text,
  arquivo text,
  pagina integer,
  origem text,
  gerado_em timestamptz,
  situacao text not null default 'pendente',
  decidido_em timestamptz,
  frente_final text,
  verso_final text,
  editada boolean,
  dispositivo text,
  atualizado_em timestamptz not null default now()
);
create index if not exists cartoes_sugeridos_topico_idx on public.cartoes_sugeridos (topico_id);

-- Dias de estudo e de descanso registrados.
create table if not exists public.dias (
  dia date primary key,
  estudado boolean not null default false,
  descanso boolean not null default false,
  atualizado_em timestamptz not null default now()
);

-- O cartão passa a subir ao ser criado e guarda o tópico, a fonte e a origem.
alter table public.cards
  add column if not exists topico_id uuid,
  add column if not exists fonte jsonb,
  add column if not exists origem text,
  add column if not exists removido_em timestamptz;

alter table public.missoes enable row level security;
alter table public.respostas enable row level security;
alter table public.erros enable row level security;
alter table public.redacoes enable row level security;
alter table public.redacao_versoes enable row level security;
alter table public.cartoes_sugeridos enable row level security;
alter table public.dias enable row level security;

grant select, insert, update, delete on
  public.missoes, public.respostas, public.erros, public.redacoes,
  public.redacao_versoes, public.cartoes_sugeridos, public.dias
  to service_role;
revoke all on
  public.missoes, public.respostas, public.erros, public.redacoes,
  public.redacao_versoes, public.cartoes_sugeridos, public.dias
  from anon, authenticated;
