create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  role text not null default 'visitor' check (role in ('visitor', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  image_url text not null,
  album text not null default '',
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  video_url text not null,
  thumbnail_url text not null default '',
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audio_tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  audio_url text not null,
  display_order integer not null default 0,
  is_primary boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  image_url text,
  video_url text,
  is_active boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null default '',
  signature text not null default '',
  year text not null default '',
  target_date timestamptz,
  publication_date timestamptz,
  background_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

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

alter table public.profiles enable row level security;
alter table public.photos enable row level security;
alter table public.videos enable row level security;
alter table public.audio_tracks enable row level security;
alter table public.gifts enable row level security;
alter table public.settings enable row level security;
alter table public.messages enable row level security;

drop policy if exists "Profiles are visible to themselves" on public.profiles;
create policy "Profiles are visible to themselves" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Published photos are public" on public.photos;
create policy "Published photos are public" on public.photos for select using (is_published = true);
drop policy if exists "Admins manage photos" on public.photos;
create policy "Admins manage photos" on public.photos for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Published videos are public" on public.videos;
create policy "Published videos are public" on public.videos for select using (is_published = true);
drop policy if exists "Admins manage videos" on public.videos;
create policy "Admins manage videos" on public.videos for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Published audio is public" on public.audio_tracks;
create policy "Published audio is public" on public.audio_tracks for select using (is_published = true);
drop policy if exists "Admins manage audio" on public.audio_tracks;
create policy "Admins manage audio" on public.audio_tracks for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Active gifts are public" on public.gifts;
create policy "Active gifts are public" on public.gifts for select using (is_active = true);
drop policy if exists "Admins manage gifts" on public.gifts;
create policy "Admins manage gifts" on public.gifts for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Settings are public" on public.settings;
create policy "Settings are public" on public.settings for select using (true);
drop policy if exists "Admins manage settings" on public.settings;
create policy "Admins manage settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Published messages are public" on public.messages;
create policy "Published messages are public" on public.messages for select using (is_published = true and (publication_date is null or publication_date <= now()));
drop policy if exists "Admins manage messages" on public.messages;
create policy "Admins manage messages" on public.messages for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public) values
  ('christmas-photos', 'christmas-photos', true),
  ('christmas-videos', 'christmas-videos', true),
  ('christmas-audio', 'christmas-audio', true),
  ('christmas-thumbnails', 'christmas-thumbnails', true),
  ('christmas-assets', 'christmas-assets', false)
on conflict (id) do nothing;

drop policy if exists "Admins upload photos" on storage.objects;
create policy "Admins upload photos" on storage.objects for insert to authenticated with check (bucket_id = 'christmas-photos' and public.is_admin());
drop policy if exists "Admins upload videos" on storage.objects;
create policy "Admins upload videos" on storage.objects for insert to authenticated with check (bucket_id = 'christmas-videos' and public.is_admin());
drop policy if exists "Admins upload audio" on storage.objects;
create policy "Admins upload audio" on storage.objects for insert to authenticated with check (bucket_id = 'christmas-audio' and public.is_admin());
drop policy if exists "Admins upload thumbnails" on storage.objects;
create policy "Admins upload thumbnails" on storage.objects for insert to authenticated with check (bucket_id = 'christmas-thumbnails' and public.is_admin());
drop policy if exists "Admins manage assets" on storage.objects;
create policy "Admins manage assets" on storage.objects for all to authenticated using (bucket_id = 'christmas-assets' and public.is_admin()) with check (bucket_id = 'christmas-assets' and public.is_admin());

drop policy if exists "Public read photos" on storage.objects;
create policy "Public read photos" on storage.objects for select to anon, authenticated using (bucket_id = 'christmas-photos');
drop policy if exists "Public read videos" on storage.objects;
create policy "Public read videos" on storage.objects for select to anon, authenticated using (bucket_id = 'christmas-videos');
drop policy if exists "Public read audio" on storage.objects;
create policy "Public read audio" on storage.objects for select to anon, authenticated using (bucket_id = 'christmas-audio');
drop policy if exists "Public read thumbnails" on storage.objects;
create policy "Public read thumbnails" on storage.objects for select to anon, authenticated using (bucket_id = 'christmas-thumbnails');

alter table public.photos add column if not exists visitor_id text;
alter table public.gifts add column if not exists visitor_id text;
alter table public.messages add column if not exists visitor_id text;

create index if not exists photos_visitor_id_idx on public.photos (visitor_id);

create unique index if not exists gifts_one_per_visitor on public.gifts (visitor_id) where visitor_id is not null;
create unique index if not exists messages_one_wish_per_visitor on public.messages (visitor_id) where visitor_id is not null;

drop policy if exists "Visitors can submit photos" on public.photos;
create policy "Visitors can submit photos" on public.photos for insert to anon, authenticated with check (is_published = false and visitor_id is not null and length(trim(title)) > 0 and length(image_url) > 0);

drop policy if exists "Visitors can submit gifts" on public.gifts;
create policy "Visitors can submit gifts" on public.gifts for insert to anon, authenticated with check (is_active = false and visitor_id is not null and length(trim(title)) > 0);

drop policy if exists "Visitors can submit wishes" on public.messages;
create policy "Visitors can submit wishes" on public.messages for insert to anon, authenticated with check (is_published = false and visitor_id is not null and length(trim(title)) > 0);

do $$
declare
  item_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach item_name in array array['photos', 'videos', 'audio_tracks', 'gifts', 'messages', 'settings'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = item_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', item_name);
      end if;
    end loop;
  end if;
end $$;
