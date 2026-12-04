-- Ders 2 · Adım 1: PostGIS, tablolar, indeksler ve okuma izni

create extension if not exists postgis with schema extensions;

create table if not exists public.locations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  category    text,
  description text,
  created_at  timestamptz not null default now(),
  geom        geometry(Point, 4326) not null
);

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text,
  category    text,
  magnitude   numeric,
  event_date  timestamptz not null,   -- her zaman UTC
  description text,
  geom        geometry(Point, 4326) not null
);

create index if not exists locations_geom_idx on public.locations using gist (geom);
create index if not exists events_geom_idx    on public.events    using gist (geom);
create index if not exists events_date_idx    on public.events (event_date);

-- API erişimi: Supabase'in yeni projelerinde public şemasındaki tablolar Data API'ye kendiliğinden açılmaz.
-- İzin verilmezse istekler 42501 "permission denied" döner. Ders 2'de yalnızca okuma izni verilir;
-- yazma izinleri Ders 7'de RLS ile birlikte eklenir.
grant select on public.locations, public.events to anon, authenticated;

-- Kontrol (salt okunur)
-- select count(*), ST_SRID(geom) from public.locations group by 2;
