-- COE Power Prep schema
create table if not exists public.categories (
  id text primary key,
  name text not null,
  icon text not null default 'Zap',
  sort int not null default 0
);

create table if not exists public.questions (
  id text primary key,
  level text not null check (level in ('saman','wutti','both')),
  category_id text not null references public.categories(id) on update cascade,
  type text not null check (type in ('flashcard','mcq','interview')),
  question text not null,
  choices jsonb,
  answer_index int,
  explanation text,
  model_answer text,
  checklist jsonb not null default '[]'::jsonb,
  difficulty int not null default 2 check (difficulty between 1 and 5),
  source text not null,
  tags jsonb not null default '[]'::jsonb,
  needs_check boolean not null default false,
  flag text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint mcq_has_answer check (type <> 'mcq' or (choices is not null and answer_index is not null))
);
create index if not exists questions_level_cat_idx on public.questions(level, category_id, type);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  mode text not null check (mode in ('flashcard','quiz','interview')),
  correct boolean not null,
  score int,
  created_at timestamptz not null default now()
);
create index if not exists attempts_user_idx on public.attempts(user_id, created_at desc);

create table if not exists public.bookmarks (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- admin check (security definer so RLS on profiles does not recurse)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- auto-create profile on sign up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name) values (new.id, split_part(new.email, '@', 1)) on conflict do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists questions_touch on public.questions;
create trigger questions_touch before update on public.questions for each row execute function public.touch_updated_at();

-- RLS
alter table public.categories enable row level security;
alter table public.questions enable row level security;
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.bookmarks enable row level security;

create policy "categories readable" on public.categories for select to anon, authenticated using (true);
create policy "categories admin write" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "questions readable" on public.questions for select to anon, authenticated using (true);
create policy "questions admin insert" on public.questions for insert to authenticated with check (public.is_admin());
create policy "questions admin update" on public.questions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "questions admin delete" on public.questions for delete to authenticated using (public.is_admin());

create policy "profiles own read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- users may change display_name only, never role
revoke update on public.profiles from authenticated, anon;
grant update (display_name) on public.profiles to authenticated;

create policy "attempts own read" on public.attempts for select to authenticated using (user_id = auth.uid());
create policy "attempts own insert" on public.attempts for insert to authenticated with check (user_id = auth.uid());
create policy "attempts own delete" on public.attempts for delete to authenticated using (user_id = auth.uid());

create policy "bookmarks own read" on public.bookmarks for select to authenticated using (user_id = auth.uid());
create policy "bookmarks own insert" on public.bookmarks for insert to authenticated with check (user_id = auth.uid());
create policy "bookmarks own delete" on public.bookmarks for delete to authenticated using (user_id = auth.uid());

revoke execute on function public.handle_new_user() from anon, authenticated, public;
