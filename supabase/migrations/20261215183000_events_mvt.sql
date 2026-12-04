-- Ders 5 · Adım 1: depremler için MVT fonksiyonu (zaman alanı t = milisaniye)
-- magnitude numeric MVT'de metin olarak kodlanır; stil sayı beklediği için float8'e çevrilir.
-- event_date veritabanında UTC kalır; t, UTC milisaniyedir (JavaScript Date ile aynı birim).
create or replace function public.events_mvt(z integer, x integer, y integer)
returns bytea
language sql
stable
security invoker
set search_path = public, extensions
as $$
  with bounds as (
    select ST_TileEnvelope(z, x, y) as geom
  ),
  mvtgeom as (
    select e.id::text as id, e.magnitude::float8 as magnitude,
           (extract(epoch from e.event_date) * 1000)::bigint as t,
           ST_AsMVTGeom(ST_Transform(e.geom, 3857), b.geom, 4096, 64, true) as geom
    from public.events e, bounds b
    where e.geom && ST_Transform(b.geom, 4326)
  )
  select ST_AsMVT(mvtgeom.*, 'events', 4096, 'geom') from mvtgeom;
$$;

grant execute on function public.events_mvt(integer, integer, integer) to anon, authenticated;

-- Test: select length(public.events_mvt(7, 74, 47));
