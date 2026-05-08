import type { ProductStatus, UserRole } from '@/types/database';
export {
  VALID_ROLES,
  canAccessMenu,
  canCreateTransactions,
  canManageData,
  canViewReports,
  isValidRole
} from '@/lib/permissions/roles';

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  admin_gudang: 'Admin Gudang',
  staff_gudang: 'Staff Gudang',
  viewer: 'Viewer / Manager'
};

export const ROLE_OPTIONS: { label: string; value: UserRole }[] = Object.entries(ROLE_LABELS).map(([value, label]) => ({
  value: value as UserRole,
  label
}));

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  tersedia: 'Tersedia',
  stok_menipis: 'Stok Menipis',
  habis: 'Habis'
};

export const MASTER_DATA_ROLES: UserRole[] = ['super_admin', 'admin_gudang'];
export const TRANSACTION_ROLES: UserRole[] = ['super_admin', 'admin_gudang', 'staff_gudang'];
export const REPORT_ROLES: UserRole[] = ['super_admin', 'admin_gudang', 'staff_gudang', 'viewer'];
export const USER_MANAGEMENT_ROLES: UserRole[] = ['super_admin'];

export function hasRole(role: UserRole | undefined | null, allowedRoles: UserRole[]) {
  return !!role && allowedRoles.includes(role);
}

export function canCreateMaster(role: UserRole | undefined | null) {
  return hasRole(role, MASTER_DATA_ROLES);
}

export function canDeleteImportant(role: UserRole | undefined | null) {
  return hasRole(role, ['super_admin', 'admin_gudang']);
}

export function canMutateTransactions(role: UserRole | undefined | null) {
  return hasRole(role, TRANSACTION_ROLES);
}

export function canManageUsers(role: UserRole | undefined | null) {
  return hasRole(role, USER_MANAGEMENT_ROLES);
}
