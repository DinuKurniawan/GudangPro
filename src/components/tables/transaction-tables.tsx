'use client';

import Link from 'next/link';
import type { ColumnDef } from '@tanstack/react-table';
import { Eye } from 'lucide-react';
import { DataTable } from '@/components/tables/data-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import type { StockInWithRelations, StockOpnameWithRelations, StockOutWithRelations } from '@/types/database';

export function StockInTable({ data }: { data: StockInWithRelations[] }) {
  const columns: ColumnDef<StockInWithRelations>[] = [
    { header: 'Nomor', accessorKey: 'nomor_transaksi' },
    { header: 'Barang', accessorFn: (row) => row.products?.nama_barang ?? '-' },
    { header: 'Supplier', accessorFn: (row) => row.suppliers?.nama_supplier ?? '-' },
    { header: 'Jumlah', cell: ({ row }) => formatNumber(row.original.jumlah) },
    { header: 'Total', cell: ({ row }) => formatCurrency(row.original.total_harga) },
    { header: 'Tanggal', cell: ({ row }) => formatDate(row.original.tanggal_masuk) },
    { header: 'Aksi', cell: ({ row }) => <Button asChild variant="outline" size="sm"><Link href={`/dashboard/barang-masuk/${row.original.id}`}><Eye className="h-4 w-4" />Detail</Link></Button> }
  ];
  return <DataTable columns={columns} data={data} searchPlaceholder="Cari transaksi masuk..." />;
}

export function StockOutTable({ data }: { data: StockOutWithRelations[] }) {
  const columns: ColumnDef<StockOutWithRelations>[] = [
    { header: 'Nomor', accessorKey: 'nomor_transaksi' },
    { header: 'Barang', accessorFn: (row) => row.products?.nama_barang ?? '-' },
    { header: 'Customer', accessorFn: (row) => row.customers?.nama_customer ?? '-' },
    { header: 'Jumlah', cell: ({ row }) => formatNumber(row.original.jumlah) },
    { header: 'Keperluan', accessorKey: 'keperluan' },
    { header: 'Tanggal', cell: ({ row }) => formatDate(row.original.tanggal_keluar) },
    { header: 'Aksi', cell: ({ row }) => <Button asChild variant="outline" size="sm"><Link href={`/dashboard/barang-keluar/${row.original.id}`}><Eye className="h-4 w-4" />Detail</Link></Button> }
  ];
  return <DataTable columns={columns} data={data} searchPlaceholder="Cari transaksi keluar..." />;
}

export function StockOpnameTable({ data }: { data: StockOpnameWithRelations[] }) {
  const columns: ColumnDef<StockOpnameWithRelations>[] = [
    { header: 'Barang', accessorFn: (row) => row.products?.nama_barang ?? '-' },
    { header: 'Stok Sistem', cell: ({ row }) => formatNumber(row.original.stok_sistem) },
    { header: 'Stok Fisik', cell: ({ row }) => formatNumber(row.original.stok_fisik) },
    { header: 'Selisih', cell: ({ row }) => <Badge variant={row.original.selisih === 0 ? 'success' : 'warning'}>{row.original.selisih}</Badge> },
    { header: 'Tanggal', cell: ({ row }) => formatDate(row.original.tanggal_opname) },
    { header: 'User', accessorFn: (row) => row.profiles?.nama_lengkap ?? row.profiles?.email ?? '-' }
  ];
  return <DataTable columns={columns} data={data} searchPlaceholder="Cari riwayat opname..." />;
}
