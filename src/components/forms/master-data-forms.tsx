'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createCategory, createCustomer, createSupplier, updateCategory, updateCustomer, updateSupplier } from '@/app/dashboard/actions';
import { Field, FormGrid } from '@/components/forms/form-field';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { categorySchema, customerSchema, supplierSchema, type CategoryInput, type CustomerInput, type SupplierInput } from '@/lib/validations/schemas';
import type { Category, Customer, Supplier } from '@/types/database';

export function CategoryForm({ initial }: { initial?: Category }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm<CategoryInput>({ resolver: zodResolver(categorySchema), defaultValues: { nama_kategori: initial?.nama_kategori ?? '', deskripsi: initial?.deskripsi ?? '' } });

  async function onSubmit(values: CategoryInput) {
    setLoading(true);
    const result = initial ? await updateCategory(initial.id, values) : await createCategory(values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal menyimpan kategori', { description: result.message });
    toast.success(result.message);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader><CardTitle>{initial ? 'Edit Kategori' : 'Tambah Kategori'}</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <Field label="Nama Kategori" error={form.formState.errors.nama_kategori?.message}><Input {...form.register('nama_kategori')} /></Field>
          <Field label="Deskripsi" error={form.formState.errors.deskripsi?.message}><Textarea {...form.register('deskripsi')} /></Field>
          <FormActions loading={loading} />
        </form>
      </CardContent>
    </Card>
  );
}

export function SupplierForm({ initial }: { initial?: Supplier }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm<SupplierInput>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      nama_supplier: initial?.nama_supplier ?? '',
      nama_kontak: initial?.nama_kontak ?? '',
      email: initial?.email ?? '',
      telepon: initial?.telepon ?? '',
      alamat: initial?.alamat ?? '',
      catatan: initial?.catatan ?? ''
    }
  });

  async function onSubmit(values: SupplierInput) {
    setLoading(true);
    const result = initial ? await updateSupplier(initial.id, values) : await createSupplier(values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal menyimpan supplier', { description: result.message });
    toast.success(result.message);
    router.refresh();
  }

  return (
    <MasterCard title={initial ? 'Edit Supplier' : 'Tambah Supplier'}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Nama Supplier" error={form.formState.errors.nama_supplier?.message}><Input {...form.register('nama_supplier')} /></Field>
          <Field label="Nama Kontak" error={form.formState.errors.nama_kontak?.message}><Input {...form.register('nama_kontak')} /></Field>
          <Field label="Email" error={form.formState.errors.email?.message}><Input type="email" {...form.register('email')} /></Field>
          <Field label="Telepon" error={form.formState.errors.telepon?.message}><Input {...form.register('telepon')} /></Field>
        </FormGrid>
        <Field label="Alamat" error={form.formState.errors.alamat?.message}><Textarea {...form.register('alamat')} /></Field>
        <Field label="Catatan" error={form.formState.errors.catatan?.message}><Textarea {...form.register('catatan')} /></Field>
        <FormActions loading={loading} />
      </form>
    </MasterCard>
  );
}

export function CustomerForm({ initial }: { initial?: Customer }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const form = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      nama_customer: initial?.nama_customer ?? '',
      email: initial?.email ?? '',
      telepon: initial?.telepon ?? '',
      alamat: initial?.alamat ?? '',
      catatan: initial?.catatan ?? ''
    }
  });

  async function onSubmit(values: CustomerInput) {
    setLoading(true);
    const result = initial ? await updateCustomer(initial.id, values) : await createCustomer(values);
    setLoading(false);
    if (!result.ok) return toast.error('Gagal menyimpan customer', { description: result.message });
    toast.success(result.message);
    router.refresh();
  }

  return (
    <MasterCard title={initial ? 'Edit Customer' : 'Tambah Customer'}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Nama Customer" error={form.formState.errors.nama_customer?.message}><Input {...form.register('nama_customer')} /></Field>
          <Field label="Email" error={form.formState.errors.email?.message}><Input type="email" {...form.register('email')} /></Field>
          <Field label="Telepon" error={form.formState.errors.telepon?.message}><Input {...form.register('telepon')} /></Field>
        </FormGrid>
        <Field label="Alamat" error={form.formState.errors.alamat?.message}><Textarea {...form.register('alamat')} /></Field>
        <Field label="Catatan" error={form.formState.errors.catatan?.message}><Textarea {...form.register('catatan')} /></Field>
        <FormActions loading={loading} />
      </form>
    </MasterCard>
  );
}

function MasterCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent>{children}</CardContent></Card>;
}

function FormActions({ loading }: { loading: boolean }) {
  return <div className="flex flex-wrap gap-3"><SubmitButton isLoading={loading}>Simpan</SubmitButton><Button type="reset" variant="outline">Reset</Button></div>;
}
