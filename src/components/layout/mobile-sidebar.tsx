'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from '@/components/layout/sidebar';
import { Button } from '@/components/ui/button';
import type { Profile } from '@/types/database';

export function MobileSidebar({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="icon" className="lg:hidden" onClick={() => setOpen(true)}>
        <Menu className="h-5 w-5" />
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] shadow-2xl">
            <Sidebar profile={profile} onNavigate={() => setOpen(false)} />
          </div>
          <Button variant="outline" size="icon" className="absolute right-4 top-4 bg-white dark:bg-slate-900" onClick={() => setOpen(false)}>
            <X className="h-5 w-5" />
          </Button>
        </div>
      ) : null}
    </>
  );
}
