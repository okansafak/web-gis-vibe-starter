// Ders 3 · Tarayıcıdaki tek Supabase istemcisi. Yalnızca anon / publishable anahtar kullanılır.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!url || !anonKey) {
  throw new Error('.env dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY olmalı (.env.example\'a bakın).');
}

export const supabase = createClient(url, anonKey);

export type Location = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  created_at: string;
};
