-- 007: Members page, past boards and alumni. Safe to run more than once.
-- Only change to an existing table: board_members gets one new column (field).

-- 1. REQUESTS: "Add me" sign-ups waiting for the board. Private, because they have emails.
create table if not exists public.directory_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(btrim(full_name)) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200 and position('@' in email) > 1),
  kind text not null check (kind in ('member', 'past-board', 'alumni')),
  field text not null
    check (field in ('civil', 'mechanical', 'electrical', 'computer', 'chemical', 'aerospace', 'biomedical', 'environmental', 'industrial', 'other')),
  other_major text check (char_length(other_major) <= 80),
  role text check (char_length(role) <= 80),
  years text check (char_length(years) <= 40),
  now_at text check (char_length(now_at) <= 120),
  linkedin_url text check (char_length(linkedin_url) <= 300),
  photo text check (photo like 'data:image/jpeg;base64,%' and char_length(photo) <= 700000),
  status text not null default 'pending' check (status in ('pending', 'approved')),
  created_at timestamptz not null default now()
);

alter table public.directory_requests enable row level security;

drop policy if exists "directory_requests: anyone can ask" on public.directory_requests;
drop policy if exists "directory_requests: admin read" on public.directory_requests;
drop policy if exists "directory_requests: admin update" on public.directory_requests;
drop policy if exists "directory_requests: admin delete" on public.directory_requests;

create policy "directory_requests: anyone can ask"
  on public.directory_requests for insert to anon, authenticated with check (status = 'pending');
create policy "directory_requests: admin read"
  on public.directory_requests for select to authenticated using (public.is_admin());
create policy "directory_requests: admin update"
  on public.directory_requests for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "directory_requests: admin delete"
  on public.directory_requests for delete to authenticated using (public.is_admin());

grant insert on public.directory_requests to anon, authenticated;
grant select, update, delete on public.directory_requests to authenticated;

-- 2. PEOPLE: everybody the board approved. Public, so no emails in here.
create table if not exists public.directory_people (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique references public.directory_requests(id) on delete set null,
  full_name text not null,
  kind text not null check (kind in ('member', 'past-board', 'alumni')),
  field text not null
    check (field in ('civil', 'mechanical', 'electrical', 'computer', 'chemical', 'aerospace', 'biomedical', 'environmental', 'industrial', 'other')),
  other_major text,
  role text,
  years text,
  now_at text,
  bio text,
  linkedin_url text,
  photo_url text,
  created_at timestamptz not null default now()
);

alter table public.directory_people enable row level security;

drop policy if exists "directory_people: public read" on public.directory_people;
drop policy if exists "directory_people: admin write" on public.directory_people;
drop policy if exists "directory_people: admin update" on public.directory_people;
drop policy if exists "directory_people: admin delete" on public.directory_people;

create policy "directory_people: public read"
  on public.directory_people for select using (true);
create policy "directory_people: admin write"
  on public.directory_people for insert to authenticated with check (public.is_admin());
create policy "directory_people: admin update"
  on public.directory_people for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "directory_people: admin delete"
  on public.directory_people for delete to authenticated using (public.is_admin());

grant select on public.directory_people to anon, authenticated;
grant insert, update, delete on public.directory_people to authenticated;

-- 3. BOARD: which major each officer is, so they show up under it
alter table public.board_members add column if not exists field text
  check (field in ('civil', 'mechanical', 'electrical', 'computer', 'chemical', 'aerospace', 'biomedical', 'environmental', 'industrial', 'other'));

update public.board_members b set field = v.field
from (values
  ('Alberto Villasana', 'civil'), ('Yoltic Reyes', 'mechanical'), ('Marvyn Arora', 'aerospace'),
  ('Alberto Lopez', 'mechanical'), ('Vanessa Leon', 'electrical'), ('Ryan Martinez', 'mechanical')
) as v(full_name, field)
where b.full_name = v.full_name and b.field is null;

-- 4. The 2025-26 board, so far
insert into public.directory_people (full_name, kind, field, role, years, bio, photo_url)
select 'Vincent Esparza', 'past-board', 'electrical', 'President', '2025–26',
  'Vincent restarted SHPE at Mission College as its president. Because of his work, engineering students here have a home for mentorship, community and a real path into the field.',
  (select founder_image_url from public.site_settings where id = 1)
where not exists (select 1 from public.directory_people where full_name = 'Vincent Esparza');

insert into public.directory_people (full_name, kind, field, role, years, bio, linkedin_url, photo_url)
select 'Alberto Villasana', 'past-board', 'civil', 'Treasurer', '2025–26',
  'Alberto was treasurer before he became president. He is still here, running the chapter this year.',
  'https://www.linkedin.com/in/aovilla',
  (select headshot_url from public.board_members where full_name = 'Alberto Villasana' limit 1)
where not exists (select 1 from public.directory_people where full_name = 'Alberto Villasana');
