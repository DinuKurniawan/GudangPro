import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

const REASON_MESSAGES: Record<string, string> = {
  profile_missing: 'Profil Anda belum tersedia di tabel profiles. Jalankan migration dan seed user, lalu coba login kembali.',
  profile_error: 'Profil tidak bisa dibaca dari Supabase. Periksa tabel profiles dan RLS policy.',
  invalid_role: 'Role akun Anda tidak valid untuk GudangPro.',
  inactive: 'Akun Anda sedang tidak aktif.'
};

export default function UnauthorizedPage({ searchParams }: { searchParams?: { reason?: string } }) {
  const reason = searchParams?.reason;
  const message = reason ? REASON_MESSAGES[reason] ?? 'Role Anda tidak memiliki izin untuk membuka halaman ini.' : 'Role Anda tidak memiliki izin untuk membuka halaman ini.';

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-soft">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-600">Unauthorized</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Akses ditolak</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">{message}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/dashboard">Kembali ke Dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Login Ulang</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
