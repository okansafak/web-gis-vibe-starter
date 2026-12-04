-- Ders 7 · Adım 2: profiller, sahiplik ve RLS
-- Tuzaklar: rolü kullanıcı meta verisinden okumak · kullanıcının kendi role sütununu güncelleyebilmesi

-- 1) Profiller
create table if not exists public.profiles (
  id    uuid primary key references auth.users on delete cascade,
  email text,
  role  text not null default 'user' check (role in ('admin', 'user'))
);
alter table public.profiles enable row level security;

create policy "profiles: kendi satırını okur"
  on public.profiles for select to authenticated
  using (id = auth.uid());
-- Kullanıcıya UPDATE politikası verilmez: rolünü değiştiremez. Rolleri yalnızca admin panelden atar.
grant select on public.profiles to authenticated;

-- 2) Yeni kullanıcıda profil satırı
-- SECURITY DEFINER burada bilinçli: auth.users tetikleyicisi profiles'a yazabilmeli.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3) Admin kontrolü
-- SECURITY DEFINER bilinçli: profiles'ın RLS'i içinden tekrar profiles okunurken döngüye girmemek için.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
-- SECURITY DEFINER fonksiyonu anonim kullanıcı çağıramasın (Supabase güvenlik uyarısı 0028).
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 4) locations: sahiplik ve politikalar
alter table public.locations
  add column if not exists owner_id uuid default auth.uid() references auth.users;
alter table public.locations enable row level security;
-- Yazma izni yalnızca giriş yapmış kullanıcıya; hangi satırı yazabileceğini aşağıdaki politikalar belirler.
grant insert, update, delete on public.locations to authenticated;

create policy "locations: herkes okur"
  on public.locations for select using (true);

create policy "locations: giriş yapan kendi kaydını ekler"
  on public.locations for insert to authenticated
  with check (owner_id = auth.uid());

create policy "locations: sahibi günceller"
  on public.locations for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "locations: admin günceller"
  on public.locations for update to authenticated
  using (public.is_admin());

create policy "locations: sahibi siler"
  on public.locations for delete to authenticated
  using (owner_id = auth.uid());

-- 5) events: herkes okur, kimse tarayıcıdan yazamaz
alter table public.events enable row level security;
create policy "events: herkes okur" on public.events for select using (true);

-- Yetkisiz erişim avı (Ders 7, tarayıcı konsolu)
-- 1. Giriş yapmadan:   await supabase.from('locations').update({ name: 'x' }).eq('id', '<başkasının id>')
-- 2. Kendi hesabınla:  await supabase.from('locations').delete().eq('id', '<arkadaşının id>')
-- 3. Kendini admin yap: await supabase.from('profiles').update({ role: 'admin' }).eq('id', '<kendi id>')
-- Beklenen: 1 ve 3 izin hatası (42501, GRANT yok); 2 boş dizi (GRANT var, RLS satırı gizler). Kayıt değişmemeli.
