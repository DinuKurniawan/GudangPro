'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Field } from '@/components/forms/form-field';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { isValidRole } from '@/lib/permissions/roles';
import { getBaseUrl } from '@/lib/utils';
import type { UserRole } from '@/types/database';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput
} from '@/lib/validations/schemas';

const ROLE_REDIRECTS: Record<UserRole, string> = {
  super_admin: '/dashboard',
  admin_gudang: '/dashboard',
  staff_gudang: '/dashboard/barang',
  viewer: '/dashboard/laporan/stok'
};

function resolveRole(profileRole: unknown, metadataRole: unknown): UserRole {
  if (isValidRole(profileRole)) return profileRole;
  if (isValidRole(metadataRole)) return metadataRole;
  return 'staff_gudang';
}

function resolveStatus(profileStatus: unknown, metadataStatus: unknown): 'active' | 'inactive' {
  if (profileStatus === 'active' || profileStatus === 'inactive') return profileStatus;
  if (metadataStatus === 'active' || metadataStatus === 'inactive') return metadataStatus;
  return 'active';
}

type ProfileLookupClient = {
  from: (table: string) => {
    select: (columns: string) => {
      eq: (column: string, value: string) => {
        single: () => Promise<{ data: unknown; error: unknown }>;
      };
    };
  };
};

export function LoginForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  async function onSubmit(values: LoginInput) {
    setIsLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword(values);
    setIsLoading(false);

    if (error) {
      toast.error('Login gagal', { description: 'Email atau password tidak valid.' });
      return;
    }

    const { data: rawProfile } = await (supabase as unknown as ProfileLookupClient)
      .from('profiles')
      .select('role,status')
      .eq('id', data.user.id)
      .single();
    const profile = rawProfile as { role?: unknown; status?: unknown } | null;
    const metadata = data.user.user_metadata as { role?: unknown; status?: unknown } | undefined;
    const role = resolveRole(profile?.role, metadata?.role);
    const status = resolveStatus(profile?.status, metadata?.status);

    if (status === 'inactive') {
      await supabase.auth.signOut();
      toast.error('Akun nonaktif', { description: 'Hubungi Super Admin untuk mengaktifkan akun Anda.' });
      return;
    }

    toast.success('Login berhasil');
    router.push(ROLE_REDIRECTS[role]);
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" placeholder="admin@gudangpro.local" {...form.register('email')} />
      </Field>
      <Field label="Password" error={form.formState.errors.password?.message}>
        <Input type="password" placeholder="••••••••" {...form.register('password')} />
      </Field>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-sm font-medium text-blue-600 hover:underline">
          Lupa password?
        </Link>
      </div>
      <SubmitButton isLoading={isLoading}>Login</SubmitButton>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { nama_lengkap: '', email: '', password: '', confirm_password: '' }
  });

  async function onSubmit(values: RegisterInput) {
    setIsLoading(true);
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { nama_lengkap: values.nama_lengkap },
        emailRedirectTo: `${getBaseUrl()}/dashboard`
      }
    });
    setIsLoading(false);

    if (error) {
      toast.error('Register gagal', { description: error.message });
      return;
    }

    toast.success('Register berhasil', { description: 'Cek email untuk verifikasi jika konfirmasi email aktif.' });
    router.push('/login');
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="Nama Lengkap" error={form.formState.errors.nama_lengkap?.message}>
        <Input placeholder="Nama lengkap" {...form.register('nama_lengkap')} />
      </Field>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" placeholder="nama@email.com" {...form.register('email')} />
      </Field>
      <Field label="Password" error={form.formState.errors.password?.message}>
        <Input type="password" placeholder="Minimal 6 karakter" {...form.register('password')} />
      </Field>
      <Field label="Konfirmasi Password" error={form.formState.errors.confirm_password?.message}>
        <Input type="password" placeholder="Ulangi password" {...form.register('confirm_password')} />
      </Field>
      <SubmitButton isLoading={isLoading}>Register</SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();
  const form = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });

  async function onSubmit(values: ForgotPasswordInput) {
    setIsLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, { redirectTo: `${getBaseUrl()}/reset-password` });
    setIsLoading(false);

    if (error) {
      toast.error('Gagal mengirim email reset', { description: error.message });
      return;
    }

    toast.success('Email reset dikirim', { description: 'Silakan cek inbox email Anda.' });
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="Email" error={form.formState.errors.email?.message}>
        <Input type="email" placeholder="nama@email.com" {...form.register('email')} />
      </Field>
      <SubmitButton isLoading={isLoading}>Kirim Link Reset</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();
  const form = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: '', confirm_password: '' } });

  async function onSubmit(values: ResetPasswordInput) {
    setIsLoading(true);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    setIsLoading(false);

    if (error) {
      toast.error('Reset password gagal', { description: error.message });
      return;
    }

    toast.success('Password berhasil diperbarui');
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <Field label="Password Baru" error={form.formState.errors.password?.message}>
        <Input type="password" placeholder="Password baru" {...form.register('password')} />
      </Field>
      <Field label="Konfirmasi Password" error={form.formState.errors.confirm_password?.message}>
        <Input type="password" placeholder="Ulangi password baru" {...form.register('confirm_password')} />
      </Field>
      <div className="flex gap-3">
        <SubmitButton isLoading={isLoading}>Update Password</SubmitButton>
        <Button type="button" variant="outline" onClick={() => router.push('/login')}>
          Login
        </Button>
      </div>
    </form>
  );
}
