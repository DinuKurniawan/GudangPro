import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { isValidRole } from '@/lib/permissions/roles';
import { getRecentActivities } from '@/services/queries';
import type { Profile } from '@/types/database';

export async function DashboardLayout({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  if (!isValidRole(profile.role)) redirect('/unauthorized?reason=invalid_role');
  if (profile.status !== 'active') redirect('/unauthorized?reason=inactive');

  const activities = await getRecentActivities(8);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
        <Sidebar profile={profile} />
      </div>
      <div className="lg:pl-72">
        <Topbar profile={profile} recentActivities={activities} />
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
