'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Boxes } from 'lucide-react';
import { NAV_ITEMS, type NavItem } from '@/lib/constants/navigation';
import { ROLE_LABELS } from '@/lib/constants/roles';
import { canAccessMenu } from '@/lib/permissions/roles';
import { cn } from '@/lib/utils';
import type { Profile } from '@/types/database';

export function Sidebar({ profile, onNavigate }: { profile: Profile; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const items = NAV_ITEMS.filter((item) => canAccessMenu(profile.role, item.href));

  const handleMenuClick = (item: NavItem) => {
    setExpandedMenu(expandedMenu === item.href ? null : item.href);
    onNavigate?.();
  };

  const handleChildClick = () => {
    onNavigate?.();
  };

  return (
    <aside className="flex h-full flex-col bg-slate-950 text-slate-100">
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 shadow-soft">
          <Boxes className="h-6 w-6" />
        </div>
        <div>
          <p className="text-lg font-bold">GudangPro</p>
          <p className="text-xs text-slate-400">Smart WMS</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {items.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;
          const isExpanded = expandedMenu === item.href || isActive;

          if (item.children) {
            return (
              <div key={item.title}>
                <button
                  onClick={() => handleMenuClick(item)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all hover:bg-white/10 hover:text-white',
                    isActive ? 'bg-white/10 text-white shadow-sm' : 'text-slate-300'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.title}
                </button>
                {isExpanded ? (
                  <div className="ml-8 mt-1 space-y-1 border-l border-white/10 pl-3">
                    {item.children.filter((child) => canAccessMenu(profile.role, child.href)).map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={handleChildClick}
                        className={cn('block rounded-lg px-3 py-2 text-xs transition-colors hover:bg-white/10', pathname === child.href ? 'text-white' : 'text-slate-400')}
                      >
                        {child.title}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }

          return (
            <Link
              key={item.title}
              href={item.href}
              onClick={() => {
                setExpandedMenu(null);
                onNavigate?.();
              }}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all hover:bg-white/10 hover:text-white',
                isActive ? 'bg-white/10 text-white shadow-sm' : 'text-slate-300'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="text-xs text-slate-400">Login sebagai</p>
        <p className="mt-1 truncate text-sm font-semibold">{profile.nama_lengkap ?? profile.email}</p>
        <p className="text-xs text-blue-300">{ROLE_LABELS[profile.role]}</p>
      </div>
    </aside>
  );
}
