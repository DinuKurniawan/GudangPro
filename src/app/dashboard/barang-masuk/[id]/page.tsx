import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { PrintButton } from '@/components/shared/print-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import { getStockIn } from '@/services/queries';
import { requireAuth } from '@/services/auth';

export default async function StockInDetailPage({ params }: { params: { id: string } }) {
  await requireAuth();
  const item = await getStockIn(params.id);

  if (!item) {
    return <MissingTransaction title="Bukti Barang Masuk" back="/dashboard/barang-masuk" />;
  }

  return <TransactionDetail title="Bukti Barang Masuk" number={item.nomor_transaksi} rows={[['Barang', item.products?.nama_barang ?? '-'], ['Supplier', item.suppliers?.nama_supplier ?? '-'], ['Jumlah', `${formatNumber(item.jumlah)} ${item.products?.satuan ?? ''}`], ['Harga Beli', formatCurrency(item.harga_beli)], ['Total', formatCurrency(item.total_harga)], ['Tanggal Masuk', formatDate(item.tanggal_masuk)], ['Petugas', item.profiles?.nama_lengkap ?? item.profiles?.email ?? '-'], ['Catatan', item.catatan ?? '-']]} back="/dashboard/barang-masuk" />;
}

function TransactionDetail({ title, number, rows, back }: { title: string; number: string; rows: [string, string][]; back: string }) { return <div className="space-y-6"><PageHeader title={title} description={number} /><div className="flex gap-3 no-print"><Button asChild variant="outline"><Link href={back}>Kembali</Link></Button><PrintButton label="Cetak Bukti" /></div><Card className="mx-auto max-w-3xl"><CardHeader className="border-b"><CardTitle>{title}</CardTitle><p className="font-mono text-sm text-muted-foreground">{number}</p></CardHeader><CardContent className="p-6"><dl className="grid gap-4">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b pb-3"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium text-right">{value}</dd></div>)}</dl></CardContent></Card></div>; }

function MissingTransaction({ title, back }: { title: string; back: string }) {
  return <div className="space-y-6"><PageHeader title={`${title} tidak ditemukan`} description="Data transaksi tidak tersedia atau gagal dibaca dari Supabase." /><Button asChild variant="outline"><Link href={back}>Kembali</Link></Button><Card><CardContent className="p-6 text-sm text-muted-foreground">Pastikan migration database sudah dijalankan dan data transaksi tersedia.</CardContent></Card></div>;
}
