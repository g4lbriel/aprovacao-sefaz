-- A service role precisa de privilégios de tabela explícitos; anon e authenticated continuam sem nenhum.
-- Sem isto, /api/sync falhava com "permission denied for table eventos".
grant select, insert, update, delete on public.eventos to service_role;
grant select, insert, update, delete on public.estado to service_role;
grant select, insert, update, delete on public.cards to service_role;
revoke all on public.eventos, public.estado, public.cards from anon, authenticated;
