-- Existing authenticated accounts do not automatically gain a role.
alter table public.profiles add column if not exists login_id text;
create unique index if not exists profiles_login_id_unique on public.profiles(login_id) where login_id is not null;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check(role in ('student','parent','teacher','admin'));

-- Only the trusted Edge Function provisions profiles. Disable client role self-selection.
drop policy if exists "profile owner creates own profile" on public.profiles;
drop policy if exists "profile owner edits own profile" on public.profiles;
revoke insert,update,delete on public.profiles from anon,authenticated;
revoke insert,update,delete on public.learners from anon,authenticated;
revoke insert,update,delete on public.viewer_links from anon,authenticated;
revoke insert,update,delete on public.link_codes from anon,authenticated;
revoke insert,update,delete on public.progress_events from anon,authenticated;
revoke execute on function public.create_learning_profile(text,text) from public,anon,authenticated;
revoke execute on function public.generate_learning_code() from public,anon,authenticated;
revoke execute on function public.claim_learner_link(text) from public,anon,authenticated;
revoke execute on function public.remove_learning_link(uuid) from public,anon,authenticated;

create table if not exists public.teacher_parent_links(
 teacher_id uuid not null references public.profiles(user_id) on delete cascade,
 parent_id uuid not null references public.profiles(user_id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(teacher_id,parent_id)
);
alter table public.teacher_parent_links enable row level security;
revoke all on public.teacher_parent_links from anon,authenticated;

create or replace function public.sync_learning_progress(client_event uuid,payload jsonb,changes jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare learner uuid;
begin
 select id into learner from public.learners where owner_id=auth.uid() for update;
 if learner is null then raise exception 'Student profile required'; end if;
 if octet_length(payload::text)>50000 or octet_length(changes::text)>20000 then raise exception 'Event too large'; end if;
 if exists(select 1 from public.progress_events where event_id=client_event) then return; end if;
 insert into public.progress_events(learner_id,event_id,snapshot,detail) values(learner,client_event,payload,changes);
 update public.learners set snapshot=payload,updated_at=now() where id=learner;
end $$;
revoke all on function public.sync_learning_progress(uuid,jsonb,jsonb) from public,anon;
grant execute on function public.sync_learning_progress(uuid,jsonb,jsonb) to authenticated;
