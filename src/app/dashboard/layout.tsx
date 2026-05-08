import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { requireAuth } from '@/services/auth';

export default async function ProtectedDashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireAuth();
  return <DashboardLayout profile={profile}>{children}</DashboardLayout>;
}
