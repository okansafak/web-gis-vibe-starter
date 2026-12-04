-- Ders 4 · Adım 4: buffer içindeki depremleri PostGIS ile say (Turf sonucuyla karşılaştırma için)
-- geography türü kullanıldığı için mesafe METRE'dir.
create or replace function public.events_within(lon double precision, lat double precision, meters double precision)
returns bigint
language sql stable security invoker set search_path = public, extensions
as $$
  select count(*)
  from public.events
  where ST_DWithin(geom::geography, ST_SetSRID(ST_MakePoint(lon, lat), 4326)::geography, meters);
$$;

grant execute on function public.events_within(double precision, double precision, double precision) to anon, authenticated;

-- Test: select public.events_within(29.03, 40.99, 25000);
