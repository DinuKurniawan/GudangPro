import { Suspense } from 'react';
import { PackageMinus } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { StockOutTable } from '@/components/tables/transaction-tables';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { getStockOutsLegacy } from '@/services/queries';
import { requireAuth } from '@/services/auth';
import { canCreateTransactions } from '@/lib/permissions/roles';

async function StockOutContent() {
  const result = await getStockOutsLegacy();
  const data = result.error ? [] : result.data;
  return <StockOutTable data={data} />;
}

export default async function StockOutPage() {
  const profile = await requireAuth();
  const canCreate = canCreateTransactions(profile.role);

  return (
    <>
      <PageHeader
        title="Barang Keluar"
        description="Riwayat transaksi pengeluaran barang dengan validasi stok tidak minus."
        icon={PackageMinus}
        actionHref={canCreate ? '/dashboard/barang-keluar/create' : undefined}
        actionLabel={canCreate ? 'Input Barang Keluar' : undefined}
      />
      <Card>
        <CardContent className="p-6">
          <Suspense fallback={<TableSkeleton columns={7} rows={8} />}>
            <StockOutContent />
          </Suspense>
        </CardContent>
      </Card>
    </>
  );
}
