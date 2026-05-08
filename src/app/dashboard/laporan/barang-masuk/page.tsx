import { Suspense } from 'react';
import { FileBarChart } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { StockInReport } from '@/components/tables/report-tables';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { getStockInsLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';

async function ReportContent() {
  const result = await getStockInsLegacy();
  const data = result.error ? [] : result.data;
  return <StockInReport data={data} />;
}

export default async function ReportStockInPage() {
  await requireAuth();

  return (
    <>
      <PageHeader 
        title="Laporan Barang Masuk" 
        description="Export transaksi barang masuk berdasarkan tabel aktif." 
        icon={FileBarChart} 
      />
      <Suspense fallback={<TableSkeleton columns={7} rows={8} />}>
        <ReportContent />
      </Suspense>
    </>
  );
}
