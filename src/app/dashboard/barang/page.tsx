import { Suspense } from 'react';
import { AlertTriangle, Boxes } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { ProductTable } from '@/components/tables/product-table';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { canManageData } from '@/lib/permissions/roles';
import { getProductsResultLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';

async function ProductContent() {
  const productsResult = await getProductsResultLegacy();
  
  if (productsResult.error) {
    return (
      <Card className="mb-6 border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100">
        <CardContent className="flex gap-3 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-none" />
          <div>
            <p className="font-semibold">Data barang gagal dimuat dari Supabase.</p>
            <p className="mt-1 text-sm">{productsResult.error}</p>
            <p className="mt-2 text-sm">Pastikan migration `supabase/migrations/001_initial_schema.sql` sudah dijalankan dan tabel `products` tersedia.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const profile = await requireAuth();
  return <ProductTable data={productsResult.data} role={profile.role} />;
}

export default async function BarangPage() {
  const profile = await requireAuth();
  const canCreate = canManageData(profile.role);

  return (
    <>
      <PageHeader 
        title="Data Barang" 
        description="Kelola produk, stok, harga, supplier, kategori, gambar, QR/barcode, dan lokasi rak." 
        icon={Boxes} 
        actionHref={canCreate ? '/dashboard/barang/create' : undefined} 
        actionLabel="Tambah Barang" 
      />
      <Card>
        <CardContent className="p-6">
          <Suspense fallback={<TableSkeleton columns={8} rows={8} />}>
            <ProductContent />
          </Suspense>
        </CardContent>
      </Card>
    </>
  );
}
