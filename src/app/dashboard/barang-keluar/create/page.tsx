import { PackageMinus } from 'lucide-react';
import { StockOutForm } from '@/components/forms/transaction-forms';
import { PageHeader } from '@/components/shared/page-header';
import { getCustomers, getProductsResultLegacy } from '@/services/queries';
import { requireRole } from '@/services/auth';

export default async function CreateStockOutPage() {
  await requireRole(['super_admin', 'admin_gudang', 'staff_gudang']);
  const [productsResult, customers] = await Promise.all([
    getProductsResultLegacy(),
    getCustomers()
  ]);
  const products = productsResult.error ? [] : productsResult.data;

  return (
    <>
      <PageHeader
        title="Input Barang Keluar"
        description="Sistem akan mengecek stok dan mengurangi stok otomatis."
        icon={PackageMinus}
      />
      <StockOutForm products={products} customers={customers} />
    </>
  );
}
