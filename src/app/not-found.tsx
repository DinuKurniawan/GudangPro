import Link from 'next/link';
import { Boxes } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-soft">
          <Boxes className="h-8 w-8" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">Halaman yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
        <Button asChild className="mt-8">
          <Link href="/dashboard">Kembali ke Dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
