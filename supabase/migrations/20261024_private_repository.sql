-- Run manually in the intended Supabase project. No credentials in this file.
-- Foundation repository: one versioned private JSON document, CAS writes.
-- No anon/authenticated access: browsers always use the application API.
begin;
create table if not exists public.kb_private_state (
 id text primary key check (id='main'),
 revision bigint not null default 0,
 data jsonb not null,
 updated_at timestamptz not null default now()
);
alter table public.kb_private_state enable row level security;
revoke all on table public.kb_private_state from public, anon, authenticated;
grant select, insert, update on table public.kb_private_state to service_role;
insert into public.kb_private_state(id,data) values ('main',
 '{"invitations":[],"guests":[],"rsvps":[],"wishes":[],"tickets":[],"snapshots":{},"landing":null}'::jsonb
) on conflict (id) do nothing;
create or replace function public.kb_commit_state(expected_revision bigint,next_data jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.kb_private_state set data=next_data,revision=revision+1,updated_at=now()
 where id='main' and revision=expected_revision;
 return found;
end;
$$;
revoke all on function public.kb_commit_state(bigint,jsonb) from public,anon,authenticated;
grant execute on function public.kb_commit_state(bigint,jsonb) to service_role;
commit;
