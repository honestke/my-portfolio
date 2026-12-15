-- Services: what the company offers (editable from the dashboard).
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text not null default 'code',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists services_set_updated_at on public.services;
create trigger services_set_updated_at
before update on public.services
for each row execute function public.set_updated_at();

alter table public.services enable row level security;

drop policy if exists "Public can view published services" on public.services;
create policy "Public can view published services"
on public.services for select
to anon
using (published = true);

drop policy if exists "Authenticated can view all services" on public.services;
create policy "Authenticated can view all services"
on public.services for select
to authenticated
using (true);

drop policy if exists "Authenticated can insert services" on public.services;
create policy "Authenticated can insert services"
on public.services for insert
to authenticated
with check (true);

drop policy if exists "Authenticated can update services" on public.services;
create policy "Authenticated can update services"
on public.services for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated can delete services" on public.services;
create policy "Authenticated can delete services"
on public.services for delete
to authenticated
using (true);

-- Academic access: visitors request a code, the admin approves it from the
-- dashboard (which generates the code), and the visitor enters it to unlock
-- the /academic area.
create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  reason text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'revoked')),
  code text unique,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists access_requests_set_updated_at on public.access_requests;
create trigger access_requests_set_updated_at
before update on public.access_requests
for each row execute function public.set_updated_at();

alter table public.access_requests enable row level security;

-- Anyone can submit a request, but only as a pending request with no code.
drop policy if exists "Anyone can request access" on public.access_requests;
create policy "Anyone can request access"
on public.access_requests for insert
to anon, authenticated
with check (status = 'pending' and code is null and expires_at is null);

drop policy if exists "Authenticated can view access requests" on public.access_requests;
create policy "Authenticated can view access requests"
on public.access_requests for select
to authenticated
using (true);

drop policy if exists "Authenticated can update access requests" on public.access_requests;
create policy "Authenticated can update access requests"
on public.access_requests for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated can delete access requests" on public.access_requests;
create policy "Authenticated can delete access requests"
on public.access_requests for delete
to authenticated
using (true);

-- Codes are never readable by visitors. They can only ask "is this code valid?".
create or replace function public.verify_access_code(p_code text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.access_requests
    where status = 'approved'
      and code = upper(trim(p_code))
      and (expires_at is null or expires_at > now())
  );
$$;

revoke all on function public.verify_access_code(text) from public;
grant execute on function public.verify_access_code(text) to anon, authenticated;
