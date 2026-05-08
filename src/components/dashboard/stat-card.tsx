import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn, formatNumber } from '@/lib/utils';

export function StatCard({ title, value, icon: Icon, description, className }: { title: string; value: number | string; icon: LucideIcon; description?: string; className?: string }) {
  return (
    <Card className={cn('overflow-hidden border-0 bg-white shadow-soft dark:bg-slate-900', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-3 text-3xl font-bold tracking-tight">{typeof value === 'number' ? formatNumber(value) : value}</p>
            {description ? <p className="mt-2 text-xs text-muted-foreground">{description}</p> : null}
          </div>
          <div className="rounded-2xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
