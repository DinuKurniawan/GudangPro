import { Suspense } from 'react';
import { FileBarChart } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { StockOutReport } from '@/components/tables/report-tables';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { getStockOutsLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';

async function ReportContent() {
  const result = await getStockOutsLegacy();
  const data = result.error ? [] : result.data;
  return <StockOutReport data={data} />;
}

export default async function ReportStockOutPage() {
  await requireAuth();

  return (
    <>
      <PageHeader 
        title="Laporan Barang Keluar" 
        description="Export transaksi barang keluar berdasarkan tabel aktif." 
        icon={FileBarChart} 
      />
      <Suspense fallback={<TableSkeleton columns={7} rows={8} />}>
        <ReportContent />
      </Suspense>
    </>
  );
}
