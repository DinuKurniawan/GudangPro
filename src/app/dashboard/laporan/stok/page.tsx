import { Suspense } from 'react';
import { FileBarChart } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { ProductReport } from '@/components/tables/report-tables';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { getProductsResultLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';

async function ReportContent() {
  const result = await getProductsResultLegacy();
  const data = result.error ? [] : result.data;
  return <ProductReport data={data} />;
}

export default async function ReportStockPage() {
  await requireAuth();

  return (
    <>
      <PageHeader 
        title="Laporan Stok Barang" 
        description="Laporan stok lengkap dengan filter tabel, export PDF/Excel, dan print." 
        icon={FileBarChart} 
      />
      <Suspense fallback={<TableSkeleton columns={8} rows={8} />}>
        <ReportContent />
      </Suspense>
    </>
  );
}
