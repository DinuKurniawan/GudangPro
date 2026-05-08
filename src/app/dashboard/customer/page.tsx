import { ContactRound } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { CustomerManager } from '@/components/tables/master-data-managers';
import { requireAuth } from '@/services/auth';
import { getCustomers } from '@/services/queries';

export default async function CustomerPage() { const [profile, data] = await Promise.all([requireAuth(), getCustomers()]); return <><PageHeader title="Customer / Penerima" description="Kelola penerima barang untuk transaksi barang keluar." icon={ContactRound} /><CustomerManager data={data} role={profile.role} /></>; }
