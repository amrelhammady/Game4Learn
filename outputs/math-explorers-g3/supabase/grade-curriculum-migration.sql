-- Adds curriculum routing while preserving every existing student as Primary 3.
-- PostgreSQL fills the new column with the default; this does not update learners or snapshots.
alter table public.profiles add column if not exists grade smallint not null default 3;
alter table public.profiles drop constraint if exists profiles_grade_check;
alter table public.profiles add constraint profiles_grade_check check (grade in (1,2,3));
