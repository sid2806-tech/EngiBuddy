-- ==========================================================
-- EngiBuddy PostgreSQL Schema for Supabase (Hardened RLS)
-- Run this in Supabase SQL Editor to provision tables, triggers, RLS, and private Storage
-- ==========================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  university text not null default 'SPPU',
  college text not null default '',
  branch text not null default 'Computer',
  year text not null default 'SE' check (year in ('FE', 'SE', 'TE', 'BE')),
  semester integer not null default 3 check (semester between 1 and 8),
  contributor_points integer not null default 0,
  study_streak integer not null default 1,
  subscription_tier text not null default 'free' check (subscription_tier in ('free', 'monthly', 'yearly')),
  subscription_expires_at timestamptz,
  email_verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Study Materials
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  university text not null default 'SPPU',
  year text not null check (year in ('FE', 'SE', 'TE', 'BE')),
  branch text not null,
  semester integer not null check (semester between 1 and 8),
  subject text not null,
  subject_code text,
  exam_session text,
  unit text not null,
  material_type text not null check (material_type in (
    'Video Lectures', 'Notes', 'Question Papers', 'Solved Papers', 'Practical Manuals', 'Lab Assignments', 'PPTs', 'Reference PDFs'
  )),
  file_name text not null,
  file_mime text not null,
  file_size integer not null default 0,
  storage_path text not null default '',
  video_url text,
  duration text,
  is_official boolean not null default false,
  uploader_id uuid references public.profiles(id) on delete set null,
  uploader_name text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text,
  downloads integer not null default 0,
  is_premium boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Material Bookmarks & Reports
