import { Truck } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { SupplierManager } from '@/components/tables/master-data-managers';
import { requireAuth } from '@/services/auth';
import { getSuppliers } from '@/services/queries';

export default async function SupplierPage() { const [profile, data] = await Promise.all([requireAuth(), getSuppliers()]); return <><PageHeader title="Supplier" description="Kelola data supplier dan informasi kontak." icon={Truck} /><SupplierManager data={data} role={profile.role} /></>; }
