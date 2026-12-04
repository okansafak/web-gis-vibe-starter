// Ders 7 · Adım 1: e-posta ve şifreyle kayıt, giriş ve çıkış.
import { useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export default function AuthPanel({ user }: { user: User | null }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent, mode: 'signin' | 'signup') => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const { data, error } = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (error) { setMessage(error.message); return; }
    if (mode === 'signup' && !data.session) { setMessage('Kayıt alındı. E-postanızdaki bağlantıyla hesabı doğrulayın.'); return; }
    setPassword('');
    setOpen(false);
  };

  if (user) {
    return (
      <div className="pointer-events-auto flex items-center gap-2 rounded-lg bg-white/95 px-3 py-1.5 text-xs shadow-md">
        <span className="max-w-40 truncate text-gray-700" title={user.email}>{user.email}</span>
        <button onClick={() => supabase.auth.signOut()} className="text-sky-700 hover:underline">Çıkış</button>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto rounded-lg bg-white/95 text-xs shadow-md">
      <button onClick={() => setOpen((o) => !o)} className="px-3 py-1.5 font-medium text-sky-700" aria-expanded={open}>
        Giriş yap / Kayıt ol
      </button>
      {open && (
        <form onSubmit={(e) => submit(e, 'signin')} className="w-64 space-y-2 border-t border-gray-200 p-3">
          <input type="email" required autoComplete="email" placeholder="E-posta" value={email}
            onChange={(e) => setEmail(e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1" />
          <input type="password" required minLength={6} autoComplete="current-password" placeholder="Şifre (en az 6 karakter)" value={password}
            onChange={(e) => setPassword(e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1" />
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="flex-1 rounded bg-sky-600 px-2 py-1 font-medium text-white hover:bg-sky-700 disabled:opacity-50">Giriş</button>
            <button type="button" disabled={busy} onClick={(e) => submit(e, 'signup')} className="flex-1 rounded border border-gray-300 px-2 py-1 hover:bg-gray-50 disabled:opacity-50">Kayıt ol</button>
          </div>
          {message && <p className="text-red-600">{message}</p>}
        </form>
      )}
    </div>
  );
}
