-- Create jobs table
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  company_slug text,
  title text not null,
  location text,
  job_url text not null,
  description text,
  posted_date date,
  source text, -- greenhouse | lever | html
  remote boolean,
  city text,
  tags text[],
  scraped_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Avoid duplicates by URL (you can change to a composite unique if needed)
create unique index if not exists jobs_job_url_key on public.jobs (job_url);

-- Enable RLS and allow public read (optional; tighten later for production)
alter table public.jobs enable row level security;
do $$
begin
  if not exists (
    select 1 from pg_policies where policyname = 'jobs_public_read'
  ) then
    create policy jobs_public_read
      on public.jobs for select
      using (true);
  end if;
end$$;


-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  NEW.updated_at = now();
  return NEW;
end;
$$ language plpgsql;

drop trigger if exists t_set_updated_at on public.jobs;
create trigger t_set_updated_at
before update on public.jobs
for each row execute function public.set_updated_at();
