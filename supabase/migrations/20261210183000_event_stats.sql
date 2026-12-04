-- Ders 4 · Adım 1: deprem istatistikleri (yalnızca okur, hiçbir tabloyu değiştirmez)

-- KPI kartları: toplam, en büyük büyüklük, son 30 gün
create or replace function public.event_stats(min_mag numeric default 0)
returns table (toplam bigint, en_buyuk numeric, son_30_gun bigint)
language sql stable security invoker set search_path = public
as $$
  select count(*),
         max(magnitude),
         count(*) filter (where event_date > now() - interval '30 days')
  from public.events
  where magnitude >= min_mag;
$$;

-- Grafik: aylara göre deprem sayısı (sayma veritabanında yapılır)
create or replace function public.events_by_month(min_mag numeric default 0)
returns table (ay date, sayi bigint)
language sql stable security invoker set search_path = public
as $$
  select date_trunc('month', event_date)::date, count(*)
  from public.events
  where magnitude >= min_mag
  group by 1 order by 1;
$$;

grant execute on function public.event_stats(numeric), public.events_by_month(numeric) to anon, authenticated;

-- Test: select * from public.event_stats(2.5);
--       select * from public.events_by_month(4) limit 3;
