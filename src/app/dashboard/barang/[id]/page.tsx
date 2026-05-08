import Image from 'next/image';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { ProductForm } from '@/components/forms/product-form';
import { PageHeader } from '@/components/shared/page-header';
import { PrintButton } from '@/components/shared/print-button';
import { StockBadge } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils';
import { getCategories, getProduct, getSuppliers } from '@/services/queries';
import { requireAuth } from '@/services/auth';

export default async function ProductDetailPage({ params }: { params: { id: string } }) {
  const [profile, product, categories, suppliers] = await Promise.all([requireAuth(), getProduct(params.id), getCategories(), getSuppliers()]);
  if (!product) {
    return (
      <div className="space-y-6">
        <PageHeader title="Barang tidak ditemukan" description="Data barang tidak tersedia atau gagal dibaca dari Supabase." />
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Jalankan migration database, pastikan tabel products tersedia, lalu coba buka halaman ini kembali.
          </CardContent>
        </Card>
      </div>
    );
  }

  const canEdit = profile.role === 'super_admin' || profile.role === 'admin_gudang';
  return (
    <div className="space-y-6">
      <PageHeader title={product.nama_barang} description={`${product.kode_barang} • ${product.categories?.nama_kategori ?? 'Tanpa kategori'}`} />
      <div className="flex flex-wrap gap-3 no-print">
        <Button asChild variant="outline"><Link href="/dashboard/barang">Kembali</Link></Button>
        <PrintButton label="Print Label" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Card>
          <CardHeader><CardTitle>Detail Barang</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <div className="relative h-56 overflow-hidden rounded-2xl border bg-slate-100 dark:bg-slate-900">
              {product.gambar_url ? <Image src={product.gambar_url} alt={product.nama_barang} fill className="object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground">Tidak ada gambar</div>}
            </div>
            <div className="rounded-2xl border p-4 text-center"><QRCodeSVG value={product.kode_barang} size={180} className="mx-auto" /><p className="mt-3 font-mono text-sm">{product.kode_barang}</p></div>
            <StockBadge status={product.status} />
            <dl className="grid gap-3 text-sm">
              <Row label="Stok" value={`${formatNumber(product.stok)} ${product.satuan ?? ''}`} />
              <Row label="Stok Minimum" value={formatNumber(product.stok_minimum)} />
              <Row label="Harga Beli" value={formatCurrency(product.harga_beli)} />
              <Row label="Harga Jual" value={formatCurrency(product.harga_jual)} />
              <Row label="Supplier" value={product.suppliers?.nama_supplier ?? '-'} />
              <Row label="Lokasi Rak" value={product.lokasi_rak ?? '-'} />
              <Row label="Dibuat" value={formatDate(product.created_at)} />
            </dl>
          </CardContent>
        </Card>
        <div className="space-y-6 no-print">
          {canEdit ? <ProductForm categories={categories} suppliers={suppliers} initial={product} /> : <Card><CardContent className="p-6 text-sm text-muted-foreground">Anda hanya memiliki akses view-only.</CardContent></Card>}
          <Card><CardHeader><CardTitle>Deskripsi</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">{product.deskripsi ?? 'Belum ada deskripsi.'}</p></CardContent></Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) { return <div className="flex justify-between gap-4 border-b pb-2"><dt className="text-muted-foreground">{label}</dt><dd className="font-medium text-right">{value}</dd></div>; }
