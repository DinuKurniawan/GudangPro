'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createProduct, updateProduct } from '@/app/dashboard/actions';
import { Field, FormGrid } from '@/components/forms/form-field';
import { ImageUploadField } from '@/components/forms/image-upload-field';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { productSchema, type ProductInput } from '@/lib/validations/schemas';
import type { Category, ProductWithRelations, Supplier } from '@/types/database';

export function ProductForm({ categories, suppliers, initial }: { categories: Category[]; suppliers: Supplier[]; initial?: ProductWithRelations }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      kode_barang: initial?.kode_barang ?? '',
      nama_barang: initial?.nama_barang ?? '',
      kategori_id: initial?.kategori_id ?? '',
      supplier_id: initial?.supplier_id ?? '',
      satuan: initial?.satuan ?? 'pcs',
      stok: initial?.stok ?? 0,
      stok_minimum: initial?.stok_minimum ?? 0,
      harga_beli: initial?.harga_beli ?? 0,
      harga_jual: initial?.harga_jual ?? 0,
      lokasi_rak: initial?.lokasi_rak ?? '',
      deskripsi: initial?.deskripsi ?? '',
      gambar_url: initial?.gambar_url ?? ''
    }
  });

  async function onSubmit(values: ProductInput) {
    setIsLoading(true);
    const result = initial ? await updateProduct(initial.id, values) : await createProduct(values);
    setIsLoading(false);
    if (!result.ok) {
      toast.error('Gagal menyimpan barang', { description: result.message });
      return;
    }
    toast.success(result.message);
    router.push(result.id ? `/dashboard/barang/${result.id}` : '/dashboard/barang');
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initial ? 'Edit Barang' : 'Tambah Barang'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          <FormGrid>
            <Field label="Kode Barang" error={form.formState.errors.kode_barang?.message}>
              <Input placeholder="Auto generate jika kosong" {...form.register('kode_barang')} />
            </Field>
            <Field label="Nama Barang" error={form.formState.errors.nama_barang?.message}>
              <Input placeholder="Nama barang" {...form.register('nama_barang')} />
            </Field>
            <Field label="Kategori" error={form.formState.errors.kategori_id?.message}>
              <Select {...form.register('kategori_id')}>
                <option value="">Pilih kategori</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nama_kategori}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Supplier" error={form.formState.errors.supplier_id?.message}>
              <Select {...form.register('supplier_id')}>
                <option value="">Pilih supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.nama_supplier}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Satuan" error={form.formState.errors.satuan?.message}>
              <Input placeholder="pcs/unit/rim" {...form.register('satuan')} />
            </Field>
            <Field label="Lokasi Rak" error={form.formState.errors.lokasi_rak?.message}>
              <Input placeholder="A1-01" {...form.register('lokasi_rak')} />
            </Field>
            <Field label="Stok" error={form.formState.errors.stok?.message}>
              <Input type="number" {...form.register('stok')} />
            </Field>
            <Field label="Stok Minimum" error={form.formState.errors.stok_minimum?.message}>
              <Input type="number" {...form.register('stok_minimum')} />
            </Field>
            <Field label="Harga Beli" error={form.formState.errors.harga_beli?.message}>
              <Input type="number" {...form.register('harga_beli')} />
            </Field>
            <Field label="Harga Jual" error={form.formState.errors.harga_jual?.message}>
              <Input type="number" {...form.register('harga_jual')} />
            </Field>
          </FormGrid>
          <Field label="Gambar Produk" error={form.formState.errors.gambar_url?.message}>
            <ImageUploadField value={form.watch('gambar_url')} onChange={(url) => form.setValue('gambar_url', url, { shouldValidate: true })} />
          </Field>
          <Field label="Deskripsi" error={form.formState.errors.deskripsi?.message}>
            <Textarea placeholder="Deskripsi barang" {...form.register('deskripsi')} />
          </Field>
          <div className="flex flex-wrap gap-3">
            <SubmitButton isLoading={isLoading}>Simpan Barang</SubmitButton>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
