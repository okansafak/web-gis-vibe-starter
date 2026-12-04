-- Ders 2 · Adım 3: yeşil alanlar için MVT fonksiyonu
-- Yeşil alanlar
create or replace function public.locations_mvt(z integer, x integer, y integer)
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
    select l.id::text as id, l.name, l.category,
           ST_AsMVTGeom(ST_Transform(l.geom, 3857), b.geom, 4096, 64, true) as geom
    from public.locations l, bounds b
    where l.geom && ST_Transform(b.geom, 4326)
  )
  select ST_AsMVT(mvtgeom.*, 'locations', 4096, 'geom') from mvtgeom;
$$;

-- Not: id uuid olduğu için ST_AsMVT'nin feature id parametresi (yalnızca tam sayı) kullanılmaz.
-- MapLibre kaynağında promoteId: 'id' verilerek feature-state yine çalışır.

grant execute on function public.locations_mvt(integer, integer, integer) to anon, authenticated;

-- Test: select length(public.locations_mvt(13, 4756, 3071));
