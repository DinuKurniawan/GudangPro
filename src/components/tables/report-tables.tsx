'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { ExportButtons } from '@/components/shared/export-buttons';
import { PrintButton } from '@/components/shared/print-button';
import { StockBadge } from '@/components/shared/status-badge';
import { DataTable } from '@/components/tables/data-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import type { ProductWithRelations, StockInWithRelations, StockOutWithRelations } from '@/types/database';

export function ProductReport({ data, title = 'Laporan Stok Barang' }: { data: ProductWithRelations[]; title?: string }) {
  const exportData = data.map((item) => ({ Kode: item.kode_barang, Barang: item.nama_barang, Kategori: item.categories?.nama_kategori, Supplier: item.suppliers?.nama_supplier, Stok: item.stok, Minimum: item.stok_minimum, Status: item.status, HargaBeli: item.harga_beli, HargaJual: item.harga_jual }));
  const columns: ColumnDef<ProductWithRelations>[] = [
    { header: 'Kode', accessorKey: 'kode_barang' },
    { header: 'Barang', accessorKey: 'nama_barang' },
    { header: 'Kategori', accessorFn: (row) => row.categories?.nama_kategori ?? '-' },
    { header: 'Stok', cell: ({ row }) => `${formatNumber(row.original.stok)} ${row.original.satuan ?? ''}` },
    { header: 'Status', cell: ({ row }) => <StockBadge status={row.original.status} /> },
    { header: 'Harga Jual', cell: ({ row }) => formatCurrency(row.original.harga_jual) }
  ];
  return <ReportShell title={title} exportData={exportData} filename="laporan-stok"><DataTable columns={columns} data={data} /></ReportShell>;
}

export function StockInReport({ data }: { data: StockInWithRelations[] }) {
  const exportData = data.map((item) => ({ Nomor: item.nomor_transaksi, Barang: item.products?.nama_barang, Supplier: item.suppliers?.nama_supplier, Jumlah: item.jumlah, HargaBeli: item.harga_beli, Total: item.total_harga, Tanggal: item.tanggal_masuk }));
  const columns: ColumnDef<StockInWithRelations>[] = [
    { header: 'Nomor', accessorKey: 'nomor_transaksi' },
    { header: 'Barang', accessorFn: (row) => row.products?.nama_barang ?? '-' },
    { header: 'Supplier', accessorFn: (row) => row.suppliers?.nama_supplier ?? '-' },
    { header: 'Jumlah', cell: ({ row }) => formatNumber(row.original.jumlah) },
    { header: 'Total', cell: ({ row }) => formatCurrency(row.original.total_harga) },
    { header: 'Tanggal', cell: ({ row }) => formatDate(row.original.tanggal_masuk) }
  ];
  return <ReportShell title="Laporan Barang Masuk" exportData={exportData} filename="laporan-barang-masuk"><DataTable columns={columns} data={data} /></ReportShell>;
}

export function StockOutReport({ data }: { data: StockOutWithRelations[] }) {
  const exportData = data.map((item) => ({ Nomor: item.nomor_transaksi, Barang: item.products?.nama_barang, Customer: item.customers?.nama_customer, Jumlah: item.jumlah, Tanggal: item.tanggal_keluar, Keperluan: item.keperluan }));
  const columns: ColumnDef<StockOutWithRelations>[] = [
    { header: 'Nomor', accessorKey: 'nomor_transaksi' },
    { header: 'Barang', accessorFn: (row) => row.products?.nama_barang ?? '-' },
    { header: 'Customer', accessorFn: (row) => row.customers?.nama_customer ?? '-' },
    { header: 'Jumlah', cell: ({ row }) => formatNumber(row.original.jumlah) },
    { header: 'Tanggal', cell: ({ row }) => formatDate(row.original.tanggal_keluar) },
    { header: 'Keperluan', accessorKey: 'keperluan' }
  ];
  return <ReportShell title="Laporan Barang Keluar" exportData={exportData} filename="laporan-barang-keluar"><DataTable columns={columns} data={data} /></ReportShell>;
}

function ReportShell({ title, exportData, filename, children }: { title: string; filename: string; exportData: Record<string, string | number | null | undefined>[]; children: React.ReactNode }) {
  return <Card><CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><CardTitle>{title}</CardTitle><div className="flex gap-2 no-print"><ExportButtons data={exportData} filename={filename} title={title} /><PrintButton label="Print" /></div></CardHeader><CardContent>{children}</CardContent></Card>;
}
