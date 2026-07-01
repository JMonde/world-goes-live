-- World Activity Layer - Supabase Initial Schema

-- Enable PostGIS
create extension if not exists postgis with schema extensions;

-- Users table (extends auth.users)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  username text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  location geography(point),
  is_verified boolean default false,
  is_creator boolean default false,
  role text default 'user' check (role in ('user', 'creator', 'moderator', 'admin')),
  preferences jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.users enable row level security;

create policy "Users can read own data" on public.users for select using (auth.uid() = id);
create policy "Users can update own data" on public.users for update using (auth.uid() = id);

-- Content items
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  source_type text not null check (source_type in ('youtube','twitch','tiktok','user_photo','user_video','twitter','reddit','flickr')),
  external_id text,
  user_id uuid references public.users(id),
  title text,
  description text,
  media_url text not null,
  thumbnail_url text,
  geolocation geography(point) not null,
  geo_confidence float default 1.0 check (geo_confidence between 0 and 1),
  location_name text,
  timestamp timestamptz not null default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  is_live boolean default false,
  duration_seconds int,
  view_count bigint default 0,
  like_count bigint default 0,
  comment_count bigint default 0,
  mood_score float,
  activity_score float,
  is_approved boolean default false,
  is_hidden boolean default false
);
alter table public.content_items enable row level security;

create policy "Content is publicly readable" on public.content_items for select using (is_approved = true and is_hidden = false);
create policy "Users can insert own content" on public.content_items for insert with check (auth.uid() = user_id);

-- Hotspots
create table public.hotspots (
  id uuid primary key default gen_random_uuid(),
  geo_center geography(point) not null,
  geo_polygon geography(polygon),
  activity_score float default 0,
  media_count int default 0,
  live_stream_count int default 0,
  summary_text text,
  summary_generated_at timestamptz,
  mood_label text,
  trending_hashtags text[] default '{}'::text[],
  representative_thumbnail text,
  updated_at timestamptz default now(),
  expires_at timestamptz
);
alter table public.hotspots enable row level security;
create policy "Hotspots are public" on public.hotspots for select using (true);

-- Hotspot-Content bridge
create table public.hotspot_content (
  hotspot_id uuid references public.hotspots(id) on delete cascade,
  content_id uuid references public.content_items(id) on delete cascade,
  relevance_score float default 1.0,
  primary key (hotspot_id, content_id)
);
alter table public.hotspot_content enable row level security;
create policy "Hotspot content public" on public.hotspot_content for select using (true);

-- Saved locations
create table public.saved_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  geo_point geography(point) not null,
  radius_meters int default 500,
  alert_threshold int default 50,
  created_at timestamptz default now()
);
alter table public.saved_locations enable row level security;
create policy "Users manage own saved locations" on public.saved_locations for all using (auth.uid() = user_id);

-- Moderation queue
create table public.moderation_queue (
  id uuid primary key default gen_random_uuid(),
  content_id uuid references public.content_items(id) on delete cascade,
  status text default 'pending' check (status in ('pending','approved','rejected','flagged')),
  ai_confidence float,
  ai_reason text,
  moderator_id uuid references public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz default now()
);
alter table public.moderation_queue enable row level security;

-- Indexes
create index idx_content_geo on public.content_items using gist(geolocation);
create index idx_content_timestamp on public.content_items(timestamp desc);
create index idx_content_live on public.content_items(is_live) where is_live = true;
create index idx_hotspots_center on public.hotspots using gist(geo_center);
create index idx_hotspots_score on public.hotspots(activity_score desc);
create index idx_hotspots_expires on public.hotspots(expires_at) where expires_at is not null;

-- Nearby hotspots function
create or replace function public.nearby_hotspots(lat float8, lng float8, radius_meters float8)
returns setof public.hotspots
language sql stable
as $$
  select * from public.hotspots
  where st_dwithin(
    geo_center,
    st_setsrid(st_makepoint(lng, lat), 4326)::geography,
    radius_meters
  )
  and (expires_at is null or expires_at > now())
  order by activity_score desc
  limit 20;
$$;
