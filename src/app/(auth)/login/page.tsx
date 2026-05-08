import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '@/components/forms/auth-forms';

export default function LoginPage() {
  return (
    <div className="rounded-3xl border bg-white p-8 shadow-soft dark:bg-slate-900">
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">Selamat datang kembali</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Login ke GudangPro</h1>
        <p className="mt-2 text-sm text-muted-foreground">Masuk untuk mengelola operasional gudang Anda.</p>
      </div>
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />}>
        <LoginForm />
      </Suspense>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Belum punya akun?{' '}
        <Link className="font-semibold text-blue-600 hover:underline" href="/register">
          Register
        </Link>
      </p>
    </div>
  );
}
