import { createClient, SupabaseClient } from '@supabase/supabase-js';

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return Boolean(
    url &&
    key &&
    !url.includes('your-supabase') &&
    !url.includes('your_supabase') &&
    url.startsWith('https://')
  );
}

// Server client for backend API routes (service role / bypass RLS if configured)
let cachedServerClient: SupabaseClient | null = null;
let lastUsedUrl = '';
let lastUsedKey = '';

export function getSupabaseServerClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';

  if (!url || !key || !url.startsWith('https://')) {
    return null;
  }

  // Reuse client if credentials haven't changed
  if (cachedServerClient && lastUsedUrl === url && lastUsedKey === key) {
    return cachedServerClient;
  }

  try {
    cachedServerClient = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    lastUsedUrl = url;
    lastUsedKey = key;
    return cachedServerClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}
