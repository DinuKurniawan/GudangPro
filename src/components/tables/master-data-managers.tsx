'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import type { ColumnDef } from '@tanstack/react-table';
import { deleteCategory, deleteCustomer, deleteSupplier } from '@/app/dashboard/actions';
import { CategoryForm, CustomerForm, SupplierForm } from '@/components/forms/master-data-forms';
import { DataTable } from '@/components/tables/data-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';
import type { Category, Customer, Supplier, UserRole } from '@/types/database';

export function CategoryManager({ data, role }: { data: Category[]; role: UserRole }) {
  const [selected, setSelected] = useState<Category | undefined>();
  const canMutate = role === 'super_admin' || role === 'admin_gudang';
  const columns: ColumnDef<Category>[] = [
    { header: 'Nama Kategori', accessorKey: 'nama_kategori' },
    { header: 'Deskripsi', accessorKey: 'deskripsi' },
    { header: 'Dibuat', cell: ({ row }) => formatDate(row.original.created_at) },
    { header: 'Aksi', cell: ({ row }) => <MasterActions canMutate={canMutate} onEdit={() => setSelected(row.original)} onDelete={() => deleteCategory(row.original.id)} /> }
  ];
  return <ManagerShell form={canMutate ? <CategoryForm key={selected?.id ?? 'new'} initial={selected} /> : null} onNew={() => setSelected(undefined)}><DataTable columns={columns} data={data} /></ManagerShell>;
}

export function SupplierManager({ data, role }: { data: Supplier[]; role: UserRole }) {
  const [selected, setSelected] = useState<Supplier | undefined>();
  const canMutate = role === 'super_admin' || role === 'admin_gudang';
  const columns: ColumnDef<Supplier>[] = [
    { header: 'Nama Supplier', accessorKey: 'nama_supplier' },
    { header: 'Kontak', accessorKey: 'nama_kontak' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Telepon', accessorKey: 'telepon' },
    { header: 'Aksi', cell: ({ row }) => <MasterActions canMutate={canMutate} onEdit={() => setSelected(row.original)} onDelete={() => deleteSupplier(row.original.id)} /> }
  ];
  return <ManagerShell form={canMutate ? <SupplierForm key={selected?.id ?? 'new'} initial={selected} /> : null} onNew={() => setSelected(undefined)}><DataTable columns={columns} data={data} /></ManagerShell>;
}

export function CustomerManager({ data, role }: { data: Customer[]; role: UserRole }) {
  const [selected, setSelected] = useState<Customer | undefined>();
  const canMutate = role === 'super_admin' || role === 'admin_gudang';
  const columns: ColumnDef<Customer>[] = [
    { header: 'Nama Customer', accessorKey: 'nama_customer' },
    { header: 'Email', accessorKey: 'email' },
    { header: 'Telepon', accessorKey: 'telepon' },
    { header: 'Alamat', accessorKey: 'alamat' },
    { header: 'Aksi', cell: ({ row }) => <MasterActions canMutate={canMutate} onEdit={() => setSelected(row.original)} onDelete={() => deleteCustomer(row.original.id)} /> }
  ];
  return <ManagerShell form={canMutate ? <CustomerForm key={selected?.id ?? 'new'} initial={selected} /> : null} onNew={() => setSelected(undefined)}><DataTable columns={columns} data={data} /></ManagerShell>;
}

function ManagerShell({ form, children, onNew }: { form: React.ReactNode; children: React.ReactNode; onNew: () => void }) {
  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <div className="space-y-3">
        {form ? <Button variant="outline" onClick={onNew}>Form Baru</Button> : null}
        {form}
      </div>
      <Card><CardHeader><CardTitle>Daftar Data</CardTitle></CardHeader><CardContent>{children}</CardContent></Card>
    </div>
  );
}

function MasterActions({ canMutate, onEdit, onDelete }: { canMutate: boolean; onEdit: () => void; onDelete: () => Promise<{ ok: boolean; message: string }> }) {
  const router = useRouter();
  if (!canMutate) return <span className="text-sm text-muted-foreground">View only</span>;
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={onEdit}><Pencil className="h-4 w-4" />Edit</Button>
      <Button variant="destructive" size="sm" onClick={async () => {
        if (!window.confirm('Hapus data ini?')) return;
        const result = await onDelete();
        if (!result.ok) return toast.error('Gagal menghapus', { description: result.message });
        toast.success(result.message);
        router.refresh();
      }}><Trash2 className="h-4 w-4" />Hapus</Button>
    </div>
  );
}
