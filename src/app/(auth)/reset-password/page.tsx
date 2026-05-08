import { ResetPasswordForm } from '@/components/forms/auth-forms';

export default function ResetPasswordPage() {
  return (
    <div className="rounded-3xl border bg-white p-8 shadow-soft dark:bg-slate-900">
      <div className="mb-8">
        <p className="text-sm font-semibold text-blue-600">Password baru</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Reset Password</h1>
        <p className="mt-2 text-sm text-muted-foreground">Buat password baru yang aman untuk akun Anda.</p>
      </div>
      <ResetPasswordForm />
    </div>
  );
}
