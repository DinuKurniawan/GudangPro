'use client';

import Link from 'next/link';
import { Eye, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ColumnDef } from '@tanstack/react-table';
import { deleteProduct } from '@/app/dashboard/actions';
import { DataTable } from '@/components/tables/data-table';
import { Button } from '@/components/ui/button';
import { StockBadge } from '@/components/shared/status-badge';
import { formatCurrency, formatNumber } from '@/lib/utils';
import type { ProductWithRelations, UserRole } from '@/types/database';

export function ProductTable({ data, role }: { data: ProductWithRelations[]; role: UserRole }) {
  const router = useRouter();
  const canDelete = role === 'super_admin' || role === 'admin_gudang';
  const columns: ColumnDef<ProductWithRelations>[] = [
    { header: 'Kode', accessorKey: 'kode_barang' },
    { header: 'Nama Barang', accessorKey: 'nama_barang' },
    { header: 'Kategori', accessorFn: (row) => row.categories?.nama_kategori ?? '-' },
    { header: 'Supplier', accessorFn: (row) => row.suppliers?.nama_supplier ?? '-' },
    { header: 'Stok', cell: ({ row }) => `${formatNumber(row.original.stok)} ${row.original.satuan ?? ''}` },
    { header: 'Status', cell: ({ row }) => <StockBadge status={row.original.status} /> },
    { header: 'Harga Jual', cell: ({ row }) => formatCurrency(row.original.harga_jual) },
    {
      header: 'Aksi',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm"><Link href={`/dashboard/barang/${row.original.id}`}><Eye className="h-4 w-4" />Detail</Link></Button>
          {canDelete ? (
            <Button variant="destructive" size="sm" onClick={async () => {
              if (!window.confirm('Hapus barang ini?')) return;
              const result = await deleteProduct(row.original.id);
              if (!result.ok) return toast.error('Gagal menghapus', { description: result.message });
              toast.success(result.message);
              router.refresh();
            }}><Trash2 className="h-4 w-4" />Hapus</Button>
          ) : null}
        </div>
      )
    }
  ];

  return <DataTable columns={columns} data={data} searchPlaceholder="Cari kode/nama barang..." />;
}
