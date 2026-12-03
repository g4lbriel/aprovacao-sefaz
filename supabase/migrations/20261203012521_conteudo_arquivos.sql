-- Etapa 3: catálogo de disciplinas e tópicos, arquivos enviados e o texto extraído em trechos.
-- Sem chaves estrangeiras de propósito: os eventos de cada aparelho chegam em ordem, mas
-- aparelhos diferentes podem chegar fora de ordem entre si.

create table if not exists public.disciplinas (
  id uuid primary key,
  nome text not null,
  questoes integer,
  ordem integer not null default 0,
  progresso integer not null default 0,
  removido_em timestamptz,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);

create table if not exists public.topicos (
  id uuid primary key,
  disciplina_id uuid not null,
  nome text not null,
  ordem integer not null default 0,
  progresso integer not null default 0,
  situacao text not null default 'Não iniciado',
  removido_em timestamptz,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists topicos_disciplina_idx on public.topicos (disciplina_id);

create table if not exists public.arquivos (
  id uuid primary key,
  topico_id uuid not null,
  nome text not null,
  tipo text not null check (tipo in ('pdf', 'txt', 'md')),
  tamanho bigint not null default 0,
  paginas integer,
  total_trechos integer not null default 0,
  sem_texto boolean not null default false,
  caminho text,
  enviado_em timestamptz,
  removido_em timestamptz,
  atualizado_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create index if not exists arquivos_topico_idx on public.arquivos (topico_id);

create table if not exists public.trechos (
  arquivo_id uuid not null,
  n integer not null,
  pagina integer,
  texto text not null,
  primary key (arquivo_id, n)
);

alter table public.disciplinas enable row level security;
alter table public.topicos enable row level security;
alter table public.arquivos enable row level security;
alter table public.trechos enable row level security;

grant select, insert, update, delete on public.disciplinas, public.topicos, public.arquivos, public.trechos to service_role;
revoke all on public.disciplinas, public.topicos, public.arquivos, public.trechos from anon, authenticated;

-- Bucket privado para os arquivos originais. Envio por URL assinada, gerada só pelo servidor.
insert into storage.buckets (id, name, public, file_size_limit)
values ('arquivos', 'arquivos', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;
