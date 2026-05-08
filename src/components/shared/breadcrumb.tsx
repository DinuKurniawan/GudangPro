'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { usePathname } from 'next/navigation';

const labels: Record<string, string> = {
  dashboard: 'Dashboard',
  barang: 'Data Barang',
  kategori: 'Kategori',
  supplier: 'Supplier',
  customer: 'Customer',
  'barang-masuk': 'Barang Masuk',
  'barang-keluar': 'Barang Keluar',
  'stock-opname': 'Stock Opname',
  laporan: 'Laporan',
  users: 'User Management',
  settings: 'Settings',
  profile: 'Profile',
  create: 'Tambah'
};

export function Breadcrumb() {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean);
  let href = '';

  return (
    <nav className="hidden items-center text-sm text-muted-foreground md:flex">
      {parts.map((part, index) => {
        href += `/${part}`;
        const isLast = index === parts.length - 1;
        return (
          <span key={href} className="flex items-center">
            {index > 0 && <ChevronRight className="mx-2 h-4 w-4" />}
            {isLast ? <span className="font-medium text-foreground">{labels[part] ?? part}</span> : <Link href={href}>{labels[part] ?? part}</Link>}
          </span>
        );
      })}
    </nav>
  );
}
