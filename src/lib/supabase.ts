// Ders 3 · Tarayıcıdaki tek Supabase istemcisi. Yalnızca anon / publishable anahtar kullanılır.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !anonKey) {
  throw new Error('.env dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY olmalı (.env.example\'a bakın).');
}

export const supabase = createClient(url, anonKey);

// Ders 7: MVT istekleri giriş yapmış kullanıcının token'ıyla gitsin (RLS'in authenticated kuralları geçerli olur).
let accessToken: string | undefined;
supabase.auth.onAuthStateChange((_event, session) => { accessToken = session?.access_token; });
export const getAccessToken = () => accessToken;

export type Location = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  created_at: string;
  owner_id?: string | null; // Ders 7
};
