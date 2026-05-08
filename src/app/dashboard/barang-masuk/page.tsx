import { Suspense } from 'react';
import { PackagePlus } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { StockInTable } from '@/components/tables/transaction-tables';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { getStockInsLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';
import { canCreateTransactions } from '@/lib/permissions/roles';

async function StockInContent() {
  const result = await getStockInsLegacy();
  const data = result.error ? [] : result.data;
  return <StockInTable data={data} />;
}

export default async function StockInPage() {
  const profile = await requireAuth();
  const canCreate = canCreateTransactions(profile.role);

  return (
    <>
      <PageHeader
        title="Barang Masuk"
        description="Riwayat transaksi penerimaan barang dan update stok otomatis."
        icon={PackagePlus}
        actionHref={canCreate ? '/dashboard/barang-masuk/create' : undefined}
        actionLabel={canCreate ? 'Input Barang Masuk' : undefined}
      />
      <Card>
        <CardContent className="p-6">
          <Suspense fallback={<TableSkeleton columns={7} rows={8} />}>
            <StockInContent />
          </Suspense>
        </CardContent>
      </Card>
    </>
  );
}
