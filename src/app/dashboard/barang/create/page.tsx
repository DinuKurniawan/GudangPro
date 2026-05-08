import { ProductForm } from '@/components/forms/product-form';
import { PageHeader } from '@/components/shared/page-header';
import { getCategories, getSuppliers } from '@/services/queries';
import { requireRole } from '@/services/auth';

export default async function CreateProductPage() {
  await requireRole(['super_admin', 'admin_gudang']);
  const [categories, suppliers] = await Promise.all([getCategories(), getSuppliers()]);
  return <><PageHeader title="Tambah Barang" description="Buat data barang baru. Kode barang bisa otomatis jika dikosongkan." /><ProductForm categories={categories} suppliers={suppliers} /></>;
}