create table if not exists public.material_bookmarks (
  user_id uuid references public.profiles(id) on delete cascade,
  material_id uuid references public.materials(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('material', 'post', 'comment')),
  target_id text not null,
  reason text not null,
  reporter_id uuid references public.profiles(id) on delete set null,
  reporter_name text not null,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

-- 4. Syllabus Subjects
create table if not exists public.syllabus_subjects (
  id uuid primary key default gen_random_uuid(),
  university text not null default 'SPPU',
  pattern text not null default '2019 Pattern',
  year text not null check (year in ('FE', 'SE', 'TE', 'BE')),
  branch text not null,
  semester integer not null check (semester between 1 and 8),
  code text not null,
  name text not null,
  credits integer not null default 4,
  units jsonb not null default '[]'::jsonb,
  important_topics jsonb not null default '[]'::jsonb,
  pyq_mapping jsonb not null default '[]'::jsonb,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. Courses & Certificates (Internship Hub)
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  instructor text not null,
  duration text not null,
  level text not null check (level in ('Basic', 'Intermediate', 'Advanced')),
  certificate_price_inr integer not null check (certificate_price_inr in (99, 149, 199)),
  description text not null,
  thumbnail_theme text not null default 'blue',
  lessons jsonb not null default '[]'::jsonb,
  projects jsonb not null default '[]'::jsonb,
  quiz jsonb not null default '[]'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.course_progress (
  user_id uuid references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete cascade,
  completed_lessons jsonb not null default '[]'::jsonb,
  completed_projects jsonb not null default '[]'::jsonb,
  quiz_score integer,
  quiz_passed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists public.certificates (
  id text primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  student_name text not null,
  course_id uuid references public.courses(id) on delete cascade,
  course_title text not null,
  course_level text not null,
  issued_at timestamptz not null default now(),
  razorpay_order_id text not null,
  razorpay_payment_id text not null,
  amount_inr integer not null
);

-- 6. Internships
create table if not exists public.internships (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  title text not null,
  skills jsonb not null default '[]'::jsonb,
  duration text not null,
  stipend_type text not null check (stipend_type in ('Paid', 'Unpaid')),
  stipend_amount text,
  work_mode text not null check (work_mode in ('Remote', 'Onsite', 'Hybrid')),
  location text not null,
  deadline date not null,
  description text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.internship_actions (
  user_id uuid references public.profiles(id) on delete cascade,
  internship_id uuid references public.internships(id) on delete cascade,
  saved boolean not null default false,
  applied boolean not null default false,
  applied_at timestamptz,
  primary key (user_id, internship_id)
);

-- 7. Exam Prep (Mock Tests & Attempts)
create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  branch text not null,
  semester integer not null check (semester between 1 and 8),
  subject text not null,
  subject_code text,
  exam_session text,
  unit text not null,
  duration_minutes integer not null default 15,
  questions jsonb not null default '[]'::jsonb,
  is_premium boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  test_id uuid references public.mock_tests(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  user_name text not null,
  branch text not null,
  score integer not null,
  total integer not null,
  accuracy numeric(5,2) not null,
  created_at timestamptz not null default now()
);

-- 8. Community Posts & Comments
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  branch text not null,
  semester integer not null check (semester between 1 and 8),
  category text not null check (category in ('Doubt', 'Project', 'Hackathon', 'Event', 'Discussion')),
  title text not null,
  content text not null,
  likes integer not null default 0,
  liked_by jsonb not null default '[]'::jsonb,
  saved_by jsonb not null default '[]'::jsonb,
  comments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 9. Payments & Advertisements
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  purpose text not null check (purpose in ('certificate', 'subscription_monthly', 'subscription_yearly')),
  reference_id text,
  amount_inr integer not null,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  status text not null default 'created' check (status in ('created', 'paid', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  sponsor text not null,
  cta_text text not null,
  target_url text not null,
  placement text not null default 'dashboard',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ==========================================================
-- Helper Functions & Privilege-Escalation Protection Trigger
-- ==========================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.protect_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow trusted backend service_role / postgres migrations
  if current_setting('role', true) in ('service_role', 'postgres', 'supabase_admin') then
    return new;
  end if;

  -- Prevent users from modifying their own role, points, streak, verification, or subscription
  if not public.is_admin() then
    new.role := old.role;
    new.contributor_points := old.contributor_points;
    new.study_streak := old.study_streak;
    new.subscription_tier := old.subscription_tier;
    new.subscription_expires_at := old.subscription_expires_at;
    new.email_verified := old.email_verified;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileged_fields on public.profiles;
create trigger trg_protect_profile_privileged_fields
  before update on public.profiles
  for each row
  execute function public.protect_profile_privileged_fields();

-- ==========================================================
-- Row Level Security (RLS) on ALL Public Tables
-- ==========================================================
alter table public.profiles enable row level security;
alter table public.materials enable row level security;
alter table public.material_bookmarks enable row level security;
alter table public.reports enable row level security;
alter table public.syllabus_subjects enable row level security;
alter table public.courses enable row level security;
alter table public.course_progress enable row level security;
alter table public.certificates enable row level security;
alter table public.internships enable row level security;
alter table public.internship_actions enable row level security;
alter table public.mock_tests enable row level security;
alter table public.test_attempts enable row level security;
alter table public.community_posts enable row level security;
alter table public.payments enable row level security;
alter table public.advertisements enable row level security;

-- Profiles
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own student profile" on public.profiles;
create policy "Users insert own student profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'student');

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Materials
drop policy if exists "Public read approved materials" on public.materials;
create policy "Public read approved materials"
  on public.materials for select
  using (status = 'approved' or auth.uid() = uploader_id or public.is_admin());

drop policy if exists "Authenticated insert pending materials" on public.materials;
create policy "Authenticated insert pending materials"
  on public.materials for insert
  with check (
    (auth.uid() = uploader_id and status = 'pending' and material_type <> 'Video Lectures')
    or public.is_admin()
  );

drop policy if exists "Admin manage materials" on public.materials;
create policy "Admin manage materials"
  on public.materials for update
  using (public.is_admin());

drop policy if exists "Admin delete materials" on public.materials;
create policy "Admin delete materials"
  on public.materials for delete
  using (public.is_admin());

-- Bookmarks
drop policy if exists "Users manage own bookmarks" on public.material_bookmarks;
create policy "Users manage own bookmarks"
  on public.material_bookmarks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Reports
drop policy if exists "Users submit reports and admins read" on public.reports;
create policy "Users submit reports and admins read"
  on public.reports for insert
  with check (auth.uid() = reporter_id and status = 'open');

drop policy if exists "Admin read and manage reports" on public.reports;
create policy "Admin read and manage reports"
  on public.reports for all
  using (public.is_admin());

-- Syllabus, Courses, Internships, Mock Tests, Ads (Public read, Admin write)
drop policy if exists "Public read syllabus" on public.syllabus_subjects;
create policy "Public read syllabus"
  on public.syllabus_subjects for select using (true);

drop policy if exists "Admin write syllabus" on public.syllabus_subjects;
create policy "Admin write syllabus"
  on public.syllabus_subjects for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read courses" on public.courses;
create policy "Public read courses"
  on public.courses for select using (true);

drop policy if exists "Admin write courses" on public.courses;
create policy "Admin write courses"
  on public.courses for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read internships" on public.internships;
create policy "Public read internships"
  on public.internships for select using (true);

drop policy if exists "Admin write internships" on public.internships;
create policy "Admin write internships"
  on public.internships for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read mock tests" on public.mock_tests;
create policy "Public read mock tests"
  on public.mock_tests for select using (true);

drop policy if exists "Admin write mock tests" on public.mock_tests;
create policy "Admin write mock tests"
  on public.mock_tests for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read active ads" on public.advertisements;
create policy "Public read active ads"
  on public.advertisements for select
  using (active = true or public.is_admin());

drop policy if exists "Admin write ads" on public.advertisements;
create policy "Admin write ads"
  on public.advertisements for all
  using (public.is_admin()) with check (public.is_admin());

-- Course Progress, Internship Actions, Test Attempts (Owner-only + Admin read)
drop policy if exists "Users manage own course progress" on public.course_progress;
create policy "Users manage own course progress"
  on public.course_progress for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own internship actions" on public.internship_actions;
create policy "Users manage own internship actions"
  on public.internship_actions for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

drop policy if exists "Users read and insert own test attempts" on public.test_attempts;
create policy "Users read and insert own test attempts"
  on public.test_attempts for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users insert own test attempts" on public.test_attempts;
create policy "Users insert own test attempts"
  on public.test_attempts for insert
  with check (auth.uid() = user_id);

-- Certificates (Public read by verification page; server/admin insert only)
drop policy if exists "Public read certificates for verification" on public.certificates;
create policy "Public read certificates for verification"
  on public.certificates for select
  using (true);

drop policy if exists "Admin insert certificates" on public.certificates;
create policy "Admin insert certificates"
  on public.certificates for insert
  with check (public.is_admin());

-- Community Posts
drop policy if exists "Public read community posts" on public.community_posts;
create policy "Public read community posts"
  on public.community_posts for select using (true);

drop policy if exists "Authenticated insert community posts" on public.community_posts;
create policy "Authenticated insert community posts"
  on public.community_posts for insert
  with check (auth.uid() = author_id);

drop policy if exists "Author or admin delete community posts" on public.community_posts;
create policy "Author or admin delete community posts"
  on public.community_posts for delete
  using (auth.uid() = author_id or public.is_admin());

-- Payments (Owner read only; mutations exclusively via server service_role)
drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments"
  on public.payments for select
  using (auth.uid() = user_id or public.is_admin());

-- ==========================================================
-- Private Storage Bucket & Object Policies (study-materials)
-- ==========================================================
insert into storage.buckets (id, name, public)
values ('study-materials', 'study-materials', false)
on conflict (id) do update set public = false;

drop policy if exists "Authenticated upload to own folder" on storage.objects;
create policy "Authenticated upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'study-materials'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Read approved or own study files via server" on storage.objects;
create policy "Read approved or own study files via server"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'study-materials'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );
