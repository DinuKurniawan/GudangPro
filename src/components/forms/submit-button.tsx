'use client';

import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SubmitButton({ isLoading, children = 'Simpan' }: { isLoading?: boolean; children?: React.ReactNode }) {
  return (
    <Button type="submit" disabled={isLoading}>
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </Button>
  );
}
