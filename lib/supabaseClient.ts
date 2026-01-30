import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[supabase] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Add them to .env.local.'
  );
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const supabaseDb = {
  customers: () => supabase.from('customers'),
  vehicles: () => supabase.from('vehicles'),
  bookings: () => supabase.from('bookings'),
  invoices: () => supabase.from('invoices'),
  transactions: () => supabase.from('transactions'),
  incidentReports: () => supabase.from('incident_reports'),
  conversations: () => supabase.from('conversations'),
  messages: () => supabase.from('messages'),
  notifications: () => supabase.from('notifications'),
};

export const supabaseAuth = {
  signUp: (email: string, password: string) =>
    supabase.auth.signUp({ email, password }),
  signInWithPassword: (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password }),
  signInWithOAuth: (provider: 'google') =>
    supabase.auth.signInWithOAuth({ provider }),
  signInWithOtp: (phone: string) =>
    supabase.auth.signInWithOtp({ phone }),
  verifyOtp: (phone: string, token: string) =>
    supabase.auth.verifyOtp({ phone, token, type: 'sms' }),
  signOut: () => supabase.auth.signOut(),
  resetPasswordForEmail: (email: string) =>
    supabase.auth.resetPasswordForEmail(email),
  getSession: () => supabase.auth.getSession(),
  onAuthStateChange: (callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) =>
    supabase.auth.onAuthStateChange(callback),
};

export const supabaseStorage = {
  upload: (bucket: string, path: string, file: File, options?: { upsert?: boolean }) =>
    supabase.storage.from(bucket).upload(path, file, options),
  download: (bucket: string, path: string) => supabase.storage.from(bucket).download(path),
  remove: (bucket: string, paths: string[]) => supabase.storage.from(bucket).remove(paths),
  createSignedUrl: (bucket: string, path: string, expiresIn: number) =>
    supabase.storage.from(bucket).createSignedUrl(path, expiresIn),
  getPublicUrl: (bucket: string, path: string) => supabase.storage.from(bucket).getPublicUrl(path),
};
