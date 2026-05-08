import { ClipboardCheck } from 'lucide-react';
import { StockOpnameForm } from '@/components/forms/transaction-forms';
import { PageHeader } from '@/components/shared/page-header';
import { StockOpnameTable } from '@/components/tables/transaction-tables';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getProducts, getStockOpnamesLegacy } from '@/services/queries';
import { requireRole } from '@/services/auth';

export default async function StockOpnamePage() {
  await requireRole(['super_admin', 'admin_gudang', 'staff_gudang']);
  const [productsResult, opnamesResult] = await Promise.all([
    getProducts(),
    getStockOpnamesLegacy()
  ]);
  const opnames = opnamesResult.error ? [] : opnamesResult.data;
  
  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock Opname"
        description="Input stok fisik, hitung selisih, dan update stok sistem."
        icon={ClipboardCheck}
      />
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <StockOpnameForm products={productsResult.data} />
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Stock Opname</CardTitle>
          </CardHeader>
          <CardContent>
            <StockOpnameTable data={opnames} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
