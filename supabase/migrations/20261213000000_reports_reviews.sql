-- "แจ้งแก้ไข" reports and "ตรวจโดยวุฒิวิศวกรแล้ว" marks. New tables only; existing tables are not changed.

create table if not exists public.question_reports (
  id bigint generated always as identity primary key,
  question_id text not null check (char_length(question_id) between 1 and 64),
  message text not null check (char_length(btrim(message)) between 3 and 1000),
  page text check (page is null or char_length(page) <= 200),
  status text not null default 'open' check (status in ('open','done')),
  created_at timestamptz not null default now()
);
create index if not exists question_reports_open_idx on public.question_reports(status, created_at desc);

create table if not exists public.question_reviews (
  question_id text primary key references public.questions(id) on delete cascade,
  reviewed_by uuid references auth.users(id) on delete set null default auth.uid(),
  reviewed_at timestamptz not null default now()
);

alter table public.question_reports enable row level security;
alter table public.question_reviews enable row level security;

-- anyone (no login) may send a report; only admins can read or close them
create policy "reports anyone insert" on public.question_reports for insert to anon, authenticated with check (status = 'open');
create policy "reports admin read" on public.question_reports for select to authenticated using (private.is_admin());
create policy "reports admin update" on public.question_reports for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy "reports admin delete" on public.question_reports for delete to authenticated using (private.is_admin());

-- everyone can see which questions are checked; only admins can mark or unmark
create policy "reviews readable" on public.question_reviews for select to anon, authenticated using (true);
create policy "reviews admin insert" on public.question_reviews for insert to authenticated with check (private.is_admin());
create policy "reviews admin delete" on public.question_reviews for delete to authenticated using (private.is_admin());

revoke all on public.question_reports from anon, authenticated;
grant insert (question_id, message, page) on public.question_reports to anon, authenticated;
grant select, update (status), delete on public.question_reports to authenticated;
grant select on public.question_reviews to anon, authenticated;
grant insert, delete on public.question_reviews to authenticated;
