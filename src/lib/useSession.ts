// Ders 7 · Adım 1–2: oturum takibi ve rol. onAuthStateChange giriş, çıkış ve token yenilemede tetiklenir.
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Rol profiles tablosundan okunur (kullanıcı meta verisinden DEĞİL: onu kullanıcı kendisi değiştirebilir).
  const userId = session?.user.id;
  const [role, setRole] = useState<'admin' | 'user' | null>(null);
  useEffect(() => {
    if (!userId) { setRole(null); return; }
    supabase.from('profiles').select('role').eq('id', userId).maybeSingle()
      .then(({ data }) => setRole((data?.role as 'admin' | 'user' | undefined) ?? 'user'));
  }, [userId]);

  return { session, user: session?.user ?? null, isAdmin: role === 'admin', ready };
}
