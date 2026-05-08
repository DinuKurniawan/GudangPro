'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { createStockIn, createStockOpname, createStockOut } from '@/app/dashboard/actions';
import { Field, FormGrid } from '@/components/forms/form-field';
import { SubmitButton } from '@/components/forms/submit-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatCurrency, toDateInput } from '@/lib/utils';
import { stockInSchema, stockOpnameSchema, stockOutSchema, type StockInInput, type StockOpnameInput, type StockOutInput } from '@/lib/validations/schemas';
import type { Customer, ProductWithRelations, Supplier } from '@/types/database';

export function StockInForm({ products, suppliers }: { products: ProductWithRelations[]; suppliers: Supplier[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<StockInInput>({ resolver: zodResolver(stockInSchema), defaultValues: { barang_id: '', supplier_id: '', jumlah: 1, harga_beli: 0, tanggal_masuk: toDateInput(), catatan: '' } });

  async function onSubmit(values: StockInInput) {
    setIsLoading(true);
    const result = await createStockIn(values);
    setIsLoading(false);
    if (!result.ok) return toast.error('Gagal menyimpan barang masuk', { description: result.message });
    toast.success(result.message);
    router.push(result.id ? `/dashboard/barang-masuk/${result.id}` : '/dashboard/barang-masuk');
    router.refresh();
  }

  return (
    <TransactionCard title="Input Barang Masuk">
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Barang" error={form.formState.errors.barang_id?.message}>
            <Select {...form.register('barang_id')} onChange={(event) => {
              const product = products.find((item) => item.id === event.target.value);
              form.setValue('barang_id', event.target.value, { shouldValidate: true });
              if (product?.supplier_id) form.setValue('supplier_id', product.supplier_id, { shouldValidate: true });
              if (product?.harga_beli) form.setValue('harga_beli', product.harga_beli, { shouldValidate: true });
            }}>
              <option value="">Pilih barang</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.kode_barang} - {product.nama_barang}</option>)}
            </Select>
          </Field>
          <Field label="Supplier" error={form.formState.errors.supplier_id?.message}>
            <Select {...form.register('supplier_id')}>
              <option value="">Pilih supplier</option>
              {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.nama_supplier}</option>)}
            </Select>
          </Field>
          <Field label="Jumlah Masuk" error={form.formState.errors.jumlah?.message}>
            <Input type="number" {...form.register('jumlah')} />
          </Field>
          <Field label="Harga Beli" error={form.formState.errors.harga_beli?.message}>
            <Input type="number" {...form.register('harga_beli')} />
          </Field>
          <Field label="Tanggal Masuk" error={form.formState.errors.tanggal_masuk?.message}>
            <Input type="date" {...form.register('tanggal_masuk')} />
          </Field>
          <div className="flex items-end">
            <Badge variant="secondary">Total: {formatCurrency((Number(form.watch('jumlah')) || 0) * (Number(form.watch('harga_beli')) || 0))}</Badge>
          </div>
        </FormGrid>
        <Field label="Catatan" error={form.formState.errors.catatan?.message}><Textarea {...form.register('catatan')} /></Field>
        <FormActions loading={isLoading} />
      </form>
    </TransactionCard>
  );
}

