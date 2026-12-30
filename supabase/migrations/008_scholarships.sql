-- 008: Scholarships that take care of themselves. Safe to run more than once.
-- Adds columns to scholarships, one table for what the weekly check finds, and a starter list.

alter table public.scholarships
  add column if not exists opens date,
  add column if not exists repeats_yearly boolean not null default false,
  add column if not exists eligibility text,
  add column if not exists tags text[] not null default '{}';

-- What the weekly check read on each scholarship's own website. Only the board sees it.
create table if not exists public.scholarship_checks (
  scholarship_id uuid primary key references public.scholarships(id) on delete cascade,
  checked_at timestamptz not null default now(),
  ok boolean not null default true,
  found_opens date,
  found_deadline date,
  snippet text,
  ignored boolean not null default false
);
alter table public.scholarship_checks enable row level security;
drop policy if exists "scholarship_checks: admin read" on public.scholarship_checks;
drop policy if exists "scholarship_checks: admin update" on public.scholarship_checks;
create policy "scholarship_checks: admin read"
  on public.scholarship_checks for select to authenticated using (public.is_admin());
create policy "scholarship_checks: admin update"
  on public.scholarship_checks for update to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, update on public.scholarship_checks to authenticated;

-- Starter list, from each program's official page (December 2026). Where only last
-- year's dates were posted, those are stored and the site shows them as "around".
insert into public.scholarships (title, amount, opens, deadline, repeats_yearly, link, description, eligibility, tags)
select v.title, v.amount, v.opens::date, v.deadline::date, v.repeats, v.link, v.description, v.eligibility, v.tags
from (values
  ('HSF Scholar Program', '$500 to $5,000', '2027-01-05', '2027-02-15', true, 'https://www.hsf.net/scholarship',
   'The Hispanic Scholarship Fund''s big yearly award. Being picked also gets you mentors, career help and conferences.',
   '2.5 GPA in college. Going full-time to a four-year school next fall. U.S. citizen, permanent resident or DACA. FAFSA required.',
   array['hispanic','transfer','any-major']),
  ('ScholarSHPE', 'Varies', '2026-02-02', '2026-02-16', true, 'https://shpe.org/engage/programs/scholarshpe/',
   'SHPE National''s own scholarships. One application covers a whole set of them, and the window is only about two weeks.',
   'Active SHPE member, 2.5 GPA, declared STEM major, full-time at a two- or four-year school. SHPE-funded awards don''t require citizenship.',
   array['shpe','stem','hispanic','transfer']),
  ('LACCD Foundation scholarships', 'Up to $5,000', null, null, true, 'https://foundation4lacolleges.scholarships.ngwebsolutions.com/Scholarships/Search',
   'One site with scholarships for students at all nine LA community colleges. Log in with your LACCD account to see the ones you match.',
   'Enrolled at an LACCD college. Each one has its own rules, so look for the ones that list Mission or all campuses.',
   array['lamc','any-major']),
  ('Cárdenas Family Foundation Scholarship', 'Amount on their site', null, '2026-03-13', true, 'https://andrsymaracrdenasfamilyfoundation.submittable.com/submit',
   'A local one for the northeast San Fernando Valley. You can apply again every year you''re in college.',
   'Full-time at LA Mission College, or a recent grad of one of their listed local high schools. FAFSA required. AB 540 students can apply.',
   array['lamc','any-major']),
  ('Cal Grant for transfer students', 'Varies by school', null, '2027-03-02', true, 'https://www.csac.ca.gov/cal-grants',
   'Free money from the state that you don''t pay back. File your FAFSA or California Dream Act Application by March 2. Staying at a community college? You get a second chance on September 2.',
   'California resident going from a community college to a four-year with no gap. 2.4 GPA and under 28 for the transfer award.',
   array['transfer','any-major']),
  ('Western Digital STEM Scholarship', '$5,000', null, '2026-04-01', true, 'https://scholarshipamerica.org/scholarship/westerndigital-stem/',
   'Made for community college students who are about to transfer. They give out 50 or more.',
   'Full-time at a community college and transferring next year in engineering, computer science, math or science. 2.7 GPA and financial need.',
   array['transfer','stem']),
  ('Great Minds in STEM Scholarship', 'Amount on their site', null, '2026-05-08', true, 'https://gmis-scholars.org',
   'One application gets you looked at for a bunch of sponsor scholarships.',
   '3.0 GPA, full-time in the fall in a STEM or health program. Community college students can apply.',
   array['stem','hispanic']),
  ('Cooke Undergraduate Transfer Scholarship', 'Up to $55,000 a year', '2026-08-19', '2026-12-09', true, 'https://www.jkcf.org/our-scholarships/undergraduate-transfer-scholarship/',
   'The biggest one out there for community college transfers. It''s competitive, so start over the summer.',
   'Community college student transferring to a four-year next fall, with strong grades and financial need. Apply through the Common App for Transfer.',
   array['transfer','any-major']),
  ('TELACU College Success Program', 'Amount on their site', null, null, true, 'https://telacu.com/telacu-education-foundation/college-success-program/apply/',
   'An East LA program with money plus workshops, advising and mentors. The application usually comes out in January or February, so check their page.',
   'First in your family to go to college, low-income, 2.5 GPA, full-time, from an eligible area like the city of Los Angeles. STEM and business get priority.',
   array['hispanic','stem'])
) as v(title, amount, opens, deadline, repeats, link, description, eligibility, tags)
where not exists (select 1 from public.scholarships s where s.title = v.title);
