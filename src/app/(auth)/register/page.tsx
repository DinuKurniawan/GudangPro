import Link from 'next/link';
import { RegisterForm } from '@/components/forms/auth-forms';

export default function RegisterPage() {
  return (
    <div className="rounded-3xl border bg-white p-8 shadow-soft dark:bg-slate-900">
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">Buat akun baru</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Register GudangPro</h1>
        <p className="mt-2 text-sm text-muted-foreground">Akun baru otomatis mendapat role Viewer hingga diubah Super Admin.</p>
      </div>
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Sudah punya akun?{' '}
        <Link className="font-semibold text-blue-600 hover:underline" href="/login">
          Login
        </Link>
      </p>
    </div>
  );
}
