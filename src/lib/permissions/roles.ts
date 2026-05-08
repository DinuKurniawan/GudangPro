export const VALID_ROLES = ['super_admin', 'admin_gudang', 'staff_gudang', 'viewer'] as const;

export type Role = (typeof VALID_ROLES)[number];

const REPORT_PREFIXES = [
  '/dashboard/laporan',
  '/dashboard/laporan/stok',
  '/dashboard/laporan/barang-masuk',
  '/dashboard/laporan/barang-keluar',
  '/dashboard/laporan/stok-menipis'
];

const MASTER_DATA_PREFIXES = ['/dashboard/barang/create', '/dashboard/kategori', '/dashboard/supplier', '/dashboard/customer'];
const TRANSACTION_PREFIXES = ['/dashboard/barang-masuk', '/dashboard/barang-keluar', '/dashboard/stock-opname'];
const SUPER_ADMIN_PREFIXES = ['/dashboard/users', '/dashboard/settings'];

export function isValidRole(value: unknown): value is Role {
  return typeof value === 'string' && VALID_ROLES.includes(value as Role);
}

export function canManageData(role: unknown): role is Extract<Role, 'super_admin' | 'admin_gudang'> {
  return role === 'super_admin' || role === 'admin_gudang';
}

export function canViewReports(role: unknown): role is Role {
  return isValidRole(role);
}

export function canCreateTransactions(role: unknown): role is Extract<Role, 'super_admin' | 'admin_gudang' | 'staff_gudang'> {
  return role === 'super_admin' || role === 'admin_gudang' || role === 'staff_gudang';
}

export function canManageUsers(role: unknown): role is Extract<Role, 'super_admin'> {
  return role === 'super_admin';
}

export function canAccessMenu(role: unknown, href: string) {
  if (!isValidRole(role)) return false;
  if (role === 'super_admin') return true;

  const path = normalizePath(href);

  if (path === '/dashboard' || path === '/dashboard/profile' || path.startsWith('/dashboard/profile/')) {
    return true;
  }

  if (path === '/dashboard/barang' || path.startsWith('/dashboard/barang/')) {
    return !path.startsWith('/dashboard/barang/create') || canManageData(role);
  }

  if (REPORT_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return canViewReports(role);
  }

  if (MASTER_DATA_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return canManageData(role);
  }

  if (TRANSACTION_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return canCreateTransactions(role);
  }

  if (SUPER_ADMIN_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return canManageUsers(role);
  }

  return false;
}

function normalizePath(href: string) {
  if (!href.startsWith('/')) return `/${href}`;
  return href.replace(/\/+$/, '') || '/';
}