export function StockOutForm({ products, customers }: { products: ProductWithRelations[]; customers: Customer[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<StockOutInput>({ resolver: zodResolver(stockOutSchema), defaultValues: { barang_id: '', customer_id: '', jumlah: 1, tanggal_keluar: toDateInput(), keperluan: '', catatan: '' } });
  const selectedProduct = products.find((product) => product.id === form.watch('barang_id'));

  async function onSubmit(values: StockOutInput) {
    if (selectedProduct && values.jumlah > selectedProduct.stok) {
      toast.error('Stok tidak mencukupi', { description: `Stok tersedia hanya ${selectedProduct.stok}` });
      return;
    }
    setIsLoading(true);
    const result = await createStockOut(values);
    setIsLoading(false);
    if (!result.ok) return toast.error('Gagal menyimpan barang keluar', { description: result.message });
    toast.success(result.message);
    router.push(result.id ? `/dashboard/barang-keluar/${result.id}` : '/dashboard/barang-keluar');
    router.refresh();
  }

  return (
    <TransactionCard title="Input Barang Keluar">
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Barang" error={form.formState.errors.barang_id?.message}>
            <Select {...form.register('barang_id')}>
              <option value="">Pilih barang</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.kode_barang} - {product.nama_barang} (stok {product.stok})</option>)}
            </Select>
          </Field>
          <Field label="Customer / Penerima" error={form.formState.errors.customer_id?.message}>
            <Select {...form.register('customer_id')}>
              <option value="">Pilih customer</option>
              {customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.nama_customer}</option>)}
            </Select>
          </Field>
          <Field label="Jumlah Keluar" error={form.formState.errors.jumlah?.message}>
            <Input type="number" {...form.register('jumlah')} />
          </Field>
          <Field label="Tanggal Keluar" error={form.formState.errors.tanggal_keluar?.message}>
            <Input type="date" {...form.register('tanggal_keluar')} />
          </Field>
          <Field label="Keperluan" error={form.formState.errors.keperluan?.message}>
            <Input placeholder="Produksi / distribusi / penjualan" {...form.register('keperluan')} />
          </Field>
          <div className="flex items-end"><Badge variant="secondary">Stok tersedia: {selectedProduct?.stok ?? 0}</Badge></div>
        </FormGrid>
        <Field label="Catatan" error={form.formState.errors.catatan?.message}><Textarea {...form.register('catatan')} /></Field>
        <FormActions loading={isLoading} />
      </form>
    </TransactionCard>
  );
}

export function StockOpnameForm({ products }: { products: ProductWithRelations[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<StockOpnameInput>({ resolver: zodResolver(stockOpnameSchema), defaultValues: { barang_id: '', stok_fisik: 0, tanggal_opname: toDateInput(), catatan: '' } });
  const selectedProduct = products.find((product) => product.id === form.watch('barang_id'));
  const selisih = (Number(form.watch('stok_fisik')) || 0) - (selectedProduct?.stok ?? 0);

  async function onSubmit(values: StockOpnameInput) {
    setIsLoading(true);
    const result = await createStockOpname(values);
    setIsLoading(false);
    if (!result.ok) return toast.error('Gagal menyimpan stock opname', { description: result.message });
    toast.success(result.message);
    router.push('/dashboard/stock-opname');
    router.refresh();
  }

  return (
    <TransactionCard title="Input Stock Opname">
      <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
        <FormGrid>
          <Field label="Barang" error={form.formState.errors.barang_id?.message}>
            <Select {...form.register('barang_id')}>
              <option value="">Pilih barang</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.kode_barang} - {product.nama_barang}</option>)}
            </Select>
          </Field>
          <Field label="Stok Fisik" error={form.formState.errors.stok_fisik?.message}>
            <Input type="number" {...form.register('stok_fisik')} />
          </Field>
          <Field label="Tanggal Opname" error={form.formState.errors.tanggal_opname?.message}>
            <Input type="date" {...form.register('tanggal_opname')} />
          </Field>
          <div className="flex items-end gap-2">
            <Badge variant="secondary">Sistem: {selectedProduct?.stok ?? 0}</Badge>
            <Badge variant={selisih === 0 ? 'success' : 'warning'}>Selisih: {selisih}</Badge>
          </div>
        </FormGrid>
        <Field label="Catatan" error={form.formState.errors.catatan?.message}><Textarea {...form.register('catatan')} /></Field>
        <FormActions loading={isLoading} />
      </form>
    </TransactionCard>
  );
}

function TransactionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <Card><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent>{children}</CardContent></Card>;
}

function FormActions({ loading }: { loading: boolean }) {
  const router = useRouter();
  return <div className="flex flex-wrap gap-3"><SubmitButton isLoading={loading}>Simpan Transaksi</SubmitButton><Button type="button" variant="outline" onClick={() => router.back()}>Batal</Button></div>;
}
