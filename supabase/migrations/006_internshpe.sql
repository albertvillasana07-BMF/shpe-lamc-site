-- 006: InternSHPE. Applications from the website, and the six intern badges.
-- Safe to run more than once. Doesn't touch any existing table.

-- 1. APPLICATIONS: anyone can send one, only approved board members can read them
create table if not exists public.intern_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and position('@' in email) > 1),
  major text check (char_length(major) <= 120),
  first_choice text not null
    check (first_choice in ('president', 'vice-president', 'treasurer', 'secretary', 'social-media-manager', 'social-media-marketer')),
  second_choice text
    check (second_choice in ('president', 'vice-president', 'treasurer', 'secretary', 'social-media-manager', 'social-media-marketer')),
  why text not null check (char_length(btrim(why)) between 1 and 4000),
  status text not null default 'new' check (status in ('new', 'interview', 'picked', 'not-picked')),
  created_at timestamptz not null default now()
);

alter table public.intern_applications enable row level security;

drop policy if exists "intern_applications: anyone can apply" on public.intern_applications;
drop policy if exists "intern_applications: admin read" on public.intern_applications;
drop policy if exists "intern_applications: admin update" on public.intern_applications;
drop policy if exists "intern_applications: admin delete" on public.intern_applications;

create policy "intern_applications: anyone can apply"
  on public.intern_applications for insert to anon, authenticated with check (status = 'new');
create policy "intern_applications: admin read"
  on public.intern_applications for select to authenticated using (public.is_admin());
create policy "intern_applications: admin update"
  on public.intern_applications for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "intern_applications: admin delete"
  on public.intern_applications for delete to authenticated using (public.is_admin());

grant insert on public.intern_applications to anon, authenticated;
grant select, update, delete on public.intern_applications to authenticated;

-- 2. INTERNS: one row per role. Visitors only see a row once the board turns it on.
create table if not exists public.interns (
  role text primary key
    check (role in ('president', 'vice-president', 'treasurer', 'secretary', 'social-media-manager', 'social-media-marketer')),
  first_name text,
  full_name text,
  major text,
  project text,
  linkedin_url text,
  photo_url text,
  is_live boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.interns enable row level security;

drop policy if exists "interns: public read live" on public.interns;
drop policy if exists "interns: admin read" on public.interns;
drop policy if exists "interns: admin write" on public.interns;
drop policy if exists "interns: admin update" on public.interns;

create policy "interns: public read live"
  on public.interns for select using (is_live);
create policy "interns: admin read"
  on public.interns for select to authenticated using (public.is_admin());
create policy "interns: admin write"
  on public.interns for insert to authenticated with check (public.is_admin());
create policy "interns: admin update"
  on public.interns for update to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.interns to anon, authenticated;
grant insert, update on public.interns to authenticated;

insert into public.interns (role) values
  ('president'), ('vice-president'), ('treasurer'),
  ('secretary'), ('social-media-manager'), ('social-media-marketer')
on conflict (role) do nothing;
