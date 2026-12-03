-- Etapa 1: fila de eventos do aparelho e snapshot de estado com "última escrita vence".

alter table public.eventos
  add column if not exists dispositivo text,
  add column if not exists ocorrido_em timestamptz;

create index if not exists eventos_ocorrido_em_idx on public.eventos (ocorrido_em);
create index if not exists eventos_tipo_idx on public.eventos (tipo);

-- Grava o snapshot só se for mais novo que o guardado. Chamada apenas pelo servidor.
create or replace function public.gravar_estado(p_chave text, p_valor jsonb, p_ts timestamptz)
returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.estado (chave, valor, atualizado_em)
  values (p_chave, p_valor, p_ts)
  on conflict (chave) do update
    set valor = excluded.valor, atualizado_em = excluded.atualizado_em
    where public.estado.atualizado_em < excluded.atualizado_em;
$$;

revoke all on function public.gravar_estado(text, jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.gravar_estado(text, jsonb, timestamptz) to service_role;
