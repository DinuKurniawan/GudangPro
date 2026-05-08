import { Tags } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { CategoryManager } from '@/components/tables/master-data-managers';
import { requireAuth } from '@/services/auth';
import { getCategories } from '@/services/queries';

export default async function KategoriPage() { const [profile, data] = await Promise.all([requireAuth(), getCategories()]); return <><PageHeader title="Kategori Barang" description="Kelola kategori untuk klasifikasi stok barang." icon={Tags} /><CategoryManager data={data} role={profile.role} /></>; }
