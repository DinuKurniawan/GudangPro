import { Suspense } from 'react';
import { AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { ProductReport } from '@/components/tables/report-tables';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { getProductsResultLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';

async function ReportContent() {
  const result = await getProductsResultLegacy();
  const data = (result.error ? [] : result.data).filter((product) => product.status === 'stok_menipis' || product.status === 'habis');
  return <ProductReport data={data} title="Laporan Stok Menipis & Habis" />;
}

export default async function ReportLowStockPage() {
  await requireAuth();

  return (
    <>
      <PageHeader 
        title="Laporan Stok Menipis & Habis" 
        description="Daftar barang yang membutuhkan perhatian segera." 
        icon={AlertTriangle} 
      />
      <Suspense fallback={<TableSkeleton columns={8} rows={8} />}>
        <ReportContent />
      </Suspense>
    </>
  );
}
