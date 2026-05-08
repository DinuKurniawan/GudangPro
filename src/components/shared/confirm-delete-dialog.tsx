'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ConfirmDeleteDialog({ onConfirm, title = 'Hapus data ini?', disabled }: { onConfirm: () => void | Promise<void>; title?: string; disabled?: boolean }) {
  return (
    <Button
      type="button"
      variant="destructive"
      size="sm"
      disabled={disabled}
      onClick={async () => {
        if (window.confirm(title)) await onConfirm();
      }}
    >
      <Trash2 className="h-4 w-4" />
      Hapus
    </Button>
  );
}
