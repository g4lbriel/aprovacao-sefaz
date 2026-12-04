-- Sincronização entre aparelhos: um aparelho novo traz do servidor o que o outro já produziu.
-- Só mudanças aditivas e idempotentes. Nenhuma tabela nova (nada a acrescentar em api/_lib/limpeza.js).

-- 1) recebido_em: instante em que o SERVIDOR recebeu ou alterou a linha (o atualizado_em vem do aparelho, pode ser antigo
--    quando o aparelho estava offline). É o cursor da leitura incremental: nunca perde linha que chega atrasada.
alter table public.disciplinas add column if not exists recebido_em timestamptz not null default now();
alter table public.topicos add column if not exists recebido_em timestamptz not null default now();
alter table public.arquivos add column if not exists recebido_em timestamptz not null default now();
alter table public.cards add column if not exists recebido_em timestamptz not null default now();
alter table public.questoes add column if not exists recebido_em timestamptz not null default now();
alter table public.materiais add column if not exists recebido_em timestamptz not null default now();

create or replace function public.marcar_recebido() returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.recebido_em := clock_timestamp();
  return new;
end;
$$;

drop trigger if exists marcar_recebido_disciplinas on public.disciplinas;
create trigger marcar_recebido_disciplinas before insert or update on public.disciplinas for each row execute function public.marcar_recebido();
drop trigger if exists marcar_recebido_topicos on public.topicos;
create trigger marcar_recebido_topicos before insert or update on public.topicos for each row execute function public.marcar_recebido();
drop trigger if exists marcar_recebido_arquivos on public.arquivos;
create trigger marcar_recebido_arquivos before insert or update on public.arquivos for each row execute function public.marcar_recebido();
drop trigger if exists marcar_recebido_cards on public.cards;
create trigger marcar_recebido_cards before insert or update on public.cards for each row execute function public.marcar_recebido();
drop trigger if exists marcar_recebido_questoes on public.questoes;
create trigger marcar_recebido_questoes before insert or update on public.questoes for each row execute function public.marcar_recebido();
drop trigger if exists marcar_recebido_materiais on public.materiais;
create trigger marcar_recebido_materiais before insert or update on public.materiais for each row execute function public.marcar_recebido();

create index if not exists disciplinas_recebido_idx on public.disciplinas (recebido_em, id);
create index if not exists topicos_recebido_idx on public.topicos (recebido_em, id);
create index if not exists arquivos_recebido_idx on public.arquivos (recebido_em, id);
create index if not exists cards_recebido_idx on public.cards (recebido_em, id);
create index if not exists questoes_recebido_idx on public.questoes (recebido_em, id);
create index if not exists materiais_recebido_idx on public.materiais (recebido_em, id);

-- 2) Campos que faltavam para reconstruir o item local exatamente.
--    questoes.extra: resolução passo a passo e verificação das questões de cálculo (resolucao, verificacao).
alter table public.questoes add column if not exists extra jsonb;
--    materiais: a janela já teve cartões e questões gerados (o aparelho novo não regenera).
alter table public.materiais add column if not exists cartoes boolean not null default false;
alter table public.materiais add column if not exists questoes boolean not null default false;
alter table public.materiais add column if not exists n_cartoes integer;
