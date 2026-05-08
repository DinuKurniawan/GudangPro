import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { PrintButton } from '@/components/shared/print-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate, formatNumber } from '@/lib/utils';
import { getStockOut } from '@/services/queries';
import { requireAuth } from '@/services/auth';

export default async function StockOutDetailPage({ params }: { params: { id: string } }) {
  await requireAuth();
  const item = await getStockOut(params.id);

  if (!item) {
    return <div className="space-y-6"><PageHeader title="Bukti Barang Keluar tidak ditemukan" description="Data transaksi tidak tersedia atau gagal dibaca dari Supabase." /><Button asChild variant="outline"><Link href="/dashboard/barang-keluar">Kembali</Link></Button><Card><CardContent className="p-6 text-sm text-muted-foreground">Pastikan migration database sudah dijalankan dan data transaksi tersedia.</CardContent></Card></div>;
  }

  const rows: [string,string][] = [['Barang', item.products?.nama_barang ?? '-'], ['Customer', item.customers?.nama_customer ?? '-'], ['Jumlah', `${formatNumber(item.jumlah)} ${item.products?.satuan ?? ''}`], ['Tanggal Keluar', formatDate(item.tanggal_keluar)], ['Keperluan', item.keperluan ?? '-'], ['Petugas', item.profiles?.nama_lengkap ?? item.profiles?.email ?? '-'], ['Catatan', item.catatan ?? '-']];
  return <div className="space-y-6"><PageHeader title="Bukti Barang Keluar" description={item.nomor_transaksi} /><div className="flex gap-3 no-print"><Button asChild variant="outline"><Link href="/dashboard/barang-keluar">Kembali</Link></Button><PrintButton label="Cetak Bukti" /></div><Card className="mx-auto max-w-3xl"><CardHeader className="border-b"><CardTitle>Bukti Barang Keluar</CardTitle><p className="font-mono text-sm text-muted-foreground">{item.nomor_transaksi}</p></CardHeader><CardContent className="p-6"><dl className="grid gap-4">{rows.map(([label,value]) => <div key={label} className="flex justify-between gap-4 border-b pb-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium text-right">{value}</dd></div>)}</dl></CardContent></Card></div>;
}
