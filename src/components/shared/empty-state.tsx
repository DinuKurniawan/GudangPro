import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

export function EmptyState({ title = 'Belum ada data', description = 'Data akan muncul di sini setelah dibuat.', className }: { title?: string; description?: string; className?: string }) {
  return (
    <div className={cn('flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed bg-card p-8 text-center', className)}>
      <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-500 dark:bg-slate-900">
        <Inbox className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
