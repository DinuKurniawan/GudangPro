'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';
import { LogoutButton } from '@/components/auth/logout-button';
import { MobileSidebar } from '@/components/layout/mobile-sidebar';
import { NotificationCenter } from '@/components/layout/notification-center';
import { Breadcrumb } from '@/components/shared/breadcrumb';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { UserAvatar } from '@/components/shared/user-avatar';
import { Input } from '@/components/ui/input';
import { ROLE_LABELS } from '@/lib/constants/roles';
import type { ActivityLog, Profile } from '@/types/database';

type TopbarProps = {
  profile: Profile;
  recentActivities?: ActivityLog[];
};

export function Topbar({ profile, recentActivities = [] }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-xl">
      <div className="flex h-20 items-center gap-4 px-4 sm:px-6 lg:px-8">
        <MobileSidebar profile={profile} />
        <div className="flex-1 space-y-1">
          <Breadcrumb />
          <div className="relative hidden max-w-md md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search global: barang, supplier, customer..." className="bg-white pl-9 dark:bg-slate-900" />
          </div>
        </div>
        <ThemeToggle />
        <NotificationCenter activities={recentActivities} profile={profile} />
        <Link href="/dashboard/profile" className="hidden items-center gap-3 rounded-2xl border bg-white px-3 py-2 shadow-sm transition-colors hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 sm:flex">
          <UserAvatar name={profile.nama_lengkap} avatarUrl={profile.avatar_url} size={36} />
          <span className="max-w-[150px]">
            <span className="block truncate text-sm font-semibold">{profile.nama_lengkap ?? profile.email}</span>
            <span className="block truncate text-xs text-muted-foreground">{ROLE_LABELS[profile.role]}</span>
          </span>
        </Link>
        <LogoutButton compact />
      </div>
    </header>
  );
}
