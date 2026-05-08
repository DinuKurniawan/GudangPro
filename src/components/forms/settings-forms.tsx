'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { updateAppSettings, updatePassword, updateProfile, updateUserManagement } from '@/app/dashboard/actions';
import { Field, FormGrid } from '@/components/forms/form-field';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ROLE_OPTIONS } from '@/lib/constants/roles';
import { appSettingsSchema, profileSchema, resetPasswordSchema, userManagementSchema, type AppSettingsInput, type ProfileInput, type ResetPasswordInput } from '@/lib/validations/schemas';
import type { AppSetting, Profile } from '@/types/database';

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { nama_lengkap: profile.nama_lengkap ?? '', avatar_url: profile.avatar_url ?? '' } });

  async function onSubmit(values: ProfileInput) {
    setLoading(true);
    const result = await updateProfile(values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal update profil', { description: result.message });
    toast.success(result.message);
    router.refresh();
  }

  return (
    <Card><CardHeader><CardTitle>Profil Pengguna</CardTitle></CardHeader><CardContent>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Nama Lengkap" error={form.formState.errors.nama_lengkap?.message}><Input {...form.register('nama_lengkap')} /></Field>
          <Field label="Avatar URL" error={form.formState.errors.avatar_url?.message}><Input {...form.register('avatar_url')} /></Field>
        </FormGrid>
        <SubmitButton isLoading={loading}>Update Profil</SubmitButton>
      </form>
    </CardContent></Card>
  );
}

export function PasswordForm() {
  const [loading, setLoading] = useState(false);
  const form = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: '', confirm_password: '' } });

  async function onSubmit(values: ResetPasswordInput) {
    setLoading(true);
    const result = await updatePassword(values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal update password', { description: result.message });
    toast.success(result.message);
    form.reset();
  }

  return (
    <Card><CardHeader><CardTitle>Update Password</CardTitle></CardHeader><CardContent>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Password Baru" error={form.formState.errors.password?.message}><Input type="password" {...form.register('password')} /></Field>
          <Field label="Konfirmasi Password" error={form.formState.errors.confirm_password?.message}><Input type="password" {...form.register('confirm_password')} /></Field>
        </FormGrid>
        <SubmitButton isLoading={loading}>Update Password</SubmitButton>
      </form>
    </CardContent></Card>
  );
}

export function AppSettingsForm({ settings }: { settings: AppSetting | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm<AppSettingsInput>({
    resolver: zodResolver(appSettingsSchema),
    defaultValues: {
      nama_aplikasi: settings?.nama_aplikasi ?? 'GudangPro',
      nama_perusahaan: settings?.nama_perusahaan ?? '',
      logo_url: settings?.logo_url ?? '',
      alamat: settings?.alamat ?? '',
      email: settings?.email ?? '',
      telepon: settings?.telepon ?? ''
    }
  });

  async function onSubmit(values: AppSettingsInput) {
    setLoading(true);
    const result = await updateAppSettings(settings?.id ?? null, values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal update pengaturan', { description: result.message });
    toast.success(result.message);
    router.refresh();
  }

  return (
    <Card><CardHeader><CardTitle>Pengaturan Aplikasi</CardTitle></CardHeader><CardContent>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Nama Aplikasi" error={form.formState.errors.nama_aplikasi?.message}><Input {...form.register('nama_aplikasi')} /></Field>
          <Field label="Nama Perusahaan" error={form.formState.errors.nama_perusahaan?.message}><Input {...form.register('nama_perusahaan')} /></Field>
          <Field label="Logo URL" error={form.formState.errors.logo_url?.message}><Input {...form.register('logo_url')} /></Field>
          <Field label="Email" error={form.formState.errors.email?.message}><Input type="email" {...form.register('email')} /></Field>
          <Field label="Telepon" error={form.formState.errors.telepon?.message}><Input {...form.register('telepon')} /></Field>
        </FormGrid>
        <Field label="Alamat" error={form.formState.errors.alamat?.message}><Textarea {...form.register('alamat')} /></Field>
        <SubmitButton isLoading={loading}>Simpan Pengaturan</SubmitButton>
      </form>
    </CardContent></Card>
  );
}

export function UserManagementForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm({ resolver: zodResolver(userManagementSchema), defaultValues: { role: profile.role, status: profile.status } });

  async function onSubmit(values: unknown) {
    setLoading(true);
    const result = await updateUserManagement(profile.id, values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal update user', { description: result.message });
    toast.success(result.message);
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-2 sm:flex-row" onSubmit={form.handleSubmit(onSubmit)}>
      <Select {...form.register('role')} className="w-full sm:w-44">
        {ROLE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </Select>
      <Select {...form.register('status')} className="w-full sm:w-32">
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </Select>
      <Button type="submit" size="sm" disabled={loading}>{loading ? '...' : 'Update'}</Button>
    </form>
  );
}
