-- Aula guiada gerada na leitura gradual: fica no MESMO registro da janela em materiais, ao lado do mapa.
-- Migration aditiva e idempotente: não apaga nem altera dados existentes. A tabela materiais já tem RLS ligado, sem policies,
-- e GRANT à service_role (migration 20261204104510).
alter table public.materiais add column if not exists aula jsonb;
