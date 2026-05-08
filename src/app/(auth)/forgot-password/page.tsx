import Link from 'next/link';
import { ForgotPasswordForm } from '@/components/forms/auth-forms';

export default function ForgotPasswordPage() {
  return (
    <div className="rounded-3xl border bg-white p-8 shadow-soft dark:bg-slate-900">
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">Reset akses</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Forgot Password</h1>
        <p className="mt-2 text-sm text-muted-foreground">Masukkan email Anda untuk menerima link reset password.</p>
      </div>
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ingat password?{' '}
        <Link className="font-semibold text-blue-600 hover:underline" href="/login">
          Login
        </Link>
      </p>
    </div>
  );
}
