'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success('Logout berhasil');
    router.push('/login');
    router.refresh();
  }

  return (
    <Button type="button" variant="ghost" size={compact ? 'icon' : 'default'} onClick={logout}>
      <LogOut className="h-4 w-4" />
      {!compact ? 'Logout' : null}
    </Button>
  );
}
