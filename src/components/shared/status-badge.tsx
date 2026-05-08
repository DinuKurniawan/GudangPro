import { Badge } from '@/components/ui/badge';
import { PRODUCT_STATUS_LABELS, ROLE_LABELS } from '@/lib/constants/roles';
import type { ProductStatus, UserRole } from '@/types/database';

export function StockBadge({ status }: { status: ProductStatus }) {
  const variant = status === 'tersedia' ? 'success' : status === 'stok_menipis' ? 'warning' : 'destructive';
  return <Badge variant={variant}>{PRODUCT_STATUS_LABELS[status]}</Badge>;
}

export function StatusBadge({ status }: { status?: string | null }) {
  const variant = status === 'active' || status === 'tersedia' ? 'success' : status === 'inactive' ? 'destructive' : 'muted';
  return <Badge variant={variant}>{status ?? '-'}</Badge>;
}

export function RoleBadge({ role }: { role: UserRole }) {
  const variant = role === 'super_admin' ? 'default' : role === 'admin_gudang' ? 'success' : role === 'staff_gudang' ? 'warning' : 'secondary';
  return <Badge variant={variant}>{ROLE_LABELS[role]}</Badge>;
}
