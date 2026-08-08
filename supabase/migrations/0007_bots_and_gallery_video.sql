-- Bots: a new content type showcasing real bots (Telegram, Discord, etc.)
-- built by the user, following the established Certificates-style pattern.

create table if not exists public.bots (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  platform text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  link_url text not null,
  icon_path text,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists bots_set_updated_at on public.bots;
create trigger bots_set_updated_at
before update on public.bots
for each row execute function public.set_updated_at();

alter table public.bots enable row level security;

drop policy if exists "Public can view published bots" on public.bots;
create policy "Public can view published bots"
on public.bots for select
to anon
using (published = true);

drop policy if exists "Authenticated can view all bots" on public.bots;
create policy "Authenticated can view all bots"
on public.bots for select
to authenticated
using (true);

drop policy if exists "Authenticated can insert bots" on public.bots;
create policy "Authenticated can insert bots"
on public.bots for insert
to authenticated
with check (true);

drop policy if exists "Authenticated can update bots" on public.bots;
create policy "Authenticated can update bots"
on public.bots for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated can delete bots" on public.bots;
create policy "Authenticated can delete bots"
on public.bots for delete
to authenticated
using (true);

-- Gallery: allow items to be an inline-playable YouTube video instead of
-- (or as well as) an image. image_path becomes nullable; video_id is new.
alter table public.gallery_images
  alter column image_path drop not null;

alter table public.gallery_images
  add column if not exists video_id text;

alter table public.gallery_images
  drop constraint if exists gallery_images_has_media;

alter table public.gallery_images
  add constraint gallery_images_has_media
  check (image_path is not null or video_id is not null);
