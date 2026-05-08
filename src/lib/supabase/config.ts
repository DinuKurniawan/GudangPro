export function getSupabaseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!url) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL belum diatur.');
  }

  const normalizedUrl = url.trim().replace(/\/+$/, '');

  if (/\/rest\/v1$/i.test(normalizedUrl)) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL tidak boleh berisi /rest/v1. Gunakan https://PROJECT_REF.supabase.co');
  }

  return normalizedUrl;
}

export function getSupabaseAnonKey() {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY belum diatur.');
  }

  return anonKey;
}
