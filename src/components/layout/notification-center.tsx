'use client';

import { useState } from 'react';
import { Bell, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ActivityLog, Profile } from '@/types/database';

type NotificationCenterProps = {
  activities: ActivityLog[];
  profile: Profile;
};

export function NotificationCenter({ activities }: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const hasUnread = activities.length > 0;

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="icon"
        className="relative"
        onClick={() => setOpen(!open)}
      >
        <Bell className="h-4 w-4" />
        {hasUnread && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />}
      </Button>

      {open && (
        <div className="fixed inset-0 z-40 lg:absolute lg:inset-auto lg:right-0 lg:top-12 lg:w-96">
          <div
            className="absolute inset-0 bg-black/50 lg:hidden"
            onClick={() => setOpen(false)}
          />
          <Card className="relative z-50 max-h-[500px] overflow-hidden shadow-xl lg:border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-lg">Notifikasi Aktivitas</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                className="h-6 w-6"
              >
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="max-h-[400px] space-y-3 overflow-y-auto">
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada aktivitas.</p>
              ) : (
                activities.map((log) => (
                  <div
                    key={log.id}
                    className="border-l-2 border-blue-500 bg-blue-50 p-3 text-sm dark:bg-blue-950/30 dark:text-blue-100"
                  >
                    <p className="font-medium">{log.aktivitas}</p>
                    <p className="mt-1 text-xs opacity-70">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
