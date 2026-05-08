import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PageHeader({ title, description, actionLabel, actionHref, icon: Icon }: { title: string; description?: string; actionLabel?: string; actionHref?: string; icon?: LucideIcon }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        {Icon ? <div className="rounded-2xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300"><Icon className="h-6 w-6" /></div> : null}
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {description ? <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
      {actionHref && actionLabel ? <Button href={actionHref} asChild>{actionLabel}</Button> : null}
    </div>
  );
}
