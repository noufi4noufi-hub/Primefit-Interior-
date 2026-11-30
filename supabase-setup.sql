-- Run this in Supabase Dashboard > SQL Editor > New query.
-- Create the admin account FIRST in Authentication > Users > Add user.
-- Then replace YOUR_AUTH_USER_UUID below with that user's UUID and run this SQL.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

insert into public.admins (user_id)
values ('a33e10d1-1b77-43e5-885c-b736de1f1bbc')
on conflict (user_id) do nothing;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Other',
  description text default '',
  media_urls jsonb not null default '[]'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.projects enable row level security;

create or replace function public.is_primefit_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_primefit_admin() from public;
grant execute on function public.is_primefit_admin() to authenticated;

drop policy if exists "Anyone can view published projects" on public.projects;
create policy "Anyone can view published projects"
on public.projects for select
to anon, authenticated
using (published = true or public.is_primefit_admin());

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
on public.projects for insert
to authenticated
with check (public.is_primefit_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
on public.projects for update
to authenticated
using (public.is_primefit_admin())
with check (public.is_primefit_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
on public.projects for delete
to authenticated
using (public.is_primefit_admin());

-- Storage: create a PUBLIC bucket named project-media in Storage first.
-- Public means visitors can view media; only your authorized admin can upload/delete.
drop policy if exists "Public can view project media" on storage.objects;
create policy "Public can view project media"
on storage.objects for select
to public
using (bucket_id = 'project-media');

drop policy if exists "Admins can upload project media" on storage.objects;
create policy "Admins can upload project media"
on storage.objects for insert
to authenticated
with check (bucket_id = 'project-media' and public.is_primefit_admin());

drop policy if exists "Admins can update project media" on storage.objects;
create policy "Admins can update project media"
on storage.objects for update
to authenticated
using (bucket_id = 'project-media' and public.is_primefit_admin())
with check (bucket_id = 'project-media' and public.is_primefit_admin());

drop policy if exists "Admins can delete project media" on storage.objects;
create policy "Admins can delete project media"
on storage.objects for delete
to authenticated
using (bucket_id = 'project-media' and public.is_primefit_admin());
