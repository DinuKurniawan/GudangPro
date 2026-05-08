import { PackagePlus } from 'lucide-react';
import { StockInForm } from '@/components/forms/transaction-forms';
import { PageHeader } from '@/components/shared/page-header';
import { getProductsResultLegacy, getSuppliers } from '@/services/queries';
import { requireRole } from '@/services/auth';

export default async function CreateStockInPage() {
  await requireRole(['super_admin', 'admin_gudang', 'staff_gudang']);
  const [productsResult, suppliers] = await Promise.all([
    getProductsResultLegacy(),
    getSuppliers()
  ]);
  const products = productsResult.error ? [] : productsResult.data;

  return (
    <>
      <PageHeader
        title="Input Barang Masuk"
        description="Sistem akan menambah stok dan mencatat aktivitas otomatis."
        icon={PackagePlus}
      />
      <StockInForm products={products} suppliers={suppliers} />
    </>
  );
}
