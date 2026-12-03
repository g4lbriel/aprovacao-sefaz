-- Configuração da IA: uma única linha. O token fica cifrado (AES-256-GCM) com chave que só o servidor tem.
create table if not exists public.config_ia (
  id text primary key default 'principal' check (id = 'principal'),
  provedor text not null default 'openai',
  token_cifrado text,
  token_final text,
  modelo_principal text,
  modelo_fallback text,
  atualizado_em timestamptz not null default now()
);

alter table public.config_ia enable row level security;
grant select, insert, update, delete on public.config_ia to service_role;
revoke all on public.config_ia from anon, authenticated;
