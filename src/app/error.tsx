'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="id">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 dark:bg-slate-950">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-600 text-white shadow-soft">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Terjadi kesalahan</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-400">Sistem tidak dapat memproses permintaan. Coba ulangi beberapa saat lagi.</p>
            <Button className="mt-8" onClick={reset}>
              Coba Lagi
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
