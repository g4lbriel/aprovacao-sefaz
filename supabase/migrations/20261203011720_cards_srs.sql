-- Etapa 2: agendamento FSRS dos cartões. O estado do FSRS fica em cards.fsrs (jsonb).

alter table public.cards
  add column if not exists atualizado_em timestamptz not null default now();

create index if not exists cards_disciplina_idx on public.cards (disciplina, topico);

-- Grava o cartão só se a versão recebida for mais nova. Chamada apenas pelo servidor.
create or replace function public.gravar_card(
  p_id uuid, p_disciplina text, p_topico text, p_frente text, p_verso text, p_fsrs jsonb, p_ts timestamptz
) returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.cards (id, disciplina, topico, frente, verso, fsrs, atualizado_em)
  values (p_id, p_disciplina, p_topico, p_frente, p_verso, p_fsrs, p_ts)
  on conflict (id) do update
    set fsrs = excluded.fsrs, atualizado_em = excluded.atualizado_em
    where public.cards.atualizado_em < excluded.atualizado_em;
$$;

revoke all on function public.gravar_card(uuid, text, text, text, text, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.gravar_card(uuid, text, text, text, text, jsonb, timestamptz) to service_role;
