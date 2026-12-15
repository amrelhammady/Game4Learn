-- Shared, account-scoped learning feed for the disposable online pilot.
create extension if not exists pgcrypto with schema extensions;
create table public.profiles(user_id uuid primary key references auth.users(id) on delete cascade, role text not null check(role in ('student','parent','teacher')),nickname text not null check(char_length(nickname) between 1 and 32));
create table public.learners(id uuid primary key default gen_random_uuid(),owner_id uuid unique not null references public.profiles(user_id) on delete cascade,nickname text not null,snapshot jsonb not null default '{}'::jsonb,updated_at timestamptz not null default now());
create table public.viewer_links(learner_id uuid references public.learners(id) on delete cascade,viewer_id uuid references public.profiles(user_id) on delete cascade,primary key(learner_id,viewer_id));
create table public.link_codes(owner_id uuid primary key references public.profiles(user_id) on delete cascade,code_hash text not null unique,expires_at timestamptz not null);
create table public.progress_events(id bigint generated always as identity primary key,learner_id uuid not null references public.learners(id) on delete cascade,event_id uuid not null unique,snapshot jsonb not null,detail jsonb not null,created_at timestamptz not null default now());
create index on public.progress_events(learner_id,id desc);
create index on public.viewer_links(viewer_id);
alter table public.profiles enable row level security;
alter table public.learners enable row level security;
alter table public.viewer_links enable row level security;
alter table public.link_codes enable row level security;
alter table public.progress_events enable row level security;
create function public.can_view_learner(target uuid) returns boolean language sql stable security definer set search_path='' as $$ select exists(select 1 from public.learners l where l.id=target and l.owner_id=auth.uid()) or exists(select 1 from public.viewer_links v where v.learner_id=target and v.viewer_id=auth.uid()) $$;
create policy own_profile on public.profiles for select to authenticated using(user_id=(select auth.uid()));
create policy allowed_learner on public.learners for select to authenticated using(public.can_view_learner(id));
create policy allowed_links on public.viewer_links for select to authenticated using(viewer_id=(select auth.uid()));
create policy allowed_events on public.progress_events for select to authenticated using(public.can_view_learner(learner_id));
create function public.create_learning_profile(profile_role text,display_name text) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or profile_role not in ('student','parent','teacher') or char_length(trim(display_name)) not between 1 and 32 then raise exception 'Choose a role and a nickname (1-32 characters).'; end if;
 insert into public.profiles values(auth.uid(),profile_role,trim(display_name)) on conflict do nothing;
 if exists(select 1 from public.profiles where user_id=auth.uid() and role='student') then
 insert into public.learners(owner_id,nickname) select user_id,nickname from public.profiles where user_id=auth.uid() on conflict do nothing;
 end if;
end $$;
create function public.generate_learning_code() returns text language plpgsql security definer set search_path='' as $$
declare code text;
begin
 if not exists(select 1 from public.learners where owner_id=auth.uid()) then raise exception 'Student profile required'; end if;
 code=upper(encode(extensions.gen_random_bytes(8),'hex'));
 insert into public.link_codes values(auth.uid(),encode(extensions.digest(code,'sha256'),'hex'),now()+interval '1 hour') on conflict(owner_id) do update set code_hash=excluded.code_hash,expires_at=excluded.expires_at;
 return code;
end $$;
create function public.claim_learner_link(raw_code text) returns uuid language plpgsql security definer set search_path='' as $$
declare learner uuid; owner uuid;
begin
 if not exists(select 1 from public.profiles where user_id=auth.uid() and role in ('parent','teacher')) then raise exception 'Parent or teacher profile required'; end if;
 delete from public.link_codes where code_hash=encode(extensions.digest(upper(trim(raw_code)),'sha256'),'hex') and expires_at>now() returning owner_id into owner;
 if owner is null then raise exception 'Code is invalid, expired, or already used'; end if;
 select id into learner from public.learners where owner_id=owner;
 insert into public.viewer_links values(learner,auth.uid()) on conflict do nothing;
 return learner;
end $$;
create function public.remove_learning_link(target uuid) returns void language plpgsql security definer set search_path='' as $$
begin delete from public.viewer_links where learner_id=target and viewer_id=auth.uid(); end $$;
create function public.sync_learning_progress(client_event uuid,payload jsonb,changes jsonb) returns void language plpgsql security definer set search_path='' as $$
declare learner uuid;
begin
 select id into learner from public.learners where owner_id=auth.uid() for update;
 if learner is null then raise exception 'Student profile required'; end if;
 if octet_length(payload::text)>50000 or octet_length(changes::text)>20000 then raise exception 'Event too large'; end if;
 if exists(select 1 from public.progress_events where event_id=client_event) then return; end if;
 insert into public.progress_events(learner_id,event_id,snapshot,detail) values(learner,client_event,payload,changes);
 update public.learners set snapshot=payload,updated_at=now() where id=learner;
end $$;
revoke all on public.profiles,public.learners,public.viewer_links,public.link_codes,public.progress_events from anon,authenticated;
grant select on public.profiles,public.learners,public.viewer_links,public.progress_events to authenticated;
revoke execute on function public.can_view_learner(uuid),public.create_learning_profile(text,text),public.generate_learning_code(),public.claim_learner_link(text),public.remove_learning_link(uuid),public.sync_learning_progress(uuid,jsonb,jsonb) from public,anon;
grant execute on function public.can_view_learner(uuid),public.create_learning_profile(text,text),public.generate_learning_code(),public.claim_learner_link(text),public.remove_learning_link(uuid),public.sync_learning_progress(uuid,jsonb,jsonb) to authenticated;
